// Where shops, drafts of calls that dropped, and page events are kept.
//
// - Locally and in Docker: one JSON file in DATA_DIR. Writes go one at a time and replace the file
//   atomically, so a crash never leaves half a file.
// - On serverless hosts such as Vercel, whose disk is read-only and whose instances come and go:
//   Upstash Redis over its REST API, when its URL and token are set (see config.js). Every
//   instance then sees the same shops.
//
// Both stores have the same methods; callers always `await` them.

import { mkdir, readFile, rename, rm, writeFile } from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';

const EMPTY = { shops: {}, drafts: {}, events: {} };
const MAX_EVENTS_PER_SHOP = 5000;

/** The store could not start. Its message names the store and the error code, never a secret. */
export class StoreUnavailable extends Error {}

/** Makes the folder and proves a file can be written in it (a read-only folder can still exist). */
async function writableDir(dir) {
  await mkdir(dir, { recursive: true });
  const probe = path.join(dir, `.write-test-${process.pid}`);
  await writeFile(probe, '');
  await rm(probe, { force: true });
}

const summary = ({ slug, name, category, language, updatedAt, phone }) => ({
  slug, name, category, language, updatedAt, phoneEnd: phone.slice(-4),
});
const byNewest = (a, b) => b.updatedAt.localeCompare(a.updatedAt);

/** Visits and taps in the last `days` days, for the Monday call. */
function countWeek(events, days, now) {
  const since = new Date(now.getTime() - days * 86400000).toISOString();
  const counts = { visits: 0, calls: 0, whatsapp: 0, directions: 0 };
  const key = { visit: 'visits', call: 'calls', whatsapp: 'whatsapp', directions: 'directions' };
  for (const e of events) {
    if (e.at >= since && key[e.type]) counts[key[e.type]] += 1;
  }
  return counts;
}

/** The shop's address: the same phone keeps its address; a new name that is taken gets "-2". */
async function freeSlug(base, taken) {
  let slug = base;
  for (let n = 2; await taken(slug); n += 1) slug = `${base}-${n}`;
  return slug;
}

export class Store {
  constructor(dir, { log, fallbackDir = path.join(os.tmpdir(), 'showcaseme-data') } = {}) {
    this.dir = dir;
    this.file = path.join(dir, 'store.json');
    this.fallbackDir = fallbackDir;
    this.log = log;
    this.data = structuredClone(EMPTY);
    this.queue = Promise.resolve();
  }

  get kind() {
    return `the file ${this.file}`;
  }

  async load() {
    try {
      await writableDir(this.dir);
    } catch (err) {
      // A read-only disk (Vercel and other serverless hosts): keep working from the temp folder,
      // and say plainly that shops kept there do not last.
      this.log?.warn(`${this.dir} cannot be written (${err.code ?? err.message}); keeping shops in ${this.fallbackDir}, which is lost when this server stops. On Vercel, connect Upstash Redis: see "Deploy on Vercel" in the README.`);
      this.dir = this.fallbackDir;
      this.file = path.join(this.dir, 'store.json');
      await writableDir(this.dir);
    }
    try {
      const raw = JSON.parse(await readFile(this.file, 'utf8'));
      this.data = { ...structuredClone(EMPTY), ...raw };
    } catch (err) {
      if (err.code !== 'ENOENT') throw err;
    }
    return this;
  }

  save() {
    this.queue = this.queue.then(async () => {
      const tmp = `${this.file}.${process.pid}.tmp`;
      await writeFile(tmp, JSON.stringify(this.data));
      await rename(tmp, this.file);
    });
    return this.queue;
  }

  async shop(slug) {
    return this.data.shops[slug] ?? null;
  }

  async shopByPhone(phone) {
    return Object.values(this.data.shops).find((s) => s.phone === phone) ?? null;
  }

  async listShops() {
    return Object.values(this.data.shops).sort(byNewest).map(summary);
  }

  async publish(shop, slugFor) {
    const existing = await this.shopByPhone(shop.phone);
    const slug = existing?.slug ?? await freeSlug(slugFor(shop), async (s) => Boolean(this.data.shops[s]));
    const now = new Date().toISOString();
    const saved = { ...shop, slug, publishedAt: existing?.publishedAt ?? now, updatedAt: now };
    this.data.shops[slug] = saved;
    delete this.data.drafts[shop.phone];
    await this.save();
    return saved;
  }

  async replaceShop(slug, shop) {
    const saved = { ...shop, slug, updatedAt: new Date().toISOString() };
    this.data.shops[slug] = saved;
    await this.save();
    return saved;
  }

  async removeShop(slug) {
    delete this.data.shops[slug];
    delete this.data.events[slug];
    await this.save();
  }

  async draft(phone) {
    return this.data.drafts[phone] ?? null;
  }

  async setDraft(phone, draft) {
    this.data.drafts[phone] = { ...draft, savedAt: new Date().toISOString() };
    await this.save();
  }

  async deleteDraft(phone) {
    delete this.data.drafts[phone];
    await this.save();
  }

  async addEvent(slug, type) {
    const list = this.data.events[slug] ?? [];
    list.push({ type, at: new Date().toISOString() });
    this.data.events[slug] = list.slice(-MAX_EVENTS_PER_SHOP);
    await this.save();
  }

  async week(slug, days = 7, now = new Date()) {
    return countWeek(this.data.events[slug] ?? [], days, now);
  }
}

/**
 * Upstash Redis through its REST API (no client library): shops and drafts in hashes, a phone
 * index, and one capped list of events per shop. The token is sent only to Upstash, never logged.
 */
export class RedisStore {
  constructor({ url, token, prefix = 'sfb' }, { fetchImpl } = {}) {
    this.url = url.replace(/\/+$/, '');
    this.token = token;
    this.fetch = fetchImpl ?? ((...args) => globalThis.fetch(...args));
    this.k = {
      shops: `${prefix}:shops`,
      phones: `${prefix}:phones`,
      drafts: `${prefix}:drafts`,
      events: (slug) => `${prefix}:events:${slug}`,
    };
  }

  get kind() {
    return 'Upstash Redis';
  }

  async request(pathname, body) {
    const res = await this.fetch(`${this.url}${pathname}`, {
      method: 'POST',
      headers: { authorization: `Bearer ${this.token}`, 'content-type': 'application/json' },
      body: JSON.stringify(body),
      signal: AbortSignal.timeout(8000),
    });
    const data = await res.json().catch(() => null);
    if (!res.ok) throw new Error(`Upstash Redis answered ${res.status}${data?.error ? `: ${data.error}` : ''}`);
    return data;
  }

  async cmd(...args) {
    const data = await this.request('', args.map(String));
    if (data?.error) throw new Error(`Upstash Redis: ${data.error}`);
    return data?.result ?? null;
  }

  async pipe(commands) {
    const data = await this.request('/pipeline', commands.map((c) => c.map(String)));
    const failed = Array.isArray(data) ? data.find((r) => r?.error) : { error: 'unexpected answer' };
    if (failed) throw new Error(`Upstash Redis: ${failed.error}`);
    return data.map((r) => r.result);
  }

  async load() {
    await this.cmd('PING');
    return this;
  }

  async shop(slug) {
    const raw = await this.cmd('HGET', this.k.shops, slug);
    return raw ? JSON.parse(raw) : null;
  }

  async shopByPhone(phone) {
    const slug = await this.cmd('HGET', this.k.phones, phone);
    return slug ? this.shop(slug) : null;
  }

  async listShops() {
    const flat = (await this.cmd('HGETALL', this.k.shops)) ?? [];
    const shops = [];
    for (let i = 1; i < flat.length; i += 2) shops.push(JSON.parse(flat[i]));
    return shops.sort(byNewest).map(summary);
  }

  async publish(shop, slugFor) {
    const existing = await this.shopByPhone(shop.phone);
    const slug = existing?.slug ?? await freeSlug(slugFor(shop), async (s) => Number(await this.cmd('HEXISTS', this.k.shops, s)) === 1);
    const now = new Date().toISOString();
    const saved = { ...shop, slug, publishedAt: existing?.publishedAt ?? now, updatedAt: now };
    await this.pipe([
      ['HSET', this.k.shops, slug, JSON.stringify(saved)],
      ['HSET', this.k.phones, shop.phone, slug],
      ['HDEL', this.k.drafts, shop.phone],
    ]);
    return saved;
  }

  async replaceShop(slug, shop) {
    const saved = { ...shop, slug, updatedAt: new Date().toISOString() };
    await this.pipe([
      ['HSET', this.k.shops, slug, JSON.stringify(saved)],
      ['HSET', this.k.phones, saved.phone, slug],
    ]);
    return saved;
  }

  async removeShop(slug) {
    const shop = await this.shop(slug);
    const commands = [['HDEL', this.k.shops, slug], ['DEL', this.k.events(slug)]];
    if (shop?.phone) commands.push(['HDEL', this.k.phones, shop.phone]);
    await this.pipe(commands);
  }

  async draft(phone) {
    const raw = await this.cmd('HGET', this.k.drafts, phone);
    return raw ? JSON.parse(raw) : null;
  }

  async setDraft(phone, draft) {
    await this.cmd('HSET', this.k.drafts, phone, JSON.stringify({ ...draft, savedAt: new Date().toISOString() }));
  }

  async deleteDraft(phone) {
    await this.cmd('HDEL', this.k.drafts, phone);
  }

  async addEvent(slug, type) {
    await this.pipe([
      ['RPUSH', this.k.events(slug), JSON.stringify({ type, at: new Date().toISOString() })],
      ['LTRIM', this.k.events(slug), -MAX_EVENTS_PER_SHOP, -1],
    ]);
  }

  async week(slug, days = 7, now = new Date()) {
    const list = (await this.cmd('LRANGE', this.k.events(slug), 0, -1)) ?? [];
    return countWeek(list.map((x) => JSON.parse(x)), days, now);
  }
}

/**
 * The one store for this server process, made on first use: Upstash Redis when `kv` is set, else
 * the JSON file in `dataDir`. A store that fails to start is not kept, so the next request tries again.
 */
export function getStore({ dataDir, kv = null }, log) {
  const key = Symbol.for('showcaseme.store');
  if (!globalThis[key]) {
    const store = kv ? new RedisStore(kv) : new Store(dataDir, { log });
    globalThis[key] = store.load().then(
      (s) => {
        log?.info(`Shops are kept in ${s.kind}`);
        return s;
      },
      (err) => {
        globalThis[key] = null;
        log?.warn(`Storage (${store.kind}) could not start: ${err.code ?? err.message}`);
        throw new StoreUnavailable(`${store.kind}: ${err.code ?? err.message}`);
      },
    );
  }
  return globalThis[key];
}
