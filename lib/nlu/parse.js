// Rule-based understanding of what a shop owner says at each step of the call.
// Works with no API keys. With an AI key set, the server tries the model first
// and falls back to these rules (server/llm.js).

import {
  LANGUAGE_NAMES, YES, NO, BACK, DONE, JOINERS, PRICE_FILLER, UNITS, CATEGORIES, WEEKDAYS, DAY_WORDS,
  EVERY_DAY, RANGE_WORDS, CLOSED_WORDS, PERIODS, HOUR_WORDS, ALL_DAY_HINTS, LANDMARK_MARKERS,
  AREA_SUFFIXES, LOCATION_FILLER, NAME_FILLER_START, NAME_FILLER_END, ADD_WORDS, REMOVE_WORDS,
  PRICE_WORDS, HOURS_WORDS, TODAY_WORDS, TOMORROW_WORDS, DAY_AFTER_WORDS, EVERY_WORDS, FIELD_WORDS,
  REPEAT, HELP, SITE_WORDS, READ_WORDS,
} from './lexicon.js';
import { tokenize, joinRaw, readNumber, findNumbers, readMobile, normalizeDigits } from './numbers.js';

const set = (list) => new Set(list.map((w) => w.toLowerCase()));
const YES_SET = set(YES);
const NO_SET = set(NO);
const JOINER_SET = set(JOINERS);
const FILLER_SET = set(PRICE_FILLER);
const RANGE_SET = set(RANGE_WORDS);
const CLOSED_SET = set(CLOSED_WORDS);
const HOUR_SET = set(HOUR_WORDS);
const NAME_START_SET = set(NAME_FILLER_START);
const NAME_END_SET = set(NAME_FILLER_END);
const LOCATION_FILLER_SET = set(LOCATION_FILLER);
const EVERY_SET = set(EVERY_WORDS);
const UNIT_OF = new Map(Object.entries(UNITS).flatMap(([unit, words]) => words.map((w) => [w, unit])));
const DAY_OF = new Map(Object.entries(DAY_WORDS).flatMap(([day, words]) => words.map((w) => [w, day])));
const PERIOD_OF = new Map(Object.entries(PERIODS).flatMap(([p, words]) => words.map((w) => [w, p])));

// Kannada, Tamil and Marathi join "from", "until" or "on" to the word before
// ("ಸೋಮವಾರದಿಂದ" = from Monday, "रविवारी" = on Sunday). Split such a word into its stem and the rest.
const isLatin = (w) => /^[\x00-\x7f]*$/.test(w);
const STEMS = [...DAY_OF.keys(), ...HOUR_WORDS, ...PERIOD_OF.keys()]
  .filter((w) => !isLatin(w))
  .sort((a, b) => b.length - a.length);

function splitStems(tokens) {
  return tokens.flatMap((x) => {
    if (isLatin(x.t) || DAY_OF.has(x.t) || HOUR_SET.has(x.t) || PERIOD_OF.has(x.t)) return [x];
    const stem = STEMS.find((w) => x.t.startsWith(w) && x.t.length > w.length);
    if (!stem) return [x];
    return [
      { t: stem, raw: x.raw.slice(0, stem.length), comma: false },
      { t: x.t.slice(stem.length), raw: x.raw.slice(stem.length), comma: x.comma },
    ];
  });
}

/** The weekday a word names, including joined forms like "रविवारी". */
function dayOf(word) {
  if (DAY_OF.has(word)) return DAY_OF.get(word);
  if (isLatin(word)) return null;
  const stem = [...DAY_OF.keys()].filter((w) => !isLatin(w)).sort((a, b) => b.length - a.length)
    .find((w) => word.startsWith(w));
  return stem ? DAY_OF.get(stem) : null;
}

const lower = (text) => normalizeDigits(String(text ?? '')).toLowerCase().replace(/\s+/g, ' ').trim();
const words = (text) => tokenize(text).map((x) => x.t);

/** True when the phrase appears in the text as whole words. */
export function hasPhrase(text, phrase) {
  const hay = ` ${words(text).join(' ')} `;
  const needle = ` ${words(phrase).join(' ')} `;
  return needle.trim() !== '' && hay.includes(needle);
}

const hasAny = (text, list) => list.some((p) => hasPhrase(text, p));

const SCRIPTS = [
  ['ta', /[஀-௿]/u], ['te', /[ఀ-౿]/u], ['kn', /[ಀ-೿]/u],
  ['bn', /[ঀ-৿]/u], ['hi', /[ऀ-ॿ]/u],
];

/** The language the owner asked for, or the script they spoke in. */
export function detectLanguage(text) {
  for (const [code, names] of Object.entries(LANGUAGE_NAMES)) {
    if (hasAny(text, names)) return code;
  }
  for (const [code, re] of SCRIPTS) if (re.test(text)) return code;
  return null;
}

/** 'yes', 'no' or null. "No, not 350, 300" is a no; "theek hai na" is a yes. */
export function yesNo(text) {
  const t = words(text);
  if (t.length === 0) return null;
  const trimmed = t.length > 1 && (t.at(-1) === 'na' || t.at(-1) === 'ना') && t.slice(0, -1).some((w) => YES_SET.has(w))
    ? t.slice(0, -1) : t;
  if (trimmed.some((w) => NO_SET.has(w))) return 'no';
  if (trimmed.some((w) => YES_SET.has(w))) return 'yes';
  if (hasAny(text, ["that's right", 'thats right', 'ho jayega', 'chalega', 'चलेगा'])) return 'yes';
  return null;
}

const BACK_TOKENS = set(BACK.flatMap((p) => words(p)));
const BACK_TOLERATED = set(['please', 'jao', 'ji', 'chalo', 'go', 'to', 'the', 'question', 'sawaal', 'sawal', 'चलो', 'जाओ', 'सवाल', 'pichla', 'one']);

/** "Go back" / "peeche jao" on its own, not "the back side road". */
export const isBack = (text) => hasAny(text, BACK)
  && words(text).every((w) => BACK_TOKENS.has(w) || BACK_TOLERATED.has(w));
export const isDone = (text) => hasAny(text, DONE);

/** Text with yes/no words removed, so "no, 300" can be read as a correction. */
export function withoutYesNo(text) {
  return words(text).filter((w) => !YES_SET.has(w) && !NO_SET.has(w)).join(' ');
}

const titleCase = (s) => s.replace(/\b([a-z])([a-z]*)/g, (_, a, b) => a.toUpperCase() + b);

const tidy = (raw) => (/[a-z]/.test(raw) && raw === raw.toLowerCase() ? titleCase(raw) : raw);
const sentence = (raw) => (/^[a-z]/.test(raw) ? raw[0].toUpperCase() + raw.slice(1) : raw);

export function shopName(text) {
  const tokens = tokenize(text);
  let a = 0;
  let b = tokens.length;
  while (a < b && NAME_START_SET.has(tokens[a].t)) a += 1;
  while (b > a && NAME_END_SET.has(tokens[b - 1].t)) b -= 1;
  if (a >= b) return null;
  const raw = joinRaw(tokens.slice(a, b)).replace(/,$/, '');
  if (raw.length < 2 || raw.length > 60) return null;
  return tidy(raw);
}

export function category(text) {
  const said = words(text);
  for (const [key, list] of Object.entries(CATEGORIES)) {
    if (hasAny(text, list)) return key;
    // "মুদির", "மளிகைக்": the word with a case ending joined to it.
    if (list.some((w) => !isLatin(w) && !w.includes(' ') && said.some((x) => x.startsWith(w)))) return key;
  }
  return null;
}

// Words that may come with "repeat" or "help" without changing what is asked.
const POLITE = set([
  'please', 'pls', 'plz', 'ji', 'zara', 'jara', 'ek', 'baar', 'once', 'again', 'aap', 'can', 'could', 'you', 'the',
  'question', 'sawaal', 'sawal', 'sorry', 'sir', 'madam', 'kripya', 'mujhe', 'mujhko', 'me', 'i', 'did', 'not', 'what',
  'that', 'say', 'जी', 'ज़रा', 'जरा', 'एक', 'बार', 'कृपया', 'सवाल', 'मुझे', 'आप', 'ஒரு', 'தடவை', 'கேள்வி', 'எனக்கு',
  'ఒకసారి', 'ప్రశ్న', 'నాకు', 'ಒಂದು', 'ಸಲ', 'ಪ್ರಶ್ನೆ', 'ನನಗೆ', 'একবার', 'প্রশ্নটা', 'আমি', 'एकदा', 'प्रश्न', 'मला',
]);
const REPEAT_TOKENS = set(REPEAT.flatMap((p) => words(p)));
const SITE_SET = set(SITE_WORDS);
const READ_SET = set(READ_WORDS);
/** "Phir se boliye", "say that again": the owner wants the last line again. */
export const isRepeat = (text) => hasAny(text, REPEAT)
  && words(text).every((w) => REPEAT_TOKENS.has(w) || POLITE.has(w));

/** "Samajh nahi aaya", "what should I say": the owner wants the question explained. */
export const isHelp = (text) => hasAny(text, HELP) && words(text).length <= 8;

/** "Meri website sunao", "read my website": the owner wants to hear their website. */
export function wantsSite(text) {
  const w = words(text);
  const isSite = (x) => SITE_SET.has(x) || (!isLatin(x) && SITE_WORDS.some((s) => !isLatin(s) && x.startsWith(s)));
  return w.length <= 7 && w.some(isSite) && w.some((x) => READ_SET.has(x));
}

/**
 * Items and prices: "Blouse stitching saade teen sau, fall pico pachaas"
 * gives [{ name: 'Blouse stitching', price: 350 }, { name: 'Fall pico', price: 50 }].
 */
export function items(text) {
  const tokens = tokenize(text);
  const out = [];
  let name = [];
  const flush = (price) => {
    const n = name.filter((x) => !FILLER_SET.has(x.t) && !JOINER_SET.has(x.t) && x.t !== '-');
    if (n.length > 0) {
      out.push({ name: sentence(n.map((x) => x.raw).join(' ')), price });
    } else if (price !== null && out.length > 0 && out.at(-1).price === null) {
      out.at(-1).price = price;
    }
    name = [];
  };
  let i = 0;
  while (i < tokens.length) {
    const tok = tokens[i];
    const num = readNumber(tokens, i);
    if (num) {
      flush(num.value);
      i = num.end;
      // "60 rupaye kilo", "40 per plate": the unit belongs to the item just read.
      while (i < tokens.length && (FILLER_SET.has(tokens[i].t) || UNIT_OF.has(tokens[i].t))) {
        if (UNIT_OF.has(tokens[i].t) && out.length > 0) out.at(-1).unit = UNIT_OF.get(tokens[i].t);
        i += 1;
      }
      continue;
    }
    if (JOINER_SET.has(tok.t)) {
      if (name.length > 0) flush(null);
      i += 1;
      continue;
    }
    name.push(tok);
    i += 1;
  }
  if (name.length > 0) flush(null);
  return out
    .filter((x) => x.name && x.name.length <= 50 && (x.price === null || (x.price > 0 && x.price < 1000000)))
    .slice(0, 10);
}

function hourOf(value) {
  if (value >= 100 && value <= 2359 && value % 100 < 60) {
    return { h: Math.floor(value / 100), m: value % 100 };
  }
  if (value >= 0 && value <= 24) {
    const h = Math.floor(value);
    return { h, m: Math.round((value - h) * 60) };
  }
  return null;
}

const pad = (n) => String(n).padStart(2, '0');
const hhmm = ({ h, m }) => `${pad(h)}:${pad(m)}`;

function to24({ h, m }, period) {
  if (period === 'morning') return { h: h === 12 ? 0 : h, m };
  if (period === 'afternoon') return { h: h < 12 && h <= 6 ? h + 12 : h, m };
  if (period === 'evening' || period === 'night') {
    if (h === 12 && period === 'night') return { h: 23, m: 59 };
    return { h: h < 12 ? h + 12 : h, m };
  }
  return { h, m };
}

/**
 * Opening hours. Returns { mon: { open, close } | null, ... } with null for a closed day,
 * or null when no opening and closing time could be read.
 */
export function hours(text) {
  const tokens = splitStems(tokenize(text));
  const t = tokens.map((x) => x.t);
  const allDay = hasAny(text, ALL_DAY_HINTS);

  // Days: ranges ("Monday se Saturday"), single days, and closed days ("Sunday band").
  const open = new Set();
  const closed = new Set();
  let mentionedOpenDays = false;
  for (let i = 0; i < t.length; i += 1) {
    const day = DAY_OF.get(t[i]);
    if (!day) continue;
    const near = t.slice(Math.max(0, i - 2), i + 4);
    const isClosed = near.some((w) => CLOSED_SET.has(w)) && !t.slice(i + 1, i + 3).some((w) => RANGE_SET.has(w));
    let j = i + 1;
    while (j < t.length && RANGE_SET.has(t[j])) j += 1;
    const end = j > i + 1 ? DAY_OF.get(t[j]) : null;
    if (end) {
      const a = WEEKDAYS.indexOf(day);
      const b = WEEKDAYS.indexOf(end);
      for (let k = a; ; k = (k + 1) % 7) {
        open.add(WEEKDAYS[k]);
        if (k === b) break;
      }
      mentionedOpenDays = true;
      i = j;
    } else if (isClosed) {
      closed.add(day);
    } else {
      open.add(day);
      mentionedOpenDays = true;
    }
  }
  if (hasAny(text, EVERY_DAY)) {
    WEEKDAYS.forEach((d) => open.add(d));
    mentionedOpenDays = true;
  }

  // Times, with the nearest "subah / raat / am / pm" word deciding the half of the day.
  const times = [];
  if (!allDay) {
    let i = 0;
    let lastEnd = 0;
    while (i < tokens.length) {
      const num = readNumber(tokens, i);
      if (!num) { i += 1; continue; }
      const hm = hourOf(num.value);
      // "10 am to 9 pm": a period word right after a number belongs to it, so the "am"
      // after 10 is never read as the period of 9.
      const next = t.slice(num.end, num.end + 2);
      const stop = next.findIndex((w) => RANGE_SET.has(w));
      const after = (stop >= 0 ? next.slice(0, stop) : next).find((w) => PERIOD_OF.has(w));
      const before = t.slice(Math.max(lastEnd, i - 2), i).reverse().find((w) => PERIOD_OF.has(w));
      const isHour = before || after || t.slice(num.end, num.end + 2).some((w) => HOUR_SET.has(w))
        || t.slice(Math.max(0, i - 1), i).some((w) => RANGE_SET.has(w)) || t.slice(num.end, num.end + 1).some((w) => RANGE_SET.has(w));
      if (hm && isHour) times.push({ hm, period: PERIOD_OF.get(after ?? before) ?? null });
      i = num.end;
      lastEnd = after ? num.end + next.indexOf(after) + 1 : num.end;
    }
  }

  let openAt;
  let closeAt;
  if (allDay) {
    openAt = '00:00';
    closeAt = '23:59';
  } else {
    if (times.length < 2) return null;
    const first = to24(times[0].hm, times[0].period);
    let second = to24(times[1].hm, times[1].period);
    if (!times[1].period && second.h * 60 + second.m <= first.h * 60 + first.m && second.h < 12) {
      second = { h: second.h + 12, m: second.m };
    }
    if (first.h > 23 || second.h > 24) return null;
    openAt = hhmm(first);
    closeAt = second.h === 24 ? '23:59' : hhmm(second);
    if (openAt >= closeAt) return null;
  }

  const result = {};
  for (const d of WEEKDAYS) {
    const isOpen = (mentionedOpenDays ? open.has(d) : true) && !closed.has(d);
    result[d] = isOpen ? { open: openAt, close: closeAt } : null;
  }
  if (WEEKDAYS.every((d) => result[d] === null)) return null;
  return result;
}

/** Where the shop is: "Gandhi Nagar, bus stand ke saamne" -> area and landmark. */
export function location(text) {
  const tokens = tokenize(text);
  let a = 0;
  let b = tokens.length;
  while (a < b && LOCATION_FILLER_SET.has(tokens[a].t)) a += 1;
  while (b > a && LOCATION_FILLER_SET.has(tokens[b - 1].t)) b -= 1;
  const seg = tokens.slice(a, b);
  const address = joinRaw(seg).replace(/,$/, '');
  if (address.length < 3) return null;

  const t = seg.map((x) => x.t);
  const markerAt = t.findIndex((_, k) => LANDMARK_MARKERS.some((m) => {
    const mw = words(m);
    return mw.every((w, n) => t[k + n] === w);
  }));
  const split = (k) => ({ area: joinRaw(seg.slice(0, k + 1)).replace(/,$/, ''), landmark: joinRaw(seg.slice(k + 1)) });

  let area = address;
  let landmark = null;
  if (markerAt >= 0) {
    // The landmark is the words just before "ke saamne" / "near": split at a comma or an
    // area word ("nagar", "road") that comes before it.
    let k = -1;
    for (let n = markerAt - 1; n >= 0 && k < 0; n -= 1) if (seg[n].comma) k = n;
    for (let n = markerAt - 1; n >= 0 && k < 0; n -= 1) if (AREA_SUFFIXES.includes(t[n])) k = n;
    if (k >= 0) ({ area, landmark } = split(k));
    else {
      // "near the temple, Anna Nagar": landmark first, then the area after the comma.
      const c = seg.findIndex((x, n) => n > markerAt && x.comma);
      if (markerAt === 0 && c >= 0 && c < seg.length - 1) {
        landmark = joinRaw(seg.slice(0, c + 1)).replace(/,$/, '');
        area = joinRaw(seg.slice(c + 1));
      } else { area = null; landmark = address; }
    }
  } else {
    const k = seg.findIndex((x) => x.comma);
    if (k >= 0 && k < seg.length - 1) ({ area, landmark } = split(k));
  }
  return { address, area: area || null, landmark: landmark || null };
}

export const mobile = (text) => readMobile(text);

/** Which part the owner wants to change after the summary ("naam galat hai" -> 'name'). */
export function field(text) {
  for (const [key, list] of Object.entries(FIELD_WORDS)) if (hasAny(text, list)) return key;
  return null;
}

// ---------- Update calls ----------

function localDate(now, timeZone = 'Asia/Kolkata') {
  const parts = new Intl.DateTimeFormat('en-CA', { timeZone, year: 'numeric', month: '2-digit', day: '2-digit' })
    .format(now);
  return new Date(`${parts}T00:00:00Z`);
}

const iso = (d) => d.toISOString().slice(0, 10);
const addDays = (d, n) => new Date(d.getTime() + n * 86400000);

/** The date the owner means: "aaj", "kal", "Sunday" (the next one, today included), "15 tarikh". */
export function whichDate(text, now = new Date()) {
  const today = localDate(now);
  if (hasAny(text, DAY_AFTER_WORDS)) return iso(addDays(today, 2));
  if (hasAny(text, TOMORROW_WORDS)) return iso(addDays(today, 1));
  if (hasAny(text, TODAY_WORDS)) return iso(today);
  for (const w of words(text)) {
    const day = dayOf(w);
    if (day) {
      const diff = (WEEKDAYS.indexOf(day) - today.getUTCDay() + 7) % 7;
      return iso(addDays(today, diff));
    }
  }
  const dateWord = /(\d{1,2})\s*(tarikh|tareekh|तारीख|तारीख़|date|th|st|nd|rd)\b/iu.exec(normalizeDigits(text));
  if (dateWord) {
    const n = Number(dateWord[1]);
    if (n >= 1 && n <= 31) {
      let d = new Date(Date.UTC(today.getUTCFullYear(), today.getUTCMonth(), n));
      if (d < today) d = new Date(Date.UTC(today.getUTCFullYear(), today.getUTCMonth() + 1, n));
      return iso(d);
    }
  }
  return null;
}

const norm = (s) => lower(s).replace(/[^\p{L}\p{N} ]/gu, '');

/** The existing item the owner is talking about, matched by shared words. */
export function matchItem(text, list = []) {
  const said = new Set(words(text));
  let best = null;
  for (const item of list) {
    const ws = norm(item.name).split(' ').filter(Boolean);
    if (ws.length === 0) continue;
    const hits = ws.filter((w) => said.has(w)).length;
    const score = hits / ws.length;
    if (score >= 0.5 && (!best || score > best.score)) best = { item, score };
  }
  return best ? best.item : null;
}

/**
 * What an owner wants to change on a later call. Returns one of
 * { type: 'holiday', date }, { type: 'weekly_closed', day }, { type: 'add_item', items },
 * { type: 'price', name, price }, { type: 'remove_item', name }, { type: 'hours', hours }, or null.
 */
// "kar do", "add karo", "please": words that ask for the change but are not part of it.
// "do" after "kar"/"de" is "please do", not the number two.
const ASK_WORDS = set([
  'karo', 'kar', 'kariye', 'karein', 'karna', 'kardo', 'dijiye', 'dena', 'de', 'please', 'plz', 'pls',
  'करो', 'कर', 'करिए', 'कीजिए', 'करें', 'दीजिए', 'दे', 'देना', 'item', 'items', 'cheez', 'चीज़', 'चीज',
  'आइटम', 'list', 'mein', 'में', 'website', 'site', 'वेबसाइट', 'pe', 'par', 'पर',
]);
const ADD_SET = set(ADD_WORDS);

function stripAsk(text, also = new Set()) {
  const tokens = tokenize(text);
  const kept = tokens.filter((x, k) => {
    if (ASK_WORDS.has(x.t) || also.has(x.t)) return false;
    const prev = tokens[k - 1]?.t;
    if ((x.t === 'do' || x.t === 'दो') && ['kar', 'de', 'कर', 'दे', 'add', 'daal', 'jod', 'hata'].includes(prev)) return false;
    return true;
  });
  return joinRaw(kept);
}

export function update(text, shop = {}, now = new Date()) {
  const list = shop.items ?? [];
  const closedSaid = words(text).some((w) => CLOSED_SET.has(w));
  const target = matchItem(text, list);

  if (hasAny(text, REMOVE_WORDS) && target) return { type: 'remove_item', name: target.name };

  if (hasAny(text, ADD_WORDS)) {
    const said = items(stripAsk(text, ADD_SET)).filter((x) => x.name);
    // "naya item add karo, 40 rupaye ka" names no item: the call asks which one.
    return { type: 'add_item', items: said };
  }

  const cleaned = stripAsk(text);

  const nums = findNumbers(cleaned).numbers;
  if (target && nums.length > 0 && (hasAny(text, PRICE_WORDS) || !closedSaid)) {
    return { type: 'price', name: target.name, price: nums.at(-1).value };
  }

  if (closedSaid) {
    if (hasAny(text, EVERY_WORDS) || words(text).some((w) => EVERY_SET.has(w))) {
      const day = words(text).map((w) => dayOf(w)).find(Boolean);
      if (day) return { type: 'weekly_closed', day };
    }
    const date = whichDate(text, now);
    if (date) return { type: 'holiday', date };
  }

  if (hasAny(text, HOURS_WORDS) || nums.length >= 2) {
    const h = hours(cleaned);
    if (h) return { type: 'hours', hours: h };
  }
  return null;
}
