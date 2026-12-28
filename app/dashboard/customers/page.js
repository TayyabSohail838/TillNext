import { pageStaff } from '@/lib/session.js';
import { withShop } from '@/lib/db.js';
import { members, AWAY_DAYS } from '@/lib/customers.js';
import { day, daysAgo } from '@/lib/when.js';
import { Top } from '@/components/dash/Top.js';
import CustomerList from './CustomerList.js';
import s from '@/components/dash/dash.module.css';
export const metadata = { title: 'Customers' };
export default async function Page({ searchParams }) {
  const who = await pageStaff('owner'), { show } = await searchParams, rows = await withShop(who.shopId, members);
  return <><Top title={`${rows.length} ${rows.length === 1 ? 'customer' : 'customers'}`} of="people" shape="bean" colour="sky" lead={rows.length ? null : 'Each customer who scans your counter code shows up here.'}>{rows.length > 0 && <a className={`${s.button} ${s.quiet}`} href="/api/shop/export">Download as spreadsheet</a>}</Top>
    {rows.length > 0 && <CustomerList start={show} rows={rows.map((m) => ({ id: m.id, name: m.name, phone: m.phone, count: m.count, needed: m.needed, visits: m.visits, last: day(m.last_visit), joined: day(m.joined), away: m.last_visit !== null && daysAgo(m.last_visit) >= AWAY_DAYS }))} />}</>;
}
