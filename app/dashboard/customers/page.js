import { pageStaff } from '@/lib/session.js';
import { withShop } from '@/lib/db.js';
import { members } from '@/lib/customers.js';
import { day } from '@/lib/when.js';
import CustomerList from './CustomerList.js';
export const metadata = { title: 'Customers' };
export default async function Page() {
  const who = await pageStaff('owner'), rows = await withShop(who.shopId, members);
  return <div><div className="flex flex-wrap items-center justify-between gap-3"><h1>{rows.length} {rows.length === 1 ? 'customer' : 'customers'}</h1>{rows.length > 0 && <a className="btn btn-quiet" href="/api/shop/export">Download as spreadsheet</a>}</div>
    {rows.length > 0 && <CustomerList rows={rows.map((m) => ({ id: m.id, name: m.name, phone: m.phone, count: m.count, needed: m.needed, visits: m.visits, last: day(m.last_visit) }))} />}</div>;
}
