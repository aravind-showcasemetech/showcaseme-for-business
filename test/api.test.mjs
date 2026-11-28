import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { mkdtemp, rm } from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';

// The tests run with no keys, as the judges will, and with their own data folder.
for (const k of ['GEMINI_API_KEY', 'GEMINI_MODEL', 'SARVAM_API_KEY']) delete process.env[k];
const dir = await mkdtemp(path.join(os.tmpdir(), 'scm-api-'));
process.env.DATA_DIR = dir;
const api = await import('../lib/server/api.js');
const { links } = await import('../lib/call/site.js');

after(() => rm(dir, { recursive: true, force: true }));

const call = async (handler, { method = 'GET', body, params = {}, raw, type } = {}) => {
  const req = new Request('http://localhost/api', {
    method,
    headers: body || raw ? { 'content-type': type ?? 'application/json' } : {},
    body: raw ?? (body ? JSON.stringify(body) : undefined),
  });
  const res = await handler(req, { params: Promise.resolve(params) });
  return { status: res.status, body: res.status === 204 ? null : await res.json().catch(() => null) };
};

const SHOP = {
  phone: '9845012345',
  language: 'hi',
  name: 'Lakshmi Tailors',
  category: 'tailor',
  items: [{ name: 'Blouse stitching', price: 350 }],
  hours: { sun: null, mon: { open: '10:00', close: '21:00' }, tue: null, wed: null, thu: null, fri: null, sat: null },
  holidays: [],
  location: { address: 'Gandhi Nagar, Madurai', area: 'Gandhi Nagar', landmark: null },
  whatsapp: '9845012345',
  missing: [],
};

const publish = (shop) => call(api.publishShop, { method: 'POST', body: { shop } });

test('config says AI and cloud voice are off without keys', async () => {
  const { status, body } = await call(api.getConfig);
  assert.equal(status, 200);
  assert.equal(body.ai, false);
  assert.equal(body.cloudSpeech, false);
  assert.equal(body.storage, 'files');
  assert.equal(body.languages.ta, 'Tamil');
});

test('cloud speech says "key not set" instead of failing', async () => {
  const { status, body } = await call(api.postStt, { method: 'POST', raw: 'x', type: 'audio/webm' });
  assert.equal(status, 503);
  assert.equal(body.error, 'key not set');
});

test('answers are understood on the server with rules when no AI key is set', async () => {
  const { status, body } = await call(api.postUnderstand, { method: 'POST', body: { step: 'items', text: 'chai 10 rupaye samosa 15', lang: 'hi' } });
  assert.equal(status, 200);
  assert.equal(body.source, 'rules');
  assert.deepEqual(body.value, [{ name: 'Chai', price: 10 }, { name: 'Samosa', price: 15 }]);
  assert.equal((await call(api.postUnderstand, { method: 'POST', body: { step: 'nope', text: 'x' } })).status, 400);
});

test('publishing gives the shop an address; the same number keeps it, a new owner gets -2', async () => {
  const first = await publish(SHOP);
  assert.equal(first.status, 201);
  assert.equal(first.body.path, '/b/lakshmi-tailors');
  assert.equal((await publish(SHOP)).body.shop.slug, 'lakshmi-tailors');
  assert.equal((await publish({ ...SHOP, phone: '9123456780' })).body.shop.slug, 'lakshmi-tailors-2');
  assert.equal((await publish({ ...SHOP, phone: '9811111111', name: 'लक्ष्मी टेलर्स' })).body.path, '/b/lakshmi-telars');
});

test('the caller is recognised by their number', async () => {
  await publish(SHOP);
  const { body } = await call(api.getCaller, { params: { phone: '9845012345' } });
  assert.equal(body.shop.slug, 'lakshmi-tailors');
  assert.equal((await call(api.getCaller, { params: { phone: '12' } })).status, 400);
});

test('only the shop\'s own number can change or remove it', async () => {
  await publish(SHOP);
  const change = { type: 'price', name: 'Blouse stitching', price: 300 };
  const params = { slug: 'lakshmi-tailors' };
  assert.equal((await call(api.changeShop, { method: 'POST', params, body: { phone: '9000000000', change } })).status, 403);
  const ok = await call(api.changeShop, { method: 'POST', params, body: { phone: '9845012345', change } });
  assert.equal(ok.status, 200);
  assert.equal(ok.body.shop.items[0].price, 300);

  await publish({ ...SHOP, phone: '9822222222', name: 'Remove Me' });
  const gone = { slug: 'remove-me' };
  assert.equal((await call(api.deleteShop, { method: 'DELETE', params: gone, body: { phone: '9000000000' } })).status, 403);
  assert.equal((await call(api.deleteShop, { method: 'DELETE', params: gone, body: { phone: '9822222222' } })).status, 204);
  assert.equal((await call(api.getShop, { params: gone })).status, 404);
});

test('a dropped call is saved and can be resumed', async () => {
  const draft = { lang: 'ta', step: 'hours', shop: { name: 'Kadai', items: [{ name: 'Tea', price: 10 }] } };
  assert.equal((await call(api.putDraft, { method: 'PUT', params: { phone: '9833333333' }, body: { draft } })).status, 204);
  const { body } = await call(api.getCaller, { params: { phone: '9833333333' } });
  assert.equal(body.draft.step, 'hours');
  assert.equal(body.draft.shop.name, 'Kadai');
  assert.equal((await call(api.deleteDraft, { method: 'DELETE', params: { phone: '9833333333' } })).status, 204);
});

test('bad shops are refused', async () => {
  for (const shop of [
    { ...SHOP, phone: '12345' },
    { ...SHOP, name: '' },
    { ...SHOP, items: Array.from({ length: 11 }, (_, i) => ({ name: `x${i}`, price: 1 })) },
    { ...SHOP, hours: { ...SHOP.hours, mon: { open: '21:00', close: '10:00' } } },
  ]) assert.equal((await publish(shop)).status, 400);
});

test('visits and taps add up for the Monday call; previews are not counted', async () => {
  await publish(SHOP);
  const params = { slug: 'lakshmi-tailors' };
  const before = (await call(api.getWeek, { params })).body;
  await api.shopForPage('lakshmi-tailors', { countVisit: true });
  await api.shopForPage('lakshmi-tailors', { countVisit: false });
  await call(api.addEvent, { method: 'POST', params, body: { type: 'call' } });
  await call(api.addEvent, { method: 'POST', params, body: { type: 'whatsapp' } });
  assert.equal((await call(api.addEvent, { method: 'POST', params, body: { type: 'hack' } })).status, 400);
  const week = (await call(api.getWeek, { params })).body;
  assert.equal(week.visits, before.visits + 1);
  assert.equal(week.calls, before.calls + 1);
  assert.equal(week.whatsapp, before.whatsapp + 1);
});

test('Call, WhatsApp and Directions links come from the shop', () => {
  const l = links(SHOP);
  assert.equal(l.call, 'tel:+919845012345');
  assert.match(l.whatsapp, /^https:\/\/wa\.me\/919845012345\?text=/);
  assert.match(l.directions, /google\.com\/maps\/search\/\?api=1&query=Lakshmi%20Tailors/);
  assert.equal(links({ name: 'X' }).call, null);
});
