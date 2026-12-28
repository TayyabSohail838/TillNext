import { notFound } from 'next/navigation';
import QRCode from 'qrcode';
import { cardByLink } from '@/lib/api.js';
import { withShop, one } from '@/lib/db.js';
import { saveUrl } from '@/lib/wallet.js';
import Live from './Live.js';
export const dynamic = 'force-dynamic';
export async function generateMetadata({ params }) {
  const { token } = await params;
  return { title: 'Your card', robots: { index: false }, manifest: `/c/${token}/manifest.webmanifest` };
}
export default async function Page({ params, searchParams }) {
  const { token } = await params, { lang } = await searchParams;
  const ref = await cardByLink(token).catch((e) => { if (e.code === 'card_not_found') notFound(); throw e; });
  const c = await withShop(ref.shopId, async (db) => ({ ...await one(db, `select c.name, least(c.stamp_count, p.stamps_needed) as count, c.public_token, p.stamps_needed as needed, p.reward, s.language,
      json_build_object('name', s.name, 'slug', s.slug, 'logo', s.logo, 'card_colour', s.card_colour, 'stamp_colour', s.stamp_colour) as shop,
      exists (select 1 from consents k where k.card_id = c.id and k.channel = 'reminders' and k.withdrawn_at is null) as reminders
    from cards c join programs p on p.id = c.program_id join shops s on s.id = c.shop_id where c.id = $1`, [ref.cardId]), wallet: await saveUrl(db, ref.cardId) }));
  const { public_token, ...card } = c;
  const qr = await QRCode.toString(`TN1:${public_token}`, { type: 'svg', margin: 0, errorCorrectionLevel: 'M' });
  return <Live token={token} card={card} qr={qr} vapid={process.env.VAPID_PUBLIC_KEY} startLang={['en', 'ur'].includes(lang) ? lang : c.language} />;
}
