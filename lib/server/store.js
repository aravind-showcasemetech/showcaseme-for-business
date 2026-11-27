// A small JSON file store: shops, drafts of calls that dropped, and page events.
// Writes go one at a time and replace the file atomically, so a crash never leaves half a file.

import { mkdir, readFile, rename, writeFile } from 'node:fs/promises';
import path from 'node:path';

const EMPTY = { shops: {}, drafts: {}, events: {} };
const MAX_EVENTS_PER_SHOP = 5000;

export class Store {
  constructor(dir) {
    this.file = path.join(dir, 'store.json');
    this.dir = dir;
    this.data = structuredClone(EMPTY);
    this.queue = Promise.resolve();
  }

  async load() {
    await mkdir(this.dir, { recursive: true });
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

  shop(slug) {
    return this.data.shops[slug] ?? null;
  }

  shopByPhone(phone) {
    return Object.values(this.data.shops).find((s) => s.phone === phone) ?? null;
  }

  listShops() {
    return Object.values(this.data.shops)
      .sort((a, b) => b.updatedAt.localeCompare(a.updatedAt))
      .map(({ slug, name, category, language, updatedAt, phone }) => ({
        slug, name, category, language, updatedAt, phoneEnd: phone.slice(-4),
      }));
  }

  /** Publishes a shop. The same phone keeps its address; a new name that is taken gets "-2". */
  async publish(shop, slugFor) {
    const existing = this.shopByPhone(shop.phone);
    let slug = existing?.slug;
    if (!slug) {
      const base = slugFor(shop);
      slug = base;
      for (let n = 2; this.data.shops[slug]; n += 1) slug = `${base}-${n}`;
    }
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

  draft(phone) {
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

  /** Visits and taps in the last `days` days, for the Monday call. */
  week(slug, days = 7, now = new Date()) {
    const since = new Date(now.getTime() - days * 86400000).toISOString();
    const counts = { visits: 0, calls: 0, whatsapp: 0, directions: 0 };
    const key = { visit: 'visits', call: 'calls', whatsapp: 'whatsapp', directions: 'directions' };
    for (const e of this.data.events[slug] ?? []) {
      if (e.at >= since && key[e.type]) counts[key[e.type]] += 1;
    }
    return counts;
  }
}

/** The one store for this server process, loaded on first use. */
export function getStore(dir) {
  const key = Symbol.for('showcaseme.store');
  globalThis[key] ??= new Store(dir).load();
  return globalThis[key];
}
