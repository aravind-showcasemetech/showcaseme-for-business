// Optional AI understanding. With GEMINI_API_KEY and GEMINI_MODEL set, the server asks the
// model to read what the owner said; anything missing or malformed in its answer falls back to
// the rules, so a slow, failing or costly model never stops a call.

import { interpret } from '../nlu/index.js';
import { LANGUAGES } from '../nlu/lexicon.js';
import * as check from './validate.js';
import { config, features } from './config.js';

const TIMEOUT_MS = 6000;

const SHAPES = {
  language: `"value": one of ${JSON.stringify(Object.keys(LANGUAGES))} for the language the owner wants to talk in, or null`,
  name: '"value": the shop\'s name exactly as said (keep the script they used), without words like "my shop is", or null',
  category: `"value": one of ${JSON.stringify(check.CATEGORIES)}, or null`,
  items: '"value": [{"name": string, "price": number or null, "unit": "kilo"|"piece"|"plate"|"dozen"|"litre"|"metre"|"packet"|"hour" or omitted}] for every item and price said (spoken numbers like "saade teen sau" = 350), or null',
  hours: '"value": {"sun"|"mon"|"tue"|"wed"|"thu"|"fri"|"sat": {"open": "HH:MM", "close": "HH:MM"} or null when closed} in 24-hour time, or null if opening and closing times were not both said',
  location: '"value": {"address": the full address as said, "area": string or null, "landmark": string or null}, or null',
  whatsapp: '"value": a 10-digit Indian mobile number as digits, or null',
  field: `"value": which part they want to change, one of ${JSON.stringify(check.FIELDS)}, or null`,
  update: '"value": one change, or null: {"type":"holiday","date":"YYYY-MM-DD"} | {"type":"weekly_closed","day":"sun".."sat"} | {"type":"add_item","items":[{"name","price"}]} (items may be empty if no item was named) | {"type":"price","name": an existing item name,"price": number} | {"type":"remove_item","name": an existing item name} | {"type":"hours","hours": same shape as opening hours}',
};

function prompt({ step, text, lang, shop, today }) {
  return [
    'You read what an Indian shop owner said on a phone call that builds their shop\'s website.',
    'They may mix languages in one sentence (Hindi and English, Tamil and English and so on) and the speech recogniser may have misheard a word.',
    `The call is in ${LANGUAGES[lang]?.name ?? 'Hindi'}. Today is ${today} (India).`,
    `Current question: ${step}.`,
    shop?.items?.length ? `The shop's items now: ${JSON.stringify(shop.items.map((x) => x.name))}.` : '',
    `What they said: ${JSON.stringify(text)}`,
    'Reply with JSON only, with these keys:',
    '"yesNo": "yes" or "no" if they answered a yes/no question, else null;',
    '"back": true only if they asked to go back to the previous question;',
    '"done": true only if they said they have nothing more to add ("bas", "that\'s all");',
    `${SHAPES[step]};`,
    '"correction": if yesNo is "no" and they also gave the right answer in the same sentence, that answer in the same shape as value, else null.',
    'Never invent details they did not say.',
  ].filter(Boolean).join('\n');
}

const VALIDATE = {
  language: (v) => (Object.hasOwn(LANGUAGES, v) ? v : null),
  name: (v) => (typeof v === 'string' && v.trim().length >= 2 && v.length <= 60 ? v.trim() : null),
  category: (v) => (check.CATEGORIES.includes(v) ? v : null),
  items: (v) => {
    const list = check.items(v);
    return list.length ? list : null;
  },
  hours: (v) => {
    const h = check.hours(v);
    return h && Object.values(h).some(Boolean) ? h : null;
  },
  location: (v) => (v && typeof v.address === 'string' && v.address.trim().length >= 3
    ? { address: v.address.trim().slice(0, 200), area: v.area || null, landmark: v.landmark || null } : null),
  whatsapp: (v) => {
    try {
      return check.phone(v);
    } catch {
      return null;
    }
  },
  field: (v) => (check.FIELDS.includes(v) ? v : null),
  update: (v) => {
    if (v?.type === 'add_item') return { type: 'add_item', items: check.items(v.items ?? []) };
    return check.change(v);
  },
};

const safe = (fn, v) => {
  if (v == null) return null;
  try {
    return fn(v);
  } catch {
    return null;
  }
};

async function askModel(req) {
  const { key, model } = config.gemini;
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), TIMEOUT_MS);
  try {
    const res = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent`, {
      method: 'POST',
      signal: controller.signal,
      headers: { 'content-type': 'application/json', 'x-goog-api-key': key },
      body: JSON.stringify({
        contents: [{ role: 'user', parts: [{ text: prompt(req) }] }],
        generationConfig: { responseMimeType: 'application/json', temperature: 0 },
      }),
    });
    if (!res.ok) throw new Error(`model replied ${res.status}`);
    const data = await res.json();
    const text = data?.candidates?.[0]?.content?.parts?.map((p) => p.text ?? '').join('') ?? '';
    return JSON.parse(text);
  } finally {
    clearTimeout(timer);
  }
}

const todayInIndia = (now) => new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Kolkata' }).format(now);

/** Reads one thing the owner said: the model when configured, the rules always underneath. */
export async function understand({ step, text, lang, shop }, log = console) {
  const now = new Date();
  const rules = interpret({ step, text, shop, now });
  if (!features().ai) return rules;
  try {
    const ai = await askModel({ step, text, lang, shop, today: todayInIndia(now) });
    const validate = VALIDATE[step];
    const value = safe(validate, ai.value);
    const correction = safe(validate, ai.correction);
    return {
      ...rules,
      yesNo: ai.yesNo === 'yes' || ai.yesNo === 'no' ? ai.yesNo : rules.yesNo,
      back: typeof ai.back === 'boolean' ? ai.back : rules.back,
      done: typeof ai.done === 'boolean' ? ai.done || rules.done : rules.done,
      value: value ?? rules.value,
      correction: correction ?? rules.correction,
      source: value != null ? 'ai' : 'rules',
    };
  } catch (err) {
    log.warn(`AI understanding failed, using rules: ${err.message}`);
    return rules;
  }
}
