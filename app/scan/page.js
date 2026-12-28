import Link from 'next/link';
import { pageStaff } from '@/lib/session.js';
import { withShop, one } from '@/lib/db.js';
import SignOut from '@/components/SignOut.js';
import Scanner from './Scanner.js';
export const dynamic = 'force-dynamic';
export const metadata = { title: 'Scan a card' };
export default async function Page() {
  const who = await pageStaff(), shop = await withShop(who.shopId, (db) => one(db, 'select name from shops'));
  return (
    <main className="mx-auto max-w-md px-5 py-5">
      <header className="mb-5 flex items-center justify-between gap-3"><div className="min-w-0"><p className="truncate font-display text-lg font-bold" dir="auto">{shop.name}</p><p className="truncate text-mute" dir="auto">{who.name}</p></div>
        <nav className="flex shrink-0 gap-4">{who.role !== 'cashier' && <Link className="tap underline" href={who.role === 'owner' ? '/dashboard' : '/dashboard/activity'}>{who.role === 'owner' ? 'Dashboard' : 'Activity'}</Link>}<SignOut className="underline" /></nav></header>
      <Scanner owner={who.role === 'owner'} />
    </main>
  );
}
