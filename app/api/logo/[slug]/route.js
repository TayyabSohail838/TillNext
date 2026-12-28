import { ImageResponse } from 'next/og';
import { route, shopBySlug } from '@/lib/api.js';
import { withShop, one } from '@/lib/db.js';
export const GET = route(async (req, { slug }) => {
  const s = await withShop(await shopBySlug(slug), (db) => one(db, 'select logo, card_colour, stamp_colour from shops'));
  const m = s.logo?.match(/^data:(image\/\w+);base64,(.+)$/);
  if (m) return new Response(Buffer.from(m[2], 'base64'), { headers: { 'content-type': m[1], 'x-content-type-options': 'nosniff', 'cache-control': 'public, max-age=300' } });
  return new ImageResponse(<div style={{ width: '100%', height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', background: s.card_colour }}>
    <div style={{ width: 330, height: 330, borderRadius: 330, border: `30px solid ${s.stamp_colour}`, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
      <div style={{ width: 170, height: 170, borderRadius: 170, background: s.stamp_colour }} /></div></div>, { width: 512, height: 512 });
});
