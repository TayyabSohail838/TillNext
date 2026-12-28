import { route } from '@/lib/api.js';
import { withShop } from '@/lib/db.js';
import { requireStaff } from '@/lib/session.js';
import { members } from '@/lib/customers.js';
import { isoDay } from '@/lib/when.js';
// A leading apostrophe stops a spreadsheet running a name like "=cmd()" as a formula.
const cell = (v) => { const s = String(v ?? ''); return `"${(/^[=+\-@\t]/.test(s) ? "'" + s : s).replaceAll('"', '""')}"`; };
// A number like +92300… would be turned into a sum or 9.2E+11. The space keeps it as text that people can still dial.
const phone = (p) => (/^\+92\d{10}$/.test(p) ? `0${p.slice(3, 6)} ${p.slice(6)}` : `00 ${p.slice(1)}`);
export const GET = route(async () => {
  const rows = await withShop((await requireStaff('owner')).shopId, members);
  const csv = [['Name', 'Phone', 'Stamps', 'Visits', 'Joined', 'Last visit'], ...rows.map((m) => [m.name, phone(m.phone), m.count, m.visits, isoDay(m.joined), isoDay(m.last_visit)])].map((r) => r.map(cell).join(',')).join('\r\n');
  return new Response('\ufeff' + csv, { headers: { 'content-type': 'text/csv; charset=utf-8', 'content-disposition': 'attachment; filename="customers.csv"', 'cache-control': 'no-store' } });
});
