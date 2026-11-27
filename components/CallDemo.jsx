'use client';

// The demo: a phone on the left that gives a missed call and takes the call back, and the
// shop's website on the right, filling in as the owner confirms each answer. The call itself
// (lib/call/flow.js) never touches the page; this component plays its actions and feeds it
// what the owner said.

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import ShopSite from './ShopSite';
import { createCall } from '@/lib/call/flow.js';
import { interpret } from '@/lib/nlu/index.js';
import { emptyShop } from '@/lib/call/shop.js';
import { SAMPLES } from '@/lib/call/samples.js';
import { LANGUAGES } from '@/lib/nlu/lexicon.js';
import { SITE_LANGUAGES, textDir } from '@/lib/call/languages.js';
import { BrowserVoice, TypedVoice, CloudVoice, ScriptedVoice, browserCanListen } from '@/lib/client/voice.js';
import { Ringer, StreetNoise, unlockAudio } from '@/lib/client/audio.js';

const ENDINGS = {
  published: ['Website published', 'The owner heard that the link went out on WhatsApp and SMS. Open the live page, or give another missed call from the same number to change it.'],
  done: ['Changes saved', 'The website shows the changes now.'],
  weekly: ['Monday summary read out', 'The numbers are real taps on the shop page in the last 7 days.'],
  no_answer: ['The owner went quiet', 'Progress is saved. The next missed call from this number picks up at the same question.'],
  not_understood: ['Call ended', 'The change could not be understood. The owner can call again.'],
  hung_up: ['Call ended', 'Progress is saved. A missed call from the same number picks up where it stopped.'],
  error: ['Call stopped', 'See the last message in the call for what went wrong.'],
};

async function api(path, options = {}) {
  const res = await fetch(path, {
    method: options.method ?? 'GET',
    headers: options.body ? { 'content-type': 'application/json' } : {},
    body: options.body ? JSON.stringify(options.body) : undefined,
  });
  if (res.status === 204) return null;
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.error ?? `request failed (${res.status})`);
  return data;
}

/** Reads an answer on the server; if the server cannot be reached, reads it here with the same rules. */
async function understand({ step, text, lang, shop }) {
  try {
    return await api('/api/understand', { method: 'POST', body: { step, text, lang, shop } });
  } catch {
    return interpret({ step, text, shop });
  }
}

const pad = (n) => String(n).padStart(2, '0');

export default function CallDemo() {
  const [config, setConfig] = useState(null);
  const [canListen, setCanListen] = useState(true);
  const [screen, setScreen] = useState('dial');
  const [phone, setPhone] = useState('9845012345');
  const [phoneError, setPhoneError] = useState(false);
  const [dialStatus, setDialStatus] = useState('');
  const [options, setOptions] = useState({ typed: false, noise: false, bargeIn: false, cloud: false });
  const [sampleLang, setSampleLang] = useState('hi');
  const [captions, setCaptions] = useState([]);
  const [status, setStatus] = useState('');
  const [title, setTitle] = useState('Setup call');
  const [seconds, setSeconds] = useState(0);
  const [preview, setPreview] = useState({ shop: emptyShop(''), pending: null });
  const [previewLang, setPreviewLang] = useState('owner');
  const [message, setMessage] = useState(null);
  const [liveSlug, setLiveSlug] = useState(null);
  const [keypadOpen, setKeypadOpen] = useState(false);
  const [keypadDigits, setKeypadDigits] = useState('');
  const [typingOpen, setTypingOpen] = useState(false);
  const [typed, setTyped] = useState('');
  const [ended, setEnded] = useState(['', '']);
  const [shops, setShops] = useState([]);

  const session = useRef(null);
  const typingResolve = useRef(null);
  const keypadResolve = useRef(null);
  const answerRef = useRef(null);
  const declineRef = useRef(null);
  const sound = useRef(null);
  const captionsEnd = useRef(null);
  const typeInput = useRef(null);
  const nextId = useRef(0);

  // ---------- captions ----------

  const addCaption = useCallback((who, text, meta = '', extra = {}) => {
    nextId.current += 1;
    const id = nextId.current;
    setCaptions((list) => [...list, { id, who, text, meta, ...extra }]);
    return id;
  }, []);
  const updateCaption = useCallback((id, patch) => {
    setCaptions((list) => list.map((c) => (c.id === id ? { ...c, ...patch } : c)));
  }, []);

  useEffect(() => {
    captionsEnd.current?.scrollIntoView({ block: 'nearest' });
  }, [captions]);

  useEffect(() => {
    if (typingOpen) typeInput.current?.focus();
  }, [typingOpen]);

  // ---------- shops ----------

  const loadShops = useCallback(async () => {
    const data = await api('/api/shops').catch(() => ({ shops: [] }));
    setShops(data.shops);
  }, []);

  useEffect(() => {
    sound.current = { ringer: new Ringer(), noise: new StreetNoise() };
    setCanListen(browserCanListen());
    api('/api/config').then(setConfig).catch(() => setConfig({ ai: false, cloudSpeech: false }));
    loadShops();
  }, [loadShops]);

  // ---------- typing mode and keypad ----------

  const typingUi = useMemo(() => ({
    waitForTyping() {
      setTypingOpen(true);
      return new Promise((resolve) => { typingResolve.current = resolve; });
    },
    cancelTyping() {
      const r = typingResolve.current;
      typingResolve.current = null;
      r?.({ type: 'silence' });
    },
  }), []);

  const submitTyped = (e) => {
    e.preventDefault();
    const text = typed.trim();
    if (!text || !typingResolve.current) return;
    const r = typingResolve.current;
    typingResolve.current = null;
    setTyped('');
    r({ type: 'heard', text, confidence: 1 });
  };

  const staySilent = () => {
    const r = typingResolve.current;
    typingResolve.current = null;
    r?.({ type: 'silence' });
  };

  const pressKey = (key) => {
    if (key === 'del') return setKeypadDigits((d) => d.slice(0, -1));
    if (key === 'send') {
      if (keypadResolve.current && keypadDigits) {
        keypadResolve.current({ type: 'keypad', digits: keypadDigits });
        keypadResolve.current = null;
      }
      setKeypadDigits('');
      return setKeypadOpen(false);
    }
    return setKeypadDigits((d) => (d.length < 10 ? d + key : d));
  };

  // ---------- the call ----------

  const chooseVoice = (sample, opts) => {
    if (sample) {
      const caller = session.current?.callerHasShop;
      return new ScriptedVoice(caller ? SAMPLES[sample].update : SAMPLES[sample].setup, {
        lang: sample,
        onNoise: (on) => (on ? sound.current.noise.start() : sound.current.noise.stop()),
      });
    }
    if (opts.typed || !browserCanListen()) return new TypedVoice(typingUi);
    if (opts.cloud && config?.cloudSpeech) return new CloudVoice();
    return new BrowserVoice({ bargeIn: opts.bargeIn });
  };

  async function perform(actions) {
    const s = session.current;
    for (const a of actions) {
      if (!s || s.hungUp) return;
      switch (a.type) {
        case 'say':
          addCaption('assistant', a.text, LANGUAGES[a.lang]?.name);
          setStatus('Speaking');
          await s.voice.speak(a.text, a.lang);
          break;
        case 'pending':
          setPreview((p) => ({ ...p, pending: { step: a.step, value: a.value } }));
          break;
        case 'update':
          s.shop = a.shop;
          setPreview({ shop: a.shop, pending: null });
          break;
        case 'language':
          setPreview((p) => ({ ...p, shop: { ...p.shop, language: a.lang } }));
          break;
        case 'saveDraft':
          api(`/api/drafts/${s.phone}`, { method: 'PUT', body: { draft: a.draft } }).catch(() => {});
          break;
        case 'publish': {
          const { shop, path } = await api('/api/shops', { method: 'POST', body: { shop: a.shop } });
          s.shop = shop;
          s.slug = shop.slug;
          setPreview({ shop, pending: null });
          setMessage({ path, url: new URL(path, window.location.origin).href });
          setLiveSlug(shop.slug);
          break;
        }
        case 'apply':
          try {
            const { shop } = await api(`/api/shops/${s.slug}/changes`, { method: 'POST', body: { phone: s.phone, change: a.change } });
            s.shop = shop;
            setPreview({ shop, pending: null });
          } catch (err) {
            addCaption('system', `Could not save the change: ${err.message}`);
          }
          break;
        case 'keypad':
          setKeypadOpen(true);
          break;
        case 'end':
          s.endReason = a.reason;
          break;
        default:
          break;
      }
    }
  }

  async function listen() {
    const s = session.current;
    setStatus('Listening');
    if (s.call.wantsDigits) setKeypadOpen(true);
    const id = addCaption('owner', '...', 'listening', { live: true });
    const keypad = new Promise((resolve) => { keypadResolve.current = resolve; });
    const ev = await Promise.race([
      s.voice.listen(s.call.lang, { onInterim: (t) => updateCaption(id, { text: t || '...' }) }),
      keypad,
    ]);
    keypadResolve.current = null;
    if (ev.type === 'keypad') s.voice.stop();
    setTypingOpen(false);
    if (ev.type === 'heard') {
      const lang = LANGUAGES[ev.detected ?? s.call.lang]?.name;
      const meta = ev.confidence > 0 && ev.confidence < 1 ? `${lang}, heard with ${Math.round(ev.confidence * 100)}% confidence` : lang;
      updateCaption(id, { text: ev.text, meta, live: false });
    } else if (ev.type === 'keypad') {
      updateCaption(id, { text: ev.digits, meta: 'keypad', live: false });
    } else if (ev.type === 'silence') {
      updateCaption(id, { text: '(silence)', meta: '', live: false, silence: true });
    } else {
      setCaptions((list) => list.filter((c) => c.id !== id));
    }
    return ev;
  }

  function finishCall() {
    const s = session.current;
    if (!s || s.finished) return;
    s.finished = true;
    clearInterval(s.clock);
    sound.current.noise.stop();
    s.voice.stop();
    const [t, text] = ENDINGS[s.endReason ?? 'hung_up'];
    setEnded([t, text]);
    setScreen('ended');
    setKeypadOpen(false);
    setTypingOpen(false);
    loadShops();
    // The sample goes on to an update call, as the owner would a few days later.
    if (s.sample && s.endReason === 'published' && !s.hungUp) {
      setEnded([t, 'A few days later, the owner gives another missed call to change the website...']);
      setTimeout(() => ringThenAnswer(s.phone, { sample: s.sample }), 3500);
    } else if (s.sample && s.endReason === 'done') {
      setEnded(['Sample call finished', 'That was the whole flow, with the real assistant and website. Give a missed call to try it yourself, or open the live page.']);
    }
  }

  async function runCall() {
    const s = session.current;
    let actions = s.call.start();
    while (!s.hungUp) {
      await perform(actions);
      if (s.call.ended || s.hungUp) break;
      const ev = await listen();
      if (s.hungUp) break;
      if (ev.type === 'error') {
        addCaption('system', ev.error === 'microphone'
          ? 'The microphone is blocked. Allow it in the browser, or tick "Test without a microphone".'
          : 'Speech recognition could not reach its service. Try again, or test without a microphone.');
        s.endReason = 'error';
        break;
      }
      setStatus('Thinking');
      actions = await s.call.handle(ev);
    }
    finishCall();
  }

  async function startCall(number, { weekly = null, existing = null, sample = null } = {}) {
    const caller = weekly ? { shop: existing, draft: null } : await api(`/api/callers/${number}`);
    session.current = { callerHasShop: Boolean(caller.shop) };
    const voice = chooseVoice(sample, options);
    const call = createCall({
      phone: number, understand, existing: weekly ? existing : caller.shop, draft: weekly ? null : caller.draft, weekly,
    });
    const s = {
      phone: number, call, voice, sample, hungUp: false, endReason: null, finished: false,
      slug: caller.shop?.slug ?? existing?.slug ?? null,
      shop: caller.shop ?? caller.draft?.shop ?? emptyShop(number),
      started: Date.now(),
    };
    session.current = s;
    setCaptions([]);
    setMessage(null);
    setLiveSlug(s.slug);
    setKeypadOpen(false);
    setPreview({ shop: s.shop, pending: null });
    const kind = weekly ? 'Monday summary call' : caller.shop ? 'Update call' : caller.draft ? 'Call back (resuming)' : 'Setup call';
    setTitle(sample ? `Sample ${kind.toLowerCase()} (${SAMPLES[sample].label})` : kind);
    setSeconds(0);
    s.clock = setInterval(() => setSeconds(Math.floor((Date.now() - s.started) / 1000)), 500);
    setScreen('call');
    if (options.noise && !sample) sound.current.noise.start();
    runCall();
  }

  function hangUp() {
    const s = session.current;
    if (!s?.call) return;
    s.hungUp = true;
    s.endReason ??= 'hung_up';
    typingUi.cancelTyping();
    s.voice.stop();
    keypadResolve.current?.({ type: 'silence' });
    finishCall();
  }

  // ---------- ringing ----------

  function ring(onAnswer, autoAnswerMs = 0) {
    setScreen('ring');
    sound.current.ringer.start();
    let timer = null;
    const answer = () => {
      clearTimeout(timer);
      sound.current.ringer.stop();
      onAnswer();
    };
    answerRef.current = answer;
    declineRef.current = () => {
      clearTimeout(timer);
      sound.current.ringer.stop();
      setScreen('dial');
    };
    if (autoAnswerMs) timer = setTimeout(answer, autoAnswerMs);
  }

  function ringThenAnswer(number, opts) {
    ring(() => startCall(number, opts), 2500);
  }

  function missedCall(number, opts) {
    unlockAudio();
    setDialStatus('Missed call received. Calling you back in 3 seconds...');
    setTimeout(() => {
      setDialStatus('');
      ring(() => startCall(number, opts));
    }, 3000);
  }

  function giveMissedCall() {
    const digits = phone.replace(/\D/g, '');
    const ok = /^[6-9]\d{9}$/.test(digits);
    setPhoneError(!ok);
    if (ok) missedCall(digits);
  }

  async function playSample() {
    unlockAudio();
    const { phone: number } = SAMPLES[sampleLang];
    // Start each sample from scratch: take down the website the last sample made.
    const caller = await api(`/api/callers/${number}`).catch(() => ({}));
    if (caller.shop) await api(`/api/shops/${caller.shop.slug}`, { method: 'DELETE', body: { phone: number } }).catch(() => {});
    if (caller.draft) await api(`/api/drafts/${number}`, { method: 'DELETE' }).catch(() => {});
    ringThenAnswer(number, { sample: sampleLang });
  }

  async function callAgain(slug) {
    const { shop } = await api(`/api/shops/${slug}`);
    setPhone(shop.phone);
    window.scrollTo({ top: 0, behavior: 'smooth' });
    missedCall(shop.phone);
  }

  async function mondayCall(slug) {
    unlockAudio();
    const [{ shop }, week] = await Promise.all([api(`/api/shops/${slug}`), api(`/api/shops/${slug}/week`)]);
    window.scrollTo({ top: 0, behavior: 'smooth' });
    ring(() => startCall(shop.phone, { weekly: week, existing: shop }));
  }

  const setOption = (key) => (e) => setOptions((o) => ({ ...o, [key]: e.target.checked }));
  const siteLang = previewLang === 'owner' ? preview.shop.language ?? 'hi' : previewLang;
  const typedMode = options.typed || !canListen;

  return (
    <>
      <header className="top">
        <div className="brand">
          <a className="brand-home" href="/"><strong>Showcaseme™ for Business</strong></a>
          <span>A website for a local shop, made on one phone call, in the owner&apos;s own language.</span>
        </div>
        <ul className="modes" aria-label="What is switched on">
          <li>{!config ? 'AI understanding: checking' : config.ai ? 'AI understanding: on' : 'AI understanding: off (key not set), rules in use'}</li>
          <li>{!config ? 'Cloud voice: checking' : config.cloudSpeech ? 'Cloud voice: available' : 'Cloud voice: key not set, browser voice in use'}</li>
        </ul>
      </header>

      <main className="layout">
        <section className="phone" aria-label="The owner's phone">
          <div className="phone-frame">
            {screen === 'dial' && (
              <div className="screen">
                <h1>Give a missed call</h1>
                <p className="lead">The owner rings Showcaseme for Business and hangs up. The assistant calls back and builds the website by talking: no app, no form, no typing.</p>
                <label className="field">The owner&apos;s mobile number
                  <input inputMode="numeric" autoComplete="off" maxLength={13} value={phone} onChange={(e) => setPhone(e.target.value)} />
                </label>
                {phoneError && <p className="error">Enter a 10-digit Indian mobile number.</p>}
                <button className="btn primary" type="button" onClick={giveMissedCall}>Give a missed call</button>
                <p className="dial-status" aria-live="polite">{dialStatus}</p>
                <details className="options">
                  <summary>Test options</summary>
                  <label><input type="checkbox" checked={typedMode} disabled={!canListen} onChange={setOption('typed')} /> Test without a microphone (type what the owner says)</label>
                  <label><input type="checkbox" checked={options.noise} onChange={setOption('noise')} /> Add street noise during the call</label>
                  <label><input type="checkbox" checked={options.bargeIn} onChange={setOption('bargeIn')} /> Let the owner interrupt the assistant (use headphones)</label>
                  <label><input type="checkbox" checked={options.cloud} disabled={!config?.cloudSpeech} onChange={setOption('cloud')} /> Use cloud voice{config && !config.cloudSpeech ? ' (key not set)' : ''}</label>
                </details>
                {!canListen && <p className="warning">This browser has no speech recognition. Use Chrome or Edge to talk, or type what the owner says (selected for you).</p>}
                <div className="sample">
                  <p><strong>No microphone?</strong> Watch a sample call. The owner&apos;s side is scripted; the assistant, the understanding and the website are real.</p>
                  <div className="sample-row">
                    <select value={sampleLang} onChange={(e) => setSampleLang(e.target.value)} aria-label="Language of the sample call">
                      {Object.entries(SAMPLES).map(([k, v]) => <option key={k} value={k}>{v.label}</option>)}
                    </select>
                    <button className="btn" type="button" onClick={playSample}>Play a sample call</button>
                  </div>
                </div>
                <div className="tips">
                  <p><strong>Try saying</strong> (Hindi, English or mixed):</p>
                  <ul>
                    <li>&quot;Hindi&quot;</li>
                    <li>&quot;Lakshmi Tailors&quot;</li>
                    <li>&quot;Silai ka kaam&quot;</li>
                    <li>&quot;Blouse stitching saade teen sau, fall pico pachaas&quot;</li>
                    <li>&quot;Monday se Saturday, subah das se raat nau, Sunday band&quot;</li>
                    <li>&quot;Gandhi Nagar, bus stand ke saamne, Madurai&quot;</li>
                  </ul>
                  <p>Say &quot;haan&quot; or &quot;nahi&quot; to each read-back, &quot;bas&quot; when the list is done, and &quot;peeche&quot; to go back. Any time: &quot;phir se boliye&quot; to hear it again, &quot;samajh nahi aaya&quot; for an example, &quot;meri website sunao&quot; to hear the website.</p>
                </div>
              </div>
            )}

            {screen === 'ring' && (
              <div className="screen ring">
                <p className="ring-label">Incoming call</p>
                <p className="ring-name">Showcaseme for Business</p>
                <p className="ring-sub">calling you back</p>
                <div className="ring-actions">
                  <button className="btn round decline" type="button" onClick={() => declineRef.current?.()}>Decline</button>
                  <button className="btn round answer" type="button" onClick={() => answerRef.current?.()}>Answer</button>
                </div>
              </div>
            )}

            {screen === 'call' && (
              <div className="screen call">
                <div className="call-head">
                  <span>{title}</span>
                  <span>{pad(Math.floor(seconds / 60))}:{pad(seconds % 60)}</span>
                </div>
                <p className="status" aria-live="polite">{status}</p>
                <ol className="captions" aria-live="polite">
                  {captions.map((c) => (
                    <li key={c.id} className={['cap', `cap-${c.who}`, c.live && 'is-live', c.silence && 'cap-silence'].filter(Boolean).join(' ')}>
                      <p>{c.text}</p>
                      {c.meta && <span className="cap-meta">{c.meta}</span>}
                    </li>
                  ))}
                  <li ref={captionsEnd} aria-hidden="true" className="cap-end" />
                </ol>
                {typingOpen && (
                  <div className="typebox">
                    <form onSubmit={submitTyped}>
                      <input ref={typeInput} value={typed} onChange={(e) => setTyped(e.target.value)} autoComplete="off" placeholder="Type what the owner says" aria-label="What the owner says" />
                      <button className="btn" type="submit">Say it</button>
                    </form>
                    <button className="link" type="button" onClick={staySilent}>Stay silent</button>
                  </div>
                )}
                {keypadOpen && (
                  <div className="keypad">
                    <p className="keypad-display">{keypadDigits || ' '}</p>
                    <div className="keys">
                      {['1', '2', '3', '4', '5', '6', '7', '8', '9', 'del', '0', 'send'].map((k) => (
                        <button key={k} type="button" onClick={() => pressKey(k)} aria-label={k === 'del' ? 'Delete' : undefined}>
                          {k === 'del' ? 'Del' : k === 'send' ? 'Send' : k}
                        </button>
                      ))}
                    </div>
                  </div>
                )}
                <div className="call-actions">
                  <button className="btn" type="button" onClick={() => setKeypadOpen((o) => !o)}>Keypad</button>
                  <button className="btn danger" type="button" onClick={hangUp}>End call</button>
                </div>
              </div>
            )}

            {screen === 'ended' && (
              <div className="screen">
                <h2>{ended[0]}</h2>
                <p>{ended[1]}</p>
                <button className="btn primary" type="button" onClick={() => setScreen('dial')}>Give another missed call</button>
              </div>
            )}
          </div>
        </section>

        <section className="preview" aria-label="The shop's website">
          <div className="preview-bar">
            <span>The shop&apos;s website, as it fills in</span>
            <label className="preview-lang">Labels in{' '}
              <select value={previewLang} onChange={(e) => setPreviewLang(e.target.value)}>
                <option value="owner">the owner&apos;s language</option>
                {SITE_LANGUAGES.map((l) => <option key={l.code} value={l.code}>{l.code === 'en' ? 'English' : `${l.native} (${l.name})`}</option>)}
              </select>
            </label>
            {liveSlug && <a className="btn small" href={`/b/${liveSlug}`} target="_blank" rel="noopener">Open the live page</a>}
          </div>
          {message && (
            <div className="message">
              <p className="message-from">WhatsApp and SMS to the owner</p>
              <p>Your website is ready: <a href={message.path} target="_blank" rel="noopener">{message.url}</a></p>
              <p>To change anything, give a missed call to this number again.</p>
            </div>
          )}
          <div className="browser">
            <div className="site" lang={siteLang} dir={textDir(siteLang)}>
              <ShopSite shop={preview.shop} lang={siteLang} pending={preview.pending} />
            </div>
          </div>
          <p className="legend"><span className="pending-sample">Grey</span> is what the assistant heard and is reading back. It turns black once the owner says yes.</p>
        </section>
      </main>

      <section className="shops">
        <h2>Published shops</h2>
        {shops.length === 0 && <p>None yet. Give a missed call to make the first one.</p>}
        <ul>
          {shops.map((s) => (
            <li key={s.slug}>
              <a href={`/b/${s.slug}`} target="_blank" rel="noopener">{s.name}</a>
              <span> {LANGUAGES[s.language]?.name ?? ''}, owner&apos;s number ends {s.phoneEnd}</span>
              <button className="btn small" type="button" onClick={() => callAgain(s.slug)}>Call again to change it</button>
              <button className="btn small" type="button" onClick={() => mondayCall(s.slug)}>Play the Monday call</button>
            </li>
          ))}
        </ul>
        <p className="shops-note">An owner changes their website by calling again (&quot;Sunday ko dukaan band rahegi&quot;, &quot;naya item add karo&quot;), and every Monday a call tells them how many people visited, called, sent a WhatsApp message or asked for directions.</p>
      </section>

      <footer className="foot">
        <p>Prototype for India Runs on Voice (Scaler × Wispr Flow). The call runs in the browser here; a telephony provider replaces it for real phone lines. Showcaseme™ is a trademark of SHOWCASEME TECHNOLOGIES PRIVATE LIMITED.</p>
      </footer>
    </>
  );
}
