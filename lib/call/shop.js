// The shop record the call fills in, and the changes an owner can make on a later call.

export const MAX_ITEMS = 10;

export function emptyShop(phone, lang = 'hi') {
  return {
    phone,
    language: lang,
    name: null,
    category: null,
    items: [],
    hours: null,
    holidays: [],
    location: null,
    whatsapp: null,
    missing: [],
  };
}

const same = (a, b) => a.trim().toLowerCase() === b.trim().toLowerCase();

/** Applies one change from an update call and returns a new shop. */
export function applyChange(shop, change) {
  const next = structuredClone(shop);
  switch (change.type) {
    case 'holiday':
      if (!next.holidays.includes(change.date)) next.holidays = [...next.holidays, change.date].sort();
      break;
    case 'weekly_closed':
      next.hours = { ...(next.hours ?? {}), [change.day]: null };
      break;
    case 'add_item':
      for (const item of change.items) {
        const existing = next.items.find((x) => same(x.name, item.name));
        if (existing) existing.price = item.price;
        else if (next.items.length < MAX_ITEMS) next.items.push({ name: item.name, price: item.price ?? null });
      }
      break;
    case 'price': {
      const item = next.items.find((x) => same(x.name, change.name));
      if (item) item.price = change.price;
      break;
    }
    case 'remove_item':
      next.items = next.items.filter((x) => !same(x.name, change.name));
      break;
    case 'hours':
      next.hours = change.hours;
      break;
    default:
      throw new Error(`unknown change: ${change.type}`);
  }
  next.missing = next.missing.filter((m) => !(m === 'items' && next.items.length) && !(m === 'hours' && next.hours));
  return next;
}

// Indian scripts share one layout (each block of 128 code points puts the same letter at the
// same offset), so one table turns any of them into Latin letters for a web address.
const BLOCKS = [0x0900, 0x0980, 0x0a00, 0x0a80, 0x0b00, 0x0b80, 0x0c00, 0x0c80, 0x0d00];
const VOWELS = { 5: 'a', 6: 'aa', 7: 'i', 8: 'ee', 9: 'u', 10: 'oo', 11: 'ri', 14: 'e', 15: 'e', 16: 'ai', 18: 'o', 19: 'o', 20: 'au' };
const CONSONANTS = {
  21: 'k', 22: 'kh', 23: 'g', 24: 'gh', 25: 'n', 26: 'ch', 27: 'chh', 28: 'j', 29: 'jh', 30: 'n', 31: 't', 32: 'th',
  33: 'd', 34: 'dh', 35: 'n', 36: 't', 37: 'th', 38: 'd', 39: 'dh', 40: 'n', 41: 'n', 42: 'p', 43: 'ph', 44: 'b',
  45: 'bh', 46: 'm', 47: 'y', 48: 'r', 49: 'r', 50: 'l', 51: 'l', 52: 'zh', 53: 'v', 54: 'sh', 55: 'sh', 56: 's', 57: 'h',
};
const SIGNS = { 62: 'a', 63: 'i', 64: 'i', 65: 'u', 66: 'u', 67: 'ri', 70: 'e', 71: 'e', 72: 'ai', 74: 'o', 75: 'o', 76: 'au' };
const VIRAMA = 77;
const INHERENT = '\u0001';

/** "लक्ष्मी टेलर्स" -> "lakshmi telars", "லட்சுமி" -> "latchumi". Good enough for a web address. */
export function transliterate(text) {
  const chars = [...String(text ?? '')];
  const offset = (ch) => {
    const code = ch?.codePointAt(0);
    const block = BLOCKS.find((b) => code >= b && code < b + 128);
    return block === undefined ? null : code - block;
  };
  let out = '';
  chars.forEach((ch, i) => {
    const o = offset(ch);
    if (o === null) {
      out += ch;
      return;
    }
    if (CONSONANTS[o]) {
      const next = offset(chars[i + 1]);
      out += CONSONANTS[o];
      // The vowel every consonant carries unless a sign or virama follows; marked so the last one can drop.
      if (next === null || (!SIGNS[next] && next !== VIRAMA && next !== 60)) out += INHERENT;
    } else if (VOWELS[o]) out += VOWELS[o];
    else if (SIGNS[o]) out += SIGNS[o];
    else if (o === 1 || o === 2) out += 'n';
    else if (o >= 102 && o <= 111) out += String(o - 102);
  });
  // Hindi and its neighbours drop a word's last carried vowel: "telara" is said "telar".
  return out.replace(/\u0001(?=$|[^\p{L}\u0001])/gu, '').replace(/\u0001/g, 'a');
}

/** A web address for the shop from its name, in any Indian script; otherwise from the phone number. */
export function slugify(name, phone = '') {
  const base = transliterate(name)
    .normalize('NFKD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 40);
  return base.length >= 3 ? base : `shop-${String(phone).slice(-4) || '0000'}`;
}

/** Whether the shop is open at a moment, in India time. Returns { open, holiday }. */
export function openState(shop, now = new Date()) {
  const parts = Object.fromEntries(new Intl.DateTimeFormat('en-GB', {
    timeZone: 'Asia/Kolkata', weekday: 'short', hour: '2-digit', minute: '2-digit', hour12: false,
    year: 'numeric', month: '2-digit', day: '2-digit',
  }).formatToParts(now).map((p) => [p.type, p.value]));
  const today = `${parts.year}-${parts.month}-${parts.day}`;
  if ((shop.holidays ?? []).includes(today)) return { open: false, holiday: true };
  const day = parts.weekday.slice(0, 3).toLowerCase();
  const slot = shop.hours?.[day];
  if (!slot) return { open: false, holiday: false };
  const minute = `${parts.hour === '24' ? '00' : parts.hour}:${parts.minute}`;
  return { open: minute >= slot.open && minute < slot.close, holiday: false };
}
