import { test } from 'node:test';
import assert from 'node:assert/strict';

import { createCall } from '../lib/call/flow.js';
import { interpret } from '../lib/nlu/index.js';

const NOW = new Date('2026-11-27T10:00:00+05:30');
const understand = async ({ step, text, shop }) => interpret({ step, text, shop, now: NOW });
const heard = (text, confidence = 0.9) => ({ type: 'heard', text, confidence });
const said = (actions) => actions.filter((a) => a.type === 'say').map((a) => a.text).join(' | ');
const of = (actions, type) => actions.filter((a) => a.type === type);

async function talk(call, lines) {
  let last = [];
  for (const line of lines) last = await call.handle(typeof line === 'string' ? heard(line) : line);
  return last;
}

const SETUP = [
  'Hindi', 'Lakshmi Tailors', 'haan', 'silai ka kaam', 'haan',
  'Blouse stitching saade teen sau, fall pico pachaas', 'haan', 'bas',
  'Monday se Saturday, subah das se raat nau, Sunday band', 'haan',
  'Gandhi Nagar, bus stand ke saamne, Madurai', 'haan', 'haan',
];

test('a whole setup call ends with a published website', async () => {
  const call = createCall({ phone: '9845012345', understand });
  assert.match(said(call.start()), /किस भाषा/);
  await talk(call, SETUP);
  const last = await call.handle(heard('haan'));
  const [publish] = of(last, 'publish');
  assert.ok(publish, 'publishes on yes');
  assert.equal(call.ended, true);
  assert.deepEqual(publish.shop.items, [{ name: 'Blouse stitching', price: 350 }, { name: 'Fall pico', price: 50 }]);
  assert.equal(publish.shop.category, 'tailor');
  assert.equal(publish.shop.whatsapp, '9845012345');
  assert.equal(publish.shop.hours.sun, null);
  assert.equal(publish.shop.location.area, 'Gandhi Nagar');
});

test('nothing is saved without a yes, and "No, not 350, 300" fixes only that price', async () => {
  const call = createCall({ phone: '9845012345', understand });
  call.start();
  await talk(call, ['Hindi', 'Lakshmi Tailors', 'haan', 'silai', 'haan']);
  let actions = await call.handle(heard('Blouse stitching saade teen sau, fall pico pachaas'));
  assert.equal(of(actions, 'update').length, 0, 'heard but not saved yet');
  actions = await call.handle(heard('No, not 350, 300'));
  assert.match(said(actions), /Blouse stitching 300 रुपये, Fall pico 50 रुपये/);
  actions = await call.handle(heard('haan'));
  assert.deepEqual(call.state.shop.items.map((x) => x.price), [300, 50]);
});

test('a low-confidence answer is asked again, then narrowed, then skipped', async () => {
  const call = createCall({ phone: '9845012345', understand });
  call.start();
  await talk(call, ['Hindi']);
  let actions = await call.handle(heard('mumble', 0.3));
  assert.match(said(actions), /लाइन साफ़ नहीं/);
  actions = await call.handle(heard('mumble', 0.3));
  assert.match(said(actions), /सिर्फ़ दुकान का नाम/);
  actions = await call.handle(heard('mumble', 0.3));
  assert.match(said(actions), /बाद में WhatsApp/);
  assert.deepEqual(call.state.shop.missing, ['name']);
  assert.equal(call.state.step, 'category');
});

test('three silences end the call politely and save progress for the call back', async () => {
  const call = createCall({ phone: '9845012345', understand });
  call.start();
  await talk(call, ['Hindi', 'Lakshmi Tailors', 'haan']);
  await call.handle({ type: 'silence' });
  await call.handle({ type: 'silence' });
  const actions = await call.handle({ type: 'silence' });
  assert.match(said(actions), /दस मिनट में फिर कॉल/);
  assert.equal(of(actions, 'saveDraft')[0].draft.step, 'category');
  assert.equal(call.ended, true);

  const again = createCall({ phone: '9845012345', understand, draft: of(actions, 'saveDraft')[0].draft });
  assert.match(said(again.start()), /पिछली बार.*काम करते हैं/);
});

test('"peeche" goes back one question', async () => {
  const call = createCall({ phone: '9845012345', understand });
  call.start();
  await talk(call, ['Hindi', 'Lakshmi Tailors', 'haan']);
  const actions = await call.handle(heard('peeche'));
  assert.match(said(actions), /पिछला सवाल.*दुकान का नाम/);
  assert.equal(call.state.step, 'name');
});

test('the call switches to the language the owner asks for', async () => {
  const call = createCall({ phone: '9845012345', understand });
  call.start();
  const actions = await call.handle(heard('Tamil'));
  assert.equal(of(actions, 'language')[0].lang, 'ta');
  assert.match(said(actions), /உங்கள் கடையின் பெயர்/);
  const english = createCall({ phone: '9845012345', understand });
  english.start();
  assert.match(said(await english.handle(heard('English'))), /What is your shop's name/);
});

test('a different WhatsApp number is read back digit by digit, and the keypad is offered', async () => {
  const call = createCall({ phone: '9845012345', understand });
  call.start();
  await talk(call, SETUP.slice(0, -1));
  let actions = await call.handle(heard('nahi'));
  assert.match(said(actions), /WhatsApp नंबर बताइए/);
  await call.handle(heard('mumble'));
  actions = await call.handle(heard('mumble'));
  assert.equal(of(actions, 'keypad').length, 1);
  actions = await call.handle({ type: 'keypad', digits: '9123456780' });
  assert.match(said(actions), /9 1 2 3 4, 5 6 7 8 0/);
  await call.handle(heard('haan'));
  assert.equal(call.state.shop.whatsapp, '9123456780');
});

test('saying no at the summary lets the owner change one part', async () => {
  const call = createCall({ phone: '9845012345', understand });
  call.start();
  await talk(call, SETUP);
  let actions = await call.handle(heard('nahi, naam galat hai'));
  assert.match(said(actions), /दुकान का नाम क्या है/);
  await talk(call, ['Sri Lakshmi Tailors']);
  actions = await call.handle(heard('haan'));
  assert.match(said(actions), /Sri Lakshmi Tailors, सिलाई/);
  actions = await call.handle(heard('haan'));
  assert.equal(of(actions, 'publish')[0].shop.name, 'Sri Lakshmi Tailors');
});

test('an update call confirms each change before applying it', async () => {
  const existing = {
    phone: '9845012345', language: 'hi', name: 'Lakshmi Tailors', category: 'tailor',
    items: [{ name: 'Blouse stitching', price: 350 }], hours: null, holidays: [], location: null, whatsapp: null, missing: [],
  };
  const call = createCall({ phone: '9845012345', understand, existing });
  assert.match(said(call.start()), /Lakshmi Tailors की वेबसाइट/);
  let actions = await call.handle(heard('Sunday ko dukaan band rahegi'));
  assert.match(said(actions), /रविवार, 29 नवंबर को दुकान बंद दिखाएँ/);
  actions = await call.handle(heard('haan'));
  assert.deepEqual(of(actions, 'apply')[0].change, { type: 'holiday', date: '2026-11-29' });
  actions = await call.handle(heard('naya item add karo, 40 rupaye ka'));
  assert.match(said(actions), /कौन सी चीज़/);
  actions = await call.handle(heard('saree fall 40'));
  assert.match(said(actions), /Saree fall 40 रुपये जोड़ दें/);
  await call.handle(heard('haan'));
  actions = await call.handle(heard('bas'));
  assert.equal(call.ended, true);
  assert.deepEqual(call.state.shop.items.map((x) => x.name), ['Blouse stitching', 'Saree fall']);
  assert.deepEqual(call.state.shop.holidays, ['2026-11-29']);
});

test('the Monday call reads out last week\'s numbers', () => {
  const call = createCall({
    phone: '9845012345', understand, existing: { language: 'en', name: 'Shop', items: [], holidays: [], missing: [] },
    weekly: { visits: 42, calls: 9, whatsapp: 5, directions: 3 },
  });
  const actions = call.start();
  assert.match(said(actions), /42 people saw your website, 9 called you, 5 sent a WhatsApp message and 3 looked up directions/);
  assert.equal(call.ended, true);
});

test('"phir se boliye" repeats the last line and "samajh nahi aaya" explains with an example', async () => {
  const call = createCall({ phone: '9845012345', understand });
  call.start();
  await talk(call, ['Hindi', 'Lakshmi Tailors', 'haan']);
  let actions = await call.handle(heard('phir se boliye'));
  assert.match(said(actions), /आप क्या काम करते हैं/);
  actions = await call.handle(heard('samajh nahi aaya'));
  assert.match(said(actions), /किस चीज़ की है/);
  assert.equal(call.state.fails, 0, 'asking for help is not a failed answer');
  await talk(call, ['silai']);
  actions = await call.handle(heard('samajh nahi aaya'));
  assert.match(said(actions), /सही सुना है तो हाँ.*सिलाई की दुकान। सही है/);
});

test('"meri website sunao" reads the website aloud, then carries on', async () => {
  const existing = {
    phone: '9845012345', language: 'hi', name: 'Lakshmi Tailors', category: 'tailor',
    items: [{ name: 'Blouse stitching', price: 350 }], hours: null, holidays: [], location: { address: 'Gandhi Nagar' }, whatsapp: null, missing: [],
  };
  const call = createCall({ phone: '9845012345', understand, existing });
  call.start();
  const actions = await call.handle(heard('meri website sunao'));
  assert.match(said(actions), /Lakshmi Tailors, सिलाई की दुकान।.*Blouse stitching 350 रुपये.*पता: Gandhi Nagar.*कुछ बदलना है/);

  const setup = createCall({ phone: '9845012345', understand });
  setup.start();
  await talk(setup, ['Hindi', 'Lakshmi Tailors', 'haan']);
  assert.match(said(await setup.handle(heard('meri website sunao'))), /Lakshmi Tailors.*आप क्या काम करते हैं/);
});

test('every sample call publishes a website and then changes it', async () => {
  const { SAMPLES } = await import('../lib/call/samples.js');
  const { applyChange } = await import('../lib/call/shop.js');
  for (const [lang, sample] of Object.entries(SAMPLES)) {
    const call = createCall({ phone: sample.phone, understand });
    call.start();
    let published = null;
    for (const e of sample.setup) {
      const actions = await call.handle(heard(e.text, e.confidence ?? 0.92));
      published = of(actions, 'publish')[0]?.shop ?? published;
    }
    assert.ok(published, `${lang} sample publishes`);
    assert.deepEqual(published.items.map((x) => x.price), [300, 50], `${lang} correction applied`);
    let shop = published;
    const update = createCall({ phone: sample.phone, understand, existing: shop });
    update.start();
    for (const e of sample.update) {
      for (const a of await update.handle(heard(e.text))) if (a.type === 'apply') shop = applyChange(shop, a.change);
    }
    assert.deepEqual(shop.holidays, ['2026-11-29'], `${lang} update applied`);
    assert.equal(update.ended, true);
  }
});
