// Small helpers every API route shares: JSON in and out, size limits and one place that turns
// errors into answers. Unexpected errors are logged by message only, never with request data.

import { Invalid } from './validate.js';
import { KeyNotSet } from './speech.js';
import { StoreUnavailable } from './store.js';

export class HttpError extends Error {
  constructor(status, message) {
    super(message);
    this.status = status;
  }
}

export const log = {
  info: (msg) => console.log(JSON.stringify({ level: 'info', msg })),
  warn: (msg) => console.warn(JSON.stringify({ level: 'warn', msg })),
};

export const json = (body, status = 200) => Response.json(body, { status, headers: { 'cache-control': 'no-store' } });
export const empty = () => new Response(null, { status: 204 });

export async function readBody(req, limit) {
  const declared = Number(req.headers.get('content-length') ?? 0);
  if (declared > limit) throw new HttpError(413, 'request too large');
  const buf = Buffer.from(await req.arrayBuffer());
  if (buf.length > limit) throw new HttpError(413, 'request too large');
  return buf;
}

export async function readJson(req, limit = 64 * 1024) {
  const raw = await readBody(req, limit);
  try {
    return raw.length ? JSON.parse(raw.toString('utf8')) : {};
  } catch {
    throw new HttpError(400, 'invalid JSON');
  }
}

/** Wraps a route handler so every error becomes a plain JSON answer. */
export function route(handler) {
  return async (req, ctx = {}) => {
    try {
      const params = ctx.params ? await ctx.params : {};
      return await handler(req, params);
    } catch (err) {
      if (err instanceof Invalid) return json({ error: err.message }, 400);
      if (err instanceof KeyNotSet) return json({ error: 'key not set', detail: err.message }, 503);
      if (err instanceof StoreUnavailable) return json({ error: 'storage unavailable', detail: err.message }, 503);
      if (err instanceof HttpError) return json({ error: err.message }, err.status);
      log.warn(`${req.method} ${new URL(req.url).pathname} failed: ${err.message}`);
      return json({ error: 'something went wrong, please try again' }, 502);
    }
  };
}
