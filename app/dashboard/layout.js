import { pageStaff } from '@/lib/session.js';
import { withShop, one } from '@/lib/db.js';
import SignOut from '@/components/SignOut.js';
import Nav from './Nav.js';
export const dynamic = 'force-dynamic';
export default async function Layout({ children }) {
  const who = await pageStaff('owner', 'manager'), shop = await withShop(who.shopId, (db) => one(db, 'select name from shops'));
  return (
    <div className="md:grid md:min-h-screen md:grid-cols-[14rem_1fr]">
      <aside className="no-print bg-till px-4 py-4 text-white md:py-6"><div className="flex items-center justify-between gap-3 md:block"><p className="truncate font-display text-lg font-bold" dir="auto">{shop.name}</p><SignOut className="text-white/80 underline md:mt-1" /></div><Nav role={who.role} /></aside>
      <main className="min-w-0 px-4 py-6 md:px-9 md:py-9"><div className="mx-auto max-w-4xl">{children}</div></main>
    </div>
  );
}
