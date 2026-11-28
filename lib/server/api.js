// Every API route's handler, in one place. The files under app/api only point here, so the
// handlers can be tested directly with plain Request objects (test/api.test.mjs).

import { config, features } from './config.js';
import { getStore } from './store.js';
import * as check from './validate.js';
import { understand } from './ai.js';
import { transcribe, speak } from './speech.js';
import { route, json, empty, readJson, readBody, HttpError, log } from './http.js';
import { applyChange, slugify } from '../call/shop.js';
import { LANGUAGES } from '../nlu/lexicon.js';

const MAX_AUDIO = 2 * 1024 * 1024;
const store = () => getStore(config, log);

async function shopOr404(slug) {
  const shop = await (await store()).shop(slug);
  if (!shop) throw new HttpError(404, 'no such shop');
  return shop;
}

export const getConfig = route(async () => json({
  ...features(),
  languages: Object.fromEntries(Object.entries(LANGUAGES).map(([k, v]) => [k, v.name])),
}));

export const postUnderstand = route(async (req) => {
  const input = check.understandRequest(await readJson(req));
  return json(await understand(input, log));
});

export const getCaller = route(async (req, { phone }) => {
  const p = check.phone(phone);
  const s = await store();
  return json({ shop: await s.shopByPhone(p), draft: await s.draft(p) });
});

export const putDraft = route(async (req, { phone }) => {
  const p = check.phone(phone);
  const { draft = {} } = await readJson(req);
  const shop = draft.shop ?? {};
  await (await store()).setDraft(p, {
    mode: 'setup',
    lang: Object.hasOwn(LANGUAGES, draft.lang) ? draft.lang : 'hi',
    step: typeof draft.step === 'string' ? draft.step.slice(0, 20) : 'language',
    shop: {
      phone: p,
      language: Object.hasOwn(LANGUAGES, shop.language) ? shop.language : 'hi',
      name: typeof shop.name === 'string' ? shop.name.slice(0, 60) : null,
      category: check.CATEGORIES.includes(shop.category) ? shop.category : null,
      items: check.items((shop.items ?? []).slice(0, 10)),
      hours: shop.hours ? check.hours(shop.hours) : null,
      holidays: [],
      location: shop.location?.address ? { address: String(shop.location.address).slice(0, 200), area: null, landmark: null } : null,
      whatsapp: null,
      missing: (shop.missing ?? []).filter((m) => check.FIELDS.includes(m)),
    },
  });
  return empty();
});

export const deleteDraft = route(async (req, { phone }) => {
  await (await store()).deleteDraft(check.phone(phone));
  return empty();
});

export const listShops = route(async () => json({ shops: await (await store()).listShops() }));

export const publishShop = route(async (req) => {
  const shop = check.shop((await readJson(req)).shop);
  const saved = await (await store()).publish(shop, (s) => slugify(s.name, s.phone));
  log.info(`published ${saved.slug}`);
  return json({ shop: saved, path: `/b/${saved.slug}` }, 201);
});

export const getShop = route(async (req, { slug }) => json({ shop: await shopOr404(slug) }));

export const deleteShop = route(async (req, { slug }) => {
  const shop = await shopOr404(slug);
  const { phone } = await readJson(req);
  if (check.phone(phone) !== shop.phone) throw new HttpError(403, "only the shop's own number can remove it");
  await (await store()).removeShop(slug);
  log.info(`removed ${slug}`);
  return empty();
});

export const changeShop = route(async (req, { slug }) => {
  const shop = await shopOr404(slug);
  const body = await readJson(req);
  if (check.phone(body.phone) !== shop.phone) throw new HttpError(403, "only the shop's own number can change it");
  const change = check.change(body.change);
  const saved = await (await store()).replaceShop(slug, check.shop(applyChange(shop, change)));
  log.info(`changed ${slug}: ${change.type}`);
  return json({ shop: saved });
});

export const addEvent = route(async (req, { slug }) => {
  await shopOr404(slug);
  const { type } = await readJson(req);
  if (!['call', 'whatsapp', 'directions'].includes(type)) throw new HttpError(400, 'unknown event');
  await (await store()).addEvent(slug, type);
  return empty();
});

export const getWeek = route(async (req, { slug }) => {
  await shopOr404(slug);
  return json(await (await store()).week(slug));
});

export const postStt = route(async (req) => {
  const audio = await readBody(req, MAX_AUDIO);
  return json(await transcribe(audio, req.headers.get('content-type')));
});

export const postTts = route(async (req) => {
  const { text, lang } = await readJson(req);
  if (typeof text !== 'string' || !text.trim()) throw new HttpError(400, 'text expected');
  const audio = await speak(text, Object.hasOwn(LANGUAGES, lang) ? lang : 'hi');
  return new Response(audio, { headers: { 'content-type': 'audio/wav', 'cache-control': 'no-store' } });
});

/** For the shop page: the shop, and a visit counted unless it is the owner's preview. */
export async function shopForPage(slug, { countVisit }) {
  const s = await store();
  const shop = await s.shop(slug);
  if (shop && countVisit) await s.addEvent(slug, 'visit');
  return shop;
}
