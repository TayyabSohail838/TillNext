import { notFound } from 'next/navigation';
import { shopBySlug } from '@/lib/api.js';
import { withShop, one } from '@/lib/db.js';
import Join from './Join.js';
export const dynamic = 'force-dynamic';
export const metadata = { title: 'Get your card' };
export default async function Page({ params }) {
  const { slug } = await params;
  const id = await shopBySlug(slug).catch((e) => { if (e.code === 'shop_not_found') notFound(); throw e; });
  const shop = await withShop(id, (db) => one(db, 'select s.name, s.slug, s.logo, s.card_colour, s.stamp_colour, s.language, p.stamps_needed as needed, p.reward from shops s join programs p on p.shop_id = s.id'));
  return <Join shop={shop} />;
}
