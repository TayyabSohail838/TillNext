import { AppError, pool, one } from './db.js';

const PG = {
  '22P02': ['not_found', 'That was not found.', 404],
  '23505': ['exists', 'That already exists.', 409],
  '23514': ['invalid', 'One of the values is not allowed.', 400],
  '23502': ['invalid', 'Something is missing. Reload the page and try again.', 400],
  '22001': ['invalid', 'One of the values is too long.', 400],
};

export const route = (fn) => async (req, ctx) => {
  try {
    const out = await fn(req, (await ctx?.params) ?? {});
    return out instanceof Response ? out : Response.json(out ?? { ok: true });
  } catch (e) {
    if (e instanceof AppError) return Response.json({ error: e.code, message: e.message, ...e.extra }, { status: e.status });
    if (PG[e?.code]) return Response.json({ error: PG[e.code][0], message: PG[e.code][1] }, { status: PG[e.code][2] });
    console.error(req.method, new URL(req.url).pathname.replace(/cards\/[^/]+/, 'cards/…'), e);
    return Response.json({ error: 'server', message: 'Something went wrong here. Nothing was saved. Try again.' }, { status: 500 });
  }
};

// Requiring JSON also stops other websites posting forms with a staff cookie.
export async function body(req, max = 400000) {
  if (!req.headers.get('content-type')?.startsWith('application/json')) throw new AppError('bad_request', 'Send JSON.', 415);
  const text = await req.text();
  if (text.length > max) throw new AppError('too_large', 'That is too large.', 413);
  try { const b = JSON.parse(text); if (b && typeof b === 'object') return b; } catch { /* below */ }
  throw new AppError('bad_request', 'Send valid JSON.');
}

export async function cardByLink(token) {
  const c = await one(pool(), 'select * from card_by_link($1)', [token]);
  if (!c) throw new AppError('card_not_found', 'This card link no longer works.', 404);
  return { shopId: c.shop_id, cardId: c.card_id };
}
export async function shopBySlug(slug) {
  const { id } = await one(pool(), 'select shop_by_slug($1) as id', [slug]);
  if (!id) throw new AppError('shop_not_found', 'This shop was not found.', 404);
  return id;
}

// In memory: right for one server. Move to the database if there are ever two.
const hits = (globalThis.__tillnextHits ??= new Map());
export function limit(req, name, max, minutes) {
  const ip = req.headers.get('x-forwarded-for')?.split(',').pop().trim() || 'local';
  const key = `${name}:${ip}`, now = Date.now(), from = now - minutes * 60000;
  if (hits.size > 10000) for (const [k, v] of hits) if (v.at(-1) < now - 3600000) hits.delete(k);
  const recent = (hits.get(key) ?? []).filter((t) => t > from);
  if (recent.length >= max) throw new AppError('slow_down', 'Too many tries. Wait a few minutes and try again.', 429);
  recent.push(now);
  hits.set(key, recent);
}
