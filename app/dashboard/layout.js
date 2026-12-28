import { pageStaff } from '@/lib/session.js';
import { withShop, one } from '@/lib/db.js';
import Frame from '@/components/dash/Frame.js';
export const dynamic = 'force-dynamic';
export const viewport = { themeColor: '#161111' };
export default async function Layout({ children }) {
  const who = await pageStaff('owner', 'manager'), shop = await withShop(who.shopId, (db) => one(db, 'select name from shops'));
  return <Frame who={who} shop={shop.name}>{children}</Frame>;
}
