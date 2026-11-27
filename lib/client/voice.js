// The phone line. Each class speaks a line and listens for one answer, returning the events the
// call understands: { type: 'heard', text, confidence, detected? } or { type: 'silence' }.
// A real phone line (telephony provider) would be one more class with the same two methods.

import { LANGUAGES } from '../nlu/lexicon.js';

const NO_SPEECH_MS = 7000;
const MAX_UTTERANCE_MS = 15000;
// Read when needed, not at import: this module is also loaded while the page renders on the server.
const recognition = () => (typeof window === 'undefined' ? null : window.SpeechRecognition || window.webkitSpeechRecognition);

export const browserCanListen = () => Boolean(recognition());
export const browserCanSpeak = () => typeof window !== 'undefined' && 'speechSynthesis' in window;

function voicesReady() {
  if (!browserCanSpeak()) return Promise.resolve([]);
  const now = speechSynthesis.getVoices();
  if (now.length) return Promise.resolve(now);
  return new Promise((resolve) => {
    const done = () => resolve(speechSynthesis.getVoices());
    speechSynthesis.addEventListener('voiceschanged', done, { once: true });
    setTimeout(done, 1500);
  });
}

/** Speaks with the browser's voice for the language. With no such voice, waits as long as reading takes. */
async function browserSpeak(text, lang, signal, { pitch = 1, rate = 0.95 } = {}) {
  const tag = LANGUAGES[lang]?.speech ?? 'hi-IN';
  const voices = await voicesReady();
  const voice = voices.find((v) => v.lang.replace('_', '-') === tag)
    ?? voices.find((v) => v.lang.toLowerCase().startsWith(lang));
  const readingTime = Math.min(12000, 900 + text.length * 55);
  if (!voice) return new Promise((r) => setTimeout(r, readingTime));
  return new Promise((resolve) => {
    const u = new SpeechSynthesisUtterance(text);
    u.voice = voice;
    u.lang = voice.lang;
    u.rate = rate;
    u.pitch = pitch;
    const finish = () => {
      clearTimeout(guard);
      resolve();
    };
    // Some browsers never fire "end"; never let the call hang on it.
    const guard = setTimeout(() => { speechSynthesis.cancel(); finish(); }, readingTime * 2 + 4000);
    u.onend = finish;
    u.onerror = finish;
    signal?.addEventListener('abort', () => { speechSynthesis.cancel(); finish(); }, { once: true });
    speechSynthesis.speak(u);
  });
}

export class BrowserVoice {
  constructor({ bargeIn = false } = {}) {
    this.bargeIn = bargeIn;
    this.early = null;
    this.current = null;
  }

  async speak(text, lang) {
    if (!this.bargeIn || !recognition()) return browserSpeak(text, lang);
    // Barge-in: listen while speaking; if the owner talks, stop speaking and keep what they said.
    const controller = new AbortController();
    const listening = this.listen(lang, { timeoutMs: 60000, quiet: true });
    const speaking = browserSpeak(text, lang, controller.signal).then(() => 'spoken');
    const first = await Promise.race([speaking, listening.then((ev) => ({ ev }))]);
    if (first !== 'spoken' && first.ev.type === 'heard') {
      controller.abort();
      this.early = first.ev;
      return undefined;
    }
    this.current?.abort();
    return undefined;
  }

  listen(lang, { onInterim, timeoutMs = NO_SPEECH_MS, quiet = false } = {}) {
    if (this.early) {
      const ev = this.early;
      this.early = null;
      return Promise.resolve(ev);
    }
    return new Promise((resolve) => {
      const Recognition = recognition();
      const rec = new Recognition();
      this.current = rec;
      rec.lang = LANGUAGES[lang]?.speech ?? 'hi-IN';
      rec.interimResults = true;
      rec.maxAlternatives = 1;
      rec.continuous = false;
      let finalText = '';
      let confidence = 0;
      let settled = false;
      const settle = (ev) => {
        if (settled) return;
        settled = true;
        clearTimeout(noSpeech);
        clearTimeout(tooLong);
        resolve(ev);
      };
      const noSpeech = setTimeout(() => rec.abort(), timeoutMs);
      const tooLong = setTimeout(() => rec.stop(), MAX_UTTERANCE_MS);
      rec.onspeechstart = () => clearTimeout(noSpeech);
      rec.onresult = (e) => {
        let interim = '';
        for (let i = e.resultIndex; i < e.results.length; i += 1) {
          const r = e.results[i];
          if (r.isFinal) {
            finalText += r[0].transcript;
            confidence = r[0].confidence;
          } else {
            interim += r[0].transcript;
          }
        }
        if (!quiet) onInterim?.(finalText + interim);
      };
      rec.onerror = (e) => {
        if (e.error === 'not-allowed' || e.error === 'service-not-allowed') settle({ type: 'error', error: 'microphone' });
        else if (e.error === 'network') settle({ type: 'error', error: 'network' });
      };
      rec.onend = () => settle(finalText.trim()
        ? { type: 'heard', text: finalText.trim(), confidence }
        : { type: 'silence' });
      try {
        rec.start();
      } catch {
        settle({ type: 'error', error: 'microphone' });
      }
    });
  }

  stop() {
    this.current?.abort();
    if (browserCanSpeak()) speechSynthesis.cancel();
  }
}

/** For testing without a microphone: the owner's words are typed into the page. */
export class TypedVoice {
  constructor(ui) {
    this.ui = ui;
  }

  speak(text, lang) {
    return browserSpeak(text, lang);
  }

  listen() {
    return this.ui.waitForTyping();
  }

  stop() {
    this.ui.cancelTyping?.();
    if (browserCanSpeak()) speechSynthesis.cancel();
  }
}

/**
 * Cloud speech through the server (Sarvam AI): records one answer, ends it after a pause,
 * and sends it for recognition with automatic language detection. Falls back to the
 * browser's voice if the cloud voice fails.
 */
export class CloudVoice {
  constructor() {
    this.stream = null;
    this.player = new Audio();
  }

  async speak(text, lang) {
    try {
      const res = await fetch('/api/tts', {
        method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ text, lang }),
      });
      if (!res.ok) throw new Error(`tts ${res.status}`);
      const url = URL.createObjectURL(await res.blob());
      this.player.src = url;
      await new Promise((resolve) => {
        this.player.onended = resolve;
        this.player.onerror = resolve;
        this.player.play().catch(resolve);
      });
      URL.revokeObjectURL(url);
    } catch {
      await browserSpeak(text, lang);
    }
  }

  async listen(lang, { onInterim } = {}) {
    try {
      this.stream ??= await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true } });
    } catch {
      return { type: 'error', error: 'microphone' };
    }
    const blob = await this.record(onInterim);
    if (!blob) return { type: 'silence' };
    onInterim?.('...');
    try {
      const res = await fetch('/api/stt', { method: 'POST', headers: { 'content-type': blob.type }, body: blob });
      if (!res.ok) throw new Error(`stt ${res.status}`);
      const { text, language } = await res.json();
      return text.trim() ? { type: 'heard', text: text.trim(), confidence: 0, detected: language } : { type: 'silence' };
    } catch {
      // The recogniser could not be reached: treat it like a bad line and ask again.
      return { type: 'heard', text: '...', confidence: 0.1 };
    }
  }

  /** Records until 1.2 s of quiet after speech, or returns null if nobody spoke for 7 s. */
  record(onInterim) {
    return new Promise((resolve) => {
      const ac = new AudioContext();
      const src = ac.createMediaStreamSource(this.stream);
      const analyser = ac.createAnalyser();
      analyser.fftSize = 1024;
      src.connect(analyser);
      const buf = new Float32Array(analyser.fftSize);
      const recorder = new MediaRecorder(this.stream);
      const chunks = [];
      recorder.ondataavailable = (e) => chunks.push(e.data);
      const started = performance.now();
      let floor = 0;
      let samples = 0;
      let speechAt = 0;
      let quietSince = 0;
      const tick = () => {
        analyser.getFloatTimeDomainData(buf);
        const rms = Math.sqrt(buf.reduce((s, x) => s + x * x, 0) / buf.length);
        const t = performance.now() - started;
        if (t < 300) {
          floor += rms;
          samples += 1;
          return requestAnimationFrame(tick);
        }
        const threshold = Math.max(0.02, (floor / Math.max(1, samples)) * 2.5);
        if (rms > threshold) {
          if (!speechAt) onInterim?.('...');
          speechAt ||= t;
          quietSince = 0;
        } else if (speechAt) {
          quietSince ||= t;
        }
        const finished = (speechAt && quietSince && t - quietSince > 1200) || (speechAt && t - speechAt > MAX_UTTERANCE_MS);
        if (!speechAt && t > NO_SPEECH_MS) return stop(false);
        if (finished) return stop(true);
        return requestAnimationFrame(tick);
      };
      const stop = (keep) => {
        recorder.onstop = () => {
          ac.close();
          resolve(keep ? new Blob(chunks, { type: recorder.mimeType || 'audio/webm' }) : null);
        };
        recorder.stop();
      };
      recorder.start();
      requestAnimationFrame(tick);
    });
  }

  stop() {
    this.player.pause();
    this.stream?.getTracks().forEach((t) => t.stop());
    this.stream = null;
  }
}

const wait = (ms) => new Promise((r) => { setTimeout(r, ms); });

/**
 * A sample call: the owner's side comes from a script and is spoken in a second voice; the
 * assistant, the understanding and the website are the real thing.
 */
export class ScriptedVoice {
  constructor(script, { lang, onNoise } = {}) {
    this.script = [...script];
    this.lang = lang;
    this.onNoise = onNoise;
    this.stopped = false;
  }

  speak(text, lang) {
    return this.stopped ? Promise.resolve() : browserSpeak(text, lang);
  }

  async listen(lang, { onInterim } = {}) {
    const next = this.script.shift();
    if (!next || this.stopped) return { type: 'silence' };
    await wait(600);
    if (next.noise) this.onNoise?.(true);
    let shown = '';
    for (const word of next.text.split(' ')) {
      if (this.stopped) return { type: 'silence' };
      shown = shown ? `${shown} ${word}` : word;
      onInterim?.(shown);
      await wait(140);
    }
    if (!this.stopped) await browserSpeak(next.text, this.lang ?? lang, undefined, { pitch: 0.8, rate: 1.05 });
    if (next.noise) this.onNoise?.(false);
    return { type: 'heard', text: next.text, confidence: next.confidence ?? 0.92 };
  }

  stop() {
    this.stopped = true;
    if (browserCanSpeak()) speechSynthesis.cancel();
  }
}
