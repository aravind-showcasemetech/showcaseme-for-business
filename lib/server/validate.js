// The server never trusts a shop or a change sent by the page: every field is checked and
// cut to size before it is stored or shown to the public.

import { SUPPORTED } from '../call/script.js';
import { STEP_NAMES } from '../nlu/index.js';

export const CATEGORIES = ['kirana', 'tailor', 'salon', 'mechanic', 'tiffin', 'other'];
export const FIELDS = ['name', 'category', 'items', 'hours', 'location', 'whatsapp'];
const DAYS = ['sun', 'mon', 'tue', 'wed', 'thu', 'fri', 'sat'];
const UNITS = ['kilo', 'piece', 'plate', 'dozen', 'litre', 'metre', 'packet', 'hour'];
const CHANGE_TYPES = ['holiday', 'weekly_closed', 'add_item', 'price', 'remove_item', 'hours'];

export class Invalid extends Error {}

const str = (v, max, { required = false } = {}) => {
  if (v == null || v === '') {
    if (required) throw new Invalid('missing text');
    return null;
  }
  if (typeof v !== 'string') throw new Invalid('text expected');
  const t = v.replace(/[\u0000-\u001f\u007f]/g, ' ').replace(/\s+/g, ' ').trim();
  if (t.length > max) throw new Invalid(`text longer than ${max}`);
  return t || null;
};

export const phone = (v) => {
  const d = String(v ?? '').replace(/\D/g, '').replace(/^(?:91|0)(?=\d{10}$)/, '');
  if (!/^[6-9]\d{9}$/.test(d)) throw new Invalid('a 10-digit Indian mobile number is expected');
  return d;
};

const time = (v) => {
  if (typeof v !== 'string' || !/^([01]\d|2[0-3]):[0-5]\d$/.test(v)) throw new Invalid('time must be HH:MM');
  return v;
};

export function hours(v) {
  if (v == null) return null;
  if (typeof v !== 'object') throw new Invalid('hours expected');
  const out = {};
  for (const d of DAYS) {
    const slot = v[d];
    if (slot == null) out[d] = null;
    else {
      const open = time(slot.open);
      const close = time(slot.close);
      if (open >= close) throw new Invalid('a shop must open before it closes');
      out[d] = { open, close };
    }
  }
  return out;
}

export function items(v) {
  if (!Array.isArray(v)) throw new Invalid('items expected');
  if (v.length > 10) throw new Invalid('at most 10 items');
  return v.map((x) => {
    const price = x.price == null ? null : Number(x.price);
    if (price != null && !(Number.isFinite(price) && price >= 0 && price < 1e7)) throw new Invalid('bad price');
    const item = { name: str(x.name, 50, { required: true }), price };
    if (x.unit && UNITS.includes(x.unit)) item.unit = x.unit;
    return item;
  });
}

const isoDate = (v) => {
  if (typeof v !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(v) || Number.isNaN(Date.parse(v))) throw new Invalid('date must be YYYY-MM-DD');
  return v;
};

function location(v) {
  if (v == null) return null;
  return { address: str(v.address, 200, { required: true }), area: str(v.area, 120), landmark: str(v.landmark, 160) };
}

export function shop(v) {
  if (!v || typeof v !== 'object') throw new Invalid('shop expected');
  const language = SUPPORTED.includes(v.language) ? v.language : 'hi';
  const category = v.category == null ? null : CATEGORIES.includes(v.category) ? v.category : 'other';
  return {
    phone: phone(v.phone),
    language,
    name: str(v.name, 60, { required: true }),
    category,
    items: items(v.items ?? []),
    hours: hours(v.hours),
    holidays: (Array.isArray(v.holidays) ? v.holidays : []).slice(0, 30).map(isoDate),
    location: location(v.location),
    whatsapp: v.whatsapp ? phone(v.whatsapp) : null,
    missing: (Array.isArray(v.missing) ? v.missing : []).filter((m) => FIELDS.includes(m)),
  };
}

export function change(v) {
  if (!v || !CHANGE_TYPES.includes(v.type)) throw new Invalid('unknown change');
  switch (v.type) {
    case 'holiday': return { type: 'holiday', date: isoDate(v.date) };
    case 'weekly_closed':
      if (!DAYS.includes(v.day)) throw new Invalid('day expected');
      return { type: 'weekly_closed', day: v.day };
    case 'add_item': return { type: 'add_item', items: items(v.items) };
    case 'price': {
      const price = Number(v.price);
      if (!(Number.isFinite(price) && price >= 0 && price < 1e7)) throw new Invalid('bad price');
      return { type: 'price', name: str(v.name, 50, { required: true }), price };
    }
    case 'remove_item': return { type: 'remove_item', name: str(v.name, 50, { required: true }) };
    default: return { type: 'hours', hours: hours(v.hours) };
  }
}

export function understandRequest(body) {
  if (!body || !STEP_NAMES.includes(body.step)) throw new Invalid('unknown step');
  const text = str(body.text, 500, { required: true });
  const lang = SUPPORTED.includes(body.lang) ? body.lang : 'hi';
  let context = {};
  try {
    context = body.shop ? { items: items(body.shop.items ?? []), name: str(body.shop.name, 60) } : {};
  } catch {
    context = {};
  }
  return { step: body.step, text, lang, shop: context };
}
