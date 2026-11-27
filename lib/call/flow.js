// The call itself: a state machine that takes what the owner said (or their silence) and
// returns what to do next. It never touches audio, the network or the page, so it runs the
// same in the browser and in tests. A phone line can replace the browser by feeding it the
// same events (see README, "From browser to phone line").

import { line, readBack, summary, changeName, siteSpeech } from './script.js';
import { emptyShop, applyChange, MAX_ITEMS } from './shop.js';

export const SETUP_STEPS = ['language', 'name', 'category', 'items', 'hours', 'location', 'whatsapp', 'publish'];
export const MIN_CONFIDENCE = 0.6;
const MAX_FAILS = 3;
const MAX_SILENCES = 3;

/**
 * @param {object} opts
 * @param {string} opts.phone           caller's 10-digit number
 * @param {Function} opts.understand    async ({ step, text, lang, shop }) => interpretation
 * @param {object} [opts.existing]      a published shop: the call becomes an update call
 * @param {object} [opts.draft]         saved progress from a call that dropped
 * @param {object} [opts.weekly]        { visits, calls, whatsapp, directions }: the Monday call
 */
export function createCall({ phone, understand, existing = null, draft = null, weekly = null }) {
  const s = draft
    ? { ...structuredClone(draft), phase: draft.step === 'whatsapp' ? 'same' : draft.step === 'publish' ? 'confirm' : 'ask', resumed: true }
    : {
      mode: weekly ? 'weekly' : existing ? 'update' : 'setup',
      lang: existing?.language ?? 'hi',
      step: existing ? 'update' : 'language',
      phase: 'ask',
      shop: existing ? structuredClone(existing) : emptyShop(phone),
    };
  Object.assign(s, { pending: null, fails: 0, silences: 0, editing: false, ended: false, lastSays: [] });

  let out = [];
  const say = (key, vars) => out.push({ type: 'say', text: line(s.lang, key, vars), lang: s.lang });
  const sayText = (text) => out.push({ type: 'say', text, lang: s.lang });
  const changed = () => out.push({ type: 'update', shop: structuredClone(s.shop) });
  const showPending = () => out.push({ type: 'pending', step: s.step, value: structuredClone(s.pending) });
  const end = (reason) => {
    s.ended = true;
    out.push({ type: 'end', reason });
  };
  const snapshot = () => ({ mode: s.mode, lang: s.lang, step: s.step, shop: structuredClone(s.shop) });
  const flush = () => {
    const actions = out;
    out = [];
    // Remember the last thing said, so "phir se boliye" can repeat it word for word.
    const says = actions.filter((a) => a.type === 'say');
    if (says.length) s.lastSays = says.map((a) => ({ ...a }));
    return actions;
  };

  function ask() {
    switch (s.step) {
      case 'language': return out.push({ type: 'say', text: line('hi', 'greet'), lang: 'hi' });
      case 'name': return say('askName');
      case 'category': return say('askCategory');
      case 'items': return say(s.phase === 'more' ? 'askMore' : 'askItems');
      case 'hours': return say('askHours');
      case 'location': return say('askLocation');
      case 'whatsapp':
        return s.phase === 'same'
          ? say('askWhatsappSame', { last4: phone.slice(-4).split('').join(' ') })
          : say('askWhatsappNumber');
      case 'publish':
        if (s.phase === 'field') return say('whichField');
        sayText(summary(s.shop, s.lang));
        return say('askPublish');
      case 'update': return say('narrower.update');
      default: return undefined;
    }
  }

  function goTo(step) {
    s.step = step;
    s.phase = step === 'whatsapp' ? 'same' : step === 'publish' ? 'confirm' : 'ask';
    s.pending = null;
    s.fails = 0;
    ask();
  }

  function advance() {
    if (s.editing) {
      s.editing = false;
      goTo('publish');
    } else {
      goTo(SETUP_STEPS[SETUP_STEPS.indexOf(s.step) + 1]);
    }
    if (s.mode === 'setup') out.push({ type: 'saveDraft', draft: snapshot() });
  }

  function commit(step, value) {
    if (step === 'location') s.shop.location = value;
    else s.shop[step] = value;
    s.shop.missing = s.shop.missing.filter((m) => m !== step);
    changed();
  }

  function giveUp() {
    if (s.step === 'language') {
      s.lang = 'hi';
      s.shop.language = 'hi';
      out.push({ type: 'language', lang: 'hi' });
      say('langSet');
      return advance();
    }
    if (s.mode === 'update') {
      say('bye');
      return end('not_understood');
    }
    if (s.step === 'publish') {
      s.fails = 0;
      return say('sayYesNo');
    }
    if (!(s.step === 'items' && s.shop.items.length > 0) && !s.shop.missing.includes(s.step)) {
      s.shop.missing.push(s.step);
      changed();
    }
    say('skipMissing');
    return advance();
  }

  function fail(unclear = false) {
    s.fails += 1;
    if (s.fails >= MAX_FAILS) return giveUp();
    if (s.fails === 1) return say(unclear ? 'unclearLine' : s.mode === 'update' ? 'narrower.update' : 'notUnderstood');
    const key = s.mode === 'update' ? 'update' : s.step === 'publish' ? 'field' : s.step;
    say(`narrower.${key}`);
    if (s.step === 'whatsapp') out.push({ type: 'keypad' });
    return undefined;
  }

  function failYesNo() {
    s.fails += 1;
    if (s.fails >= MAX_FAILS) return giveUp();
    return say('sayYesNo');
  }

  function onSilence() {
    s.silences += 1;
    if (s.silences >= MAX_SILENCES) {
      say('callBackLater');
      if (s.mode === 'setup') out.push({ type: 'saveDraft', draft: snapshot() });
      return end('no_answer');
    }
    const yesNoQuestion = s.phase === 'confirm' || s.phase === 'same';
    if (yesNoQuestion) return say('sayYesNo');
    const key = s.mode === 'update' ? 'update' : s.step === 'publish' ? 'field' : s.step;
    if (s.step === 'language') return out.push({ type: 'say', text: line('hi', 'narrower.language'), lang: 'hi' });
    return say(`narrower.${key}`);
  }

  function confirmValue(value) {
    s.pending = value;
    s.phase = 'confirm';
    showPending();
    sayText(readBack(s.step, value, s.lang));
  }

  // ----- repeat, help, read my website: never counted as a failed answer -----

  function onRepeat() {
    if (s.lastSays.length) out.push(...s.lastSays.map((a) => ({ ...a })));
    else ask();
  }

  function onHelp() {
    if (s.mode === 'update') {
      say(s.phase === 'confirm' ? 'help.confirm' : 'help.update');
      if (s.phase === 'confirm') sayText(changeName(s.pending, s.lang));
      return;
    }
    if (s.step === 'language') {
      out.push({ type: 'say', text: line('hi', 'help.language'), lang: 'hi' });
      return;
    }
    if (s.phase === 'confirm' && s.step !== 'publish') {
      say('help.confirm');
      sayText(readBack(s.step, s.pending, s.lang));
      return;
    }
    if (s.step === 'publish') {
      say(s.phase === 'field' ? 'help.field' : 'help.publish');
      return;
    }
    say(`help.${s.step}`);
    if (s.phase === 'same') ask();
  }

  function onReadSite() {
    sayText(siteSpeech(s.shop, s.lang));
    if (s.mode === 'update') {
      if (s.phase === 'confirm') return sayText(changeName(s.pending, s.lang));
      s.phase = 'ask';
      return say('afterRead');
    }
    if (s.phase === 'confirm') return sayText(readBack(s.step, s.pending, s.lang));
    return ask();
  }

  // ----- setup call -----

  function onLanguage(r, detected) {
    // The owner may name a language, or just start talking in one: cloud speech detects it.
    const code = r.value ?? detected ?? null;
    if (!code) return fail();
    s.lang = code;
    s.shop.language = code;
    out.push({ type: 'language', lang: code });
    say('langSet');
    return advance();
  }

  function onSimple(r) {
    if (s.phase === 'ask') return r.value ? confirmValue(r.value) : fail();
    if (r.yesNo === 'yes') {
      commit(s.step, s.pending);
      return advance();
    }
    if (r.yesNo === 'no') {
      if (r.correction) return confirmValue(r.correction);
      s.phase = 'ask';
      return say('tellAgain');
    }
    return r.value ? confirmValue(r.value) : failYesNo();
  }

  function onItems(r) {
    if (s.phase === 'ask' || s.phase === 'more') {
      const finished = r.done || (s.phase === 'more' && r.yesNo === 'no' && !r.value);
      if (finished) {
        if (s.shop.items.length > 0) return advance();
        s.phase = 'ask';
        return say('needOneItem');
      }
      if (r.value) return confirmValue(r.value);
      if (s.phase === 'more' && r.yesNo === 'yes') {
        s.phase = 'ask';
        return say('tellAgain');
      }
      return fail();
    }
    // confirm
    if (r.yesNo === 'yes') {
      s.shop.items = [...s.shop.items, ...s.pending].slice(0, MAX_ITEMS);
      s.shop.missing = s.shop.missing.filter((m) => m !== 'items');
      s.pending = null;
      s.fails = 0;
      changed();
      if (s.shop.items.length >= MAX_ITEMS) {
        say('maxItems');
        return advance();
      }
      s.phase = 'more';
      return say('askMore');
    }
    if (r.yesNo === 'no') {
      if (r.correction) return confirmValue(r.correction);
      // "No, not 350, 300": the item priced 350 becomes 300. With one number, the last item changes.
      if (r.numbers.length > 0 && s.pending?.length) {
        const fixed = structuredClone(s.pending);
        const wrong = r.numbers.length > 1 ? fixed.findIndex((x) => x.price === r.numbers[0]) : -1;
        fixed.at(wrong >= 0 ? wrong : -1).price = r.numbers.at(-1);
        return confirmValue(fixed);
      }
      s.phase = 'ask';
      return say('tellAgain');
    }
    return r.value ? confirmValue(r.value) : failYesNo();
  }

  function onWhatsapp(r) {
    if (s.phase === 'same') {
      if (r.yesNo === 'yes') {
        commit('whatsapp', phone);
        return advance();
      }
      if (r.value) return confirmValue(r.value);
      if (r.yesNo === 'no') {
        s.phase = 'ask';
        return say('askWhatsappNumber');
      }
      return failYesNo();
    }
    return onSimple(r);
  }

  function editField(fieldName) {
    s.editing = true;
    if (fieldName === 'items') {
      s.shop.items = [];
      changed();
    }
    goTo(fieldName);
    if (fieldName === 'whatsapp') {
      s.phase = 'ask';
      out.pop();
      say('askWhatsappNumber');
    }
  }

  function onPublish(r) {
    if (s.phase === 'field') return r.value ? editField(r.value) : fail();
    if (r.yesNo === 'yes') {
      out.push({ type: 'publish', shop: structuredClone(s.shop) });
      say('published');
      return end('published');
    }
    if (r.value) return editField(r.value);
    if (r.yesNo === 'no') {
      s.phase = 'field';
      return say('whichField');
    }
    return failYesNo();
  }

  // ----- update call -----

  function onUpdate(r) {
    if (s.phase === 'askItem') {
      if (!r.value) return fail();
      s.pending = { type: 'add_item', items: r.value };
      s.phase = 'confirm';
      return sayText(changeName(s.pending, s.lang));
    }
    if (s.phase === 'confirm') {
      if (r.yesNo === 'yes') {
        out.push({ type: 'apply', change: s.pending });
        s.shop = applyChange(s.shop, s.pending);
        changed();
        s.pending = null;
        s.phase = 'ask';
        s.fails = 0;
        return say('updated');
      }
      if (r.yesNo === 'no') {
        if (r.correction) {
          s.pending = r.correction;
          return sayText(changeName(s.pending, s.lang));
        }
        s.phase = 'ask';
        return say('tellAgain');
      }
      return failYesNo();
    }
    // ask
    if (r.done || (r.yesNo === 'no' && !r.value)) {
      say('bye');
      return end('done');
    }
    if (r.value) {
      if (r.value.type === 'add_item' && r.value.items.length === 0) {
        s.phase = 'askItem';
        return say('updateAskItem');
      }
      s.pending = r.value;
      s.phase = 'confirm';
      return sayText(changeName(s.pending, s.lang));
    }
    if (r.yesNo === 'yes') return say('tellAgain');
    return fail();
  }

  function parseStep() {
    if (s.mode === 'update') return s.phase === 'askItem' ? 'items' : 'update';
    if (s.step === 'publish') return 'field';
    return s.step;
  }

  return {
    get state() { return s; },
    get lang() { return s.lang; },
    get ended() { return s.ended; },
    /** Whether the owner is being asked for digits, so the page can offer the keypad. */
    get wantsDigits() { return s.step === 'whatsapp' && s.phase === 'ask'; },

    start() {
      if (s.mode === 'weekly') {
        say('weekly', weekly);
        say('bye');
        end('weekly');
      } else if (s.mode === 'update') {
        say('updateGreet', { name: s.shop.name });
      } else if (s.resumed) {
        say('resume');
        ask();
      } else {
        ask();
      }
      return flush();
    },

    /** ev: { type: 'heard', text, confidence, detected? } | { type: 'silence' } | { type: 'keypad', digits } */
    async handle(ev) {
      if (s.ended) return [];
      if (ev.type === 'silence') {
        onSilence();
        return flush();
      }
      const text = ev.type === 'keypad' ? ev.digits : String(ev.text ?? '').trim();
      if (!text) {
        onSilence();
        return flush();
      }
      if (ev.type === 'heard' && ev.confidence > 0 && ev.confidence < MIN_CONFIDENCE) {
        fail(true);
        return flush();
      }
      s.silences = 0;
      const r = await understand({ step: parseStep(), text, lang: s.lang, shop: s.shop });

      if (s.step !== 'language' && r.readSite) {
        onReadSite();
        return flush();
      }
      if (r.help) {
        onHelp();
        return flush();
      }
      if (r.repeat) {
        onRepeat();
        return flush();
      }

      const index = SETUP_STEPS.indexOf(s.step);
      if (s.mode === 'setup' && r.back && !r.value && index > 1 && !s.editing) {
        say('goingBack');
        goTo(SETUP_STEPS[index - 1]);
        return flush();
      }

      if (s.mode === 'update') onUpdate(r);
      else if (s.step === 'language') onLanguage(r, ev.detected);
      else if (s.step === 'items') onItems(r);
      else if (s.step === 'whatsapp') onWhatsapp(r);
      else if (s.step === 'publish') onPublish(r);
      else onSimple(r);
      return flush();
    },
  };
}
