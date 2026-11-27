import {
  detectLanguage, yesNo, isBack, isDone, withoutYesNo, shopName, category, items, hours, location,
  mobile, field, update, isRepeat, isHelp, wantsSite,
} from './parse.js';
import { findNumbers } from './numbers.js';

export { normalizeDigits } from './numbers.js';

const READERS = {
  language: (text) => detectLanguage(text),
  name: (text) => shopName(text),
  category: (text) => category(text),
  items: (text) => {
    const list = items(text);
    return list.length ? list : null;
  },
  hours: (text) => hours(text),
  location: (text) => location(text),
  whatsapp: (text) => mobile(text),
  field: (text) => field(text),
  update: (text, ctx) => update(text, ctx.shop, ctx.now),
};

export const STEP_NAMES = Object.keys(READERS);

/**
 * Everything the call needs from one thing the owner said, read with rules (no keys needed).
 * `value` is the answer to the current step; `correction` is the answer with yes/no removed,
 * so "No, not 350, 300" can change the price without a second question.
 */
export function interpret({ step, text, shop = {}, now = new Date() }) {
  const read = READERS[step];
  if (!read) throw new Error(`unknown step: ${step}`);
  const yn = yesNo(text);
  const result = {
    text,
    yesNo: yn,
    back: isBack(text),
    done: isDone(text),
    repeat: isRepeat(text),
    help: isHelp(text),
    readSite: wantsSite(text),
    language: detectLanguage(text),
    numbers: findNumbers(text).numbers.map((n) => n.value),
    value: read(text, { shop, now }),
    correction: null,
    source: 'rules',
  };
  if (yn === 'no') {
    const rest = withoutYesNo(text);
    if (rest.trim()) result.correction = read(rest, { shop, now });
  }
  return result;
}
