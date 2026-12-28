import { pageStaff } from '@/lib/session.js';
import { withShop, one } from '@/lib/db.js';
import Frame from '@/components/dash/Frame.js';
import Scanner from './Scanner.js';
export const dynamic = 'force-dynamic';
export const metadata = { title: 'Scan a card' };
export const viewport = { themeColor: '#161111' };
export default async function Page() {
  const who = await pageStaff(), shop = await withShop(who.shopId, (db) => one(db, 'select name from shops'));
  return <Frame who={who} shop={shop.name}><Scanner owner={who.role === 'owner'} /></Frame>;
}
