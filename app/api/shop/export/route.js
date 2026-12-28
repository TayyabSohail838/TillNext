import { route } from '@/lib/api.js';
import { withShop } from '@/lib/db.js';
import { requireStaff } from '@/lib/session.js';
import { members } from '@/lib/customers.js';
// A leading apostrophe stops a spreadsheet running a name like "=cmd()" as a formula.
const cell = (v) => { const s = v instanceof Date ? v.toISOString().slice(0, 10) : String(v ?? ''); return `"${(/^[=+\-@\t]/.test(s) ? "'" + s : s).replaceAll('"', '""')}"`; };
export const GET = route(async () => {
  const rows = await withShop((await requireStaff('owner')).shopId, members);
  const csv = [['Name', 'Phone', 'Stamps', 'Visits', 'Joined', 'Last visit'], ...rows.map((m) => [m.name, m.phone, m.count, m.visits, m.joined, m.last_visit])].map((r) => r.map(cell).join(',')).join('\r\n');
  return new Response('\ufeff' + csv, { headers: { 'content-type': 'text/csv; charset=utf-8', 'content-disposition': 'attachment; filename="customers.csv"', 'cache-control': 'no-store' } });
});
