// Where shops are kept: the JSON file (with its fallback when the disk is read-only, as on Vercel)
// and Upstash Redis, tested against a small in-memory stand-in for its REST API.
import { test, after } from 'node:test';
import assert from 'node:assert/strict';
import { mkdtemp, rm, writeFile, readFile } from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';

const TOKEN = 'test-token-not-a-secret';
const URL_ = 'https://example-redis.upstash.io';

// The API part below runs on Redis: set its variables before anything reads them.
for (const k of ['GEMINI_API_KEY', 'GEMINI_MODEL', 'SARVAM_API_KEY', 'UPSTASH_REDIS_REST_URL', 'UPSTASH_REDIS_REST_TOKEN']) delete process.env[k];
process.env.KV_REST_API_URL = URL_;
process.env.KV_REST_API_TOKEN = TOKEN;

const { Store, RedisStore } = await import('../lib/server/store.js');
const tmp = await mkdtemp(path.join(os.tmpdir(), 'scm-store-'));
after(() => rm(tmp, { recursive: true, force: true }));

/** Enough of Upstash's REST API for the store: single commands and /pipeline. */
function fakeUpstash() {
  const hashes = new Map();
  const lists = new Map();
  const calls = [];
  const range = (l, s, e) => {
    const n = l.length;
    let a = Number(s); let b = Number(e);
    if (a < 0) a = Math.max(0, n + a);
    if (b < 0) b = n + b;
    return l.slice(a, b + 1);
  };
  const run = ([cmd, ...a]) => {
    switch (cmd) {
      case 'PING': return 'PONG';
      case 'HGET': return hashes.get(a[0])?.get(a[1]) ?? null;
      case 'HSET': { const h = hashes.get(a[0]) ?? new Map(); hashes.set(a[0], h); const fresh = !h.has(a[1]); h.set(a[1], a[2]); return fresh ? 1 : 0; }
      case 'HDEL': return hashes.get(a[0])?.delete(a[1]) ? 1 : 0;
      case 'HEXISTS': return hashes.get(a[0])?.has(a[1]) ? 1 : 0;
      case 'HGETALL': return [...(hashes.get(a[0]) ?? new Map())].flat();
      case 'RPUSH': { const l = lists.get(a[0]) ?? []; lists.set(a[0], l); l.push(...a.slice(1)); return l.length; }
      case 'LTRIM': lists.set(a[0], range(lists.get(a[0]) ?? [], a[1], a[2])); return 'OK';
      case 'LRANGE': return range(lists.get(a[0]) ?? [], a[1], a[2]);
      case 'DEL': return Number(lists.delete(a[0]) || hashes.delete(a[0]));
      default: throw new Error(`unknown command ${cmd}`);
    }
  };
  const fetch = async (url, init) => {
    calls.push({ url, auth: init.headers.authorization });
    if (init.headers.authorization !== `Bearer ${TOKEN}`) return Response.json({ error: 'Unauthorized' }, { status: 401 });
    const body = JSON.parse(init.body);
    if (url.endsWith('/pipeline')) return Response.json(body.map((c) => ({ result: run(c) })));
    return Response.json({ result: run(body) });
  };
  return { fetch, calls, hashes, lists };
}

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
const slugFor = (s) => s.name.toLowerCase().replace(/\s+/g, '-');

test('the file store keeps working when its folder cannot be written (Vercel), and says so', async () => {
  const file = path.join(tmp, 'not-a-folder');
  await writeFile(file, 'x');
  const warnings = [];
  const store = await new Store(path.join(file, 'data'), {
    log: { warn: (m) => warnings.push(m) },
    fallbackDir: path.join(tmp, 'fallback'),
  }).load();
  assert.equal(warnings.length, 1);
  assert.match(warnings[0], /cannot be written .*Upstash Redis/);
  const saved = await store.publish(SHOP, slugFor);
  assert.equal(saved.slug, 'lakshmi-tailors');
  const onDisk = JSON.parse(await readFile(path.join(tmp, 'fallback', 'store.json'), 'utf8'));
  assert.ok(onDisk.shops['lakshmi-tailors']);
});

test('the Redis store keeps shops, addresses, drafts and events', async () => {
  const up = fakeUpstash();
  const store = await new RedisStore({ url: `${URL_}/`, token: TOKEN }, { fetchImpl: up.fetch }).load();
  assert.ok(up.calls.every((c) => c.url.startsWith(URL_) && !c.url.includes('//pipeline')));

  await store.setDraft(SHOP.phone, { step: 'items', shop: { name: 'Lakshmi Tailors' } });
  assert.equal((await store.draft(SHOP.phone)).step, 'items');

  const first = await store.publish(SHOP, slugFor);
  assert.equal(first.slug, 'lakshmi-tailors');
  assert.equal(await store.draft(SHOP.phone), null, 'publishing clears the draft');
  const other = await store.publish({ ...SHOP, phone: '9811122233' }, slugFor);
  assert.equal(other.slug, 'lakshmi-tailors-2', 'a taken name gets -2');
  const again = await store.publish({ ...SHOP, items: [{ name: 'Fall pico', price: 50 }] }, slugFor);
  assert.equal(again.slug, 'lakshmi-tailors', 'the same phone keeps its address');
  assert.equal(again.publishedAt, first.publishedAt);

  assert.equal((await store.shopByPhone('9811122233')).slug, 'lakshmi-tailors-2');
  assert.deepEqual((await store.listShops()).map((s) => s.slug), ['lakshmi-tailors', 'lakshmi-tailors-2']);

  for (const type of ['visit', 'visit', 'call', 'whatsapp']) await store.addEvent('lakshmi-tailors', type);
  assert.deepEqual(await store.week('lakshmi-tailors'), { visits: 2, calls: 1, whatsapp: 1, directions: 0 });

  const changed = await store.replaceShop('lakshmi-tailors', { ...again, name: 'Lakshmi Tailors and Fabrics' });
  assert.equal((await store.shop('lakshmi-tailors')).name, changed.name);

  await store.removeShop('lakshmi-tailors');
  assert.equal(await store.shop('lakshmi-tailors'), null);
  assert.equal(await store.shopByPhone(SHOP.phone), null);
  assert.deepEqual(await store.week('lakshmi-tailors'), { visits: 0, calls: 0, whatsapp: 0, directions: 0 });
});

test('a wrong Redis token is an error, not an empty store, and the API says why', async () => {
  const up = fakeUpstash();
  const store = new RedisStore({ url: URL_, token: 'wrong' }, { fetchImpl: up.fetch });
  await assert.rejects(store.load(), /Upstash Redis answered 401/);

  const { getStore, StoreUnavailable } = await import('../lib/server/store.js');
  const key = Symbol.for('showcaseme.store');
  globalThis.fetch = up.fetch;
  await assert.rejects(getStore({ kv: { url: URL_, token: 'wrong' } }), (err) => err instanceof StoreUnavailable && /Upstash Redis: .*401/.test(err.message));
  assert.equal(globalThis[key], null, 'a failed start is not kept, so the next request tries again');
});

test('the whole API runs on Redis when its URL and token are set, and never logs the token', async () => {
  const up = fakeUpstash();
  globalThis.fetch = up.fetch;
  const lines = [];
  const keep = { log: console.log, warn: console.warn };
  console.log = (m) => lines.push(String(m));
  console.warn = (m) => lines.push(String(m));
  try {
    const api = await import('../lib/server/api.js');
    const call = async (handler, { method = 'GET', body, params = {} } = {}) => {
      const req = new Request('http://localhost/api', {
        method, headers: body ? { 'content-type': 'application/json' } : {}, body: body ? JSON.stringify(body) : undefined,
      });
      const res = await handler(req, { params: Promise.resolve(params) });
      return { status: res.status, body: res.status === 204 ? null : await res.json() };
    };

    const cfg = await call(api.getConfig);
    assert.equal(cfg.body.storage, 'Upstash Redis');
    assert.ok(!JSON.stringify(cfg.body).includes(TOKEN) && !JSON.stringify(cfg.body).includes(URL_), 'config names the store, never its address or token');

    const before = await call(api.getCaller, { params: { phone: SHOP.phone } });
    assert.equal(before.status, 200, 'a caller lookup answers instead of 502');
    assert.deepEqual(before.body, { shop: null, draft: null });

    const published = await call(api.publishShop, { method: 'POST', body: { shop: SHOP } });
    assert.equal(published.status, 201);
    const slug = published.body.shop.slug;

    const caller = await call(api.getCaller, { params: { phone: SHOP.phone } });
    assert.equal(caller.body.shop.slug, slug);
    assert.equal((await api.shopForPage(slug, { countVisit: true })).name, 'Lakshmi Tailors');
    assert.equal((await call(api.getWeek, { params: { slug } })).body.visits, 1);
    assert.equal((await call(api.listShops)).body.shops.length, 1);
    assert.ok(up.hashes.get('sfb:shops').has(slug), 'the shop is in Redis');
  } finally {
    Object.assign(console, keep);
  }
  assert.ok(lines.some((l) => l.includes('Shops are kept in Upstash Redis')));
  assert.ok(lines.every((l) => !l.includes(TOKEN)), 'the token is never logged');
});
