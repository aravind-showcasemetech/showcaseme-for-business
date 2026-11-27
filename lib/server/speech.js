// Optional cloud speech through Sarvam AI (SARVAM_API_KEY): speech recognition that detects
// the language and keeps code-mixed speech as said, and natural Indian voices. Without the key
// these routes answer 503 "key not set" and the page uses the browser's own speech.

import { config } from './config.js';
import { LANGUAGES } from '../nlu/lexicon.js';

const STT_URL = 'https://api.sarvam.ai/speech-to-text';
const TTS_URL = 'https://api.sarvam.ai/text-to-speech';
const TIMEOUT_MS = 15000;

export class KeyNotSet extends Error {}

function withTimeout() {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), TIMEOUT_MS);
  return { signal: controller.signal, done: () => clearTimeout(timer) };
}

/** audio: Buffer from the browser's recorder. Returns { text, language } with language as 'hi', 'ta'... */
export async function transcribe(audio, contentType) {
  if (!config.sarvam.key) throw new KeyNotSet('SARVAM_API_KEY is not set');
  const form = new FormData();
  form.append('file', new Blob([audio], { type: contentType || 'audio/webm' }), 'speech.webm');
  form.append('language_code', 'unknown');
  form.append('mode', 'codemix');
  if (config.sarvam.sttModel) form.append('model', config.sarvam.sttModel);
  const t = withTimeout();
  try {
    const res = await fetch(STT_URL, {
      method: 'POST', body: form, signal: t.signal, headers: { 'api-subscription-key': config.sarvam.key },
    });
    if (!res.ok) throw new Error(`speech-to-text replied ${res.status}`);
    const data = await res.json();
    const code = (data.language_code ?? '').split('-')[0];
    return { text: data.transcript ?? '', language: Object.hasOwn(LANGUAGES, code) ? code : null };
  } finally {
    t.done();
  }
}

/** Returns WAV audio as a Buffer for one line in one of the supported languages. */
export async function speak(text, lang) {
  if (!config.sarvam.key) throw new KeyNotSet('SARVAM_API_KEY is not set');
  const body = { text: text.slice(0, 2500), language_code: LANGUAGES[lang]?.speech ?? 'hi-IN' };
  if (config.sarvam.ttsModel) body.model = config.sarvam.ttsModel;
  if (config.sarvam.ttsSpeaker) body.speaker = config.sarvam.ttsSpeaker;
  const t = withTimeout();
  try {
    const res = await fetch(TTS_URL, {
      method: 'POST',
      signal: t.signal,
      headers: { 'content-type': 'application/json', 'api-subscription-key': config.sarvam.key },
      body: JSON.stringify(body),
    });
    if (!res.ok) throw new Error(`text-to-speech replied ${res.status}`);
    const data = await res.json();
    return Buffer.from((data.audios ?? []).join(''), 'base64');
  } finally {
    t.done();
  }
}
