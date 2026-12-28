import { route, cardByLink } from '@/lib/api.js';
import { withShop, one } from '@/lib/db.js';
export const GET = route(async (req, { token }) => {
  const s = await withShop((await cardByLink(token)).shopId, (db) => one(db, 'select name, slug, card_colour from shops'));
  return Response.json({ name: s.name, short_name: s.name, start_url: `/c/${token}`, scope: `/c/${token}`, display: 'standalone', background_color: '#f1f5f3', theme_color: s.card_colour,
    icons: [{ src: `/api/logo/${s.slug}`, sizes: '512x512' }] }, { headers: { 'content-type': 'application/manifest+json' } });
});
