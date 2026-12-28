import { redirect } from 'next/navigation';
import { requireAdmin } from '@/lib/session.js';
import { pool, many } from '@/lib/db.js';
import { day } from '@/lib/when.js';
import SignOut from '@/components/SignOut.js';
import { Billing, NewShop, OwnerPassword } from './Admin.js';
export const dynamic = 'force-dynamic';
export const metadata = { title: 'Shops' };
export default async function Page() {
  const admin = await requireAdmin().catch(() => redirect('/login')), shops = await many(pool(), 'select * from admin_shops($1)', [admin.id]);
  const paying = shops.filter((s) => s.billing_status === 'paying').length;
  return <main className="mx-auto max-w-6xl px-5 py-8"><header className="flex items-start justify-between"><div><h1>{paying} paying of {shops.length} {shops.length === 1 ? 'shop' : 'shops'}</h1><p className="mt-2 text-mute">About 6 paying shops cover the running costs.</p></div><SignOut className="underline" /></header>
    {shops.length > 0 && <div className="panel mt-6 overflow-x-auto !p-0"><table className="tbl"><thead><tr><th>Shop</th><th>Customers</th><th>Visits, 30 days</th><th>Last visit</th><th>Trial ends</th><th>Payment</th><th>Owner login</th></tr></thead><tbody>{shops.map((s) => <tr key={s.id}><td><strong dir="auto">{s.name}</strong><br /><a className="underline" href={`/j/${s.slug}`}>/j/{s.slug}</a></td><td className="tabular-nums">{s.members}</td><td className="tabular-nums">{s.visits_30d}</td><td className="whitespace-nowrap">{day(s.last_visit)}</td><td className="whitespace-nowrap">{day(s.trial_ends_on)}</td><td><Billing id={s.id} status={s.billing_status} /></td><td>{s.owner_username}<br />{s.contact_phone && <><a className="underline whitespace-nowrap" href={`https://wa.me/${s.contact_phone.slice(1)}`} target="_blank" rel="noreferrer">{s.contact_phone}</a><br /></>}<OwnerPassword id={s.id} /></td></tr>)}</tbody></table></div>}
    <NewShop /></main>;
}
