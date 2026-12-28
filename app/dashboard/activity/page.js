import { pageStaff } from '@/lib/session.js';
import { withShop } from '@/lib/db.js';
import { activity } from '@/lib/customers.js';
import { dayTime } from '@/lib/when.js';
import Act from '@/components/Act.js';
export const metadata = { title: 'Activity' };
export default async function Page() {
  const who = await pageStaff('owner', 'manager'), rows = await withShop(who.shopId, activity);
  const what = (e) => (e.type === 'undo' ? (e.undid === 'redeem' ? 'Reward undone' : 'Stamp removed') : e.type === 'redeem' ? 'Reward given' : 'Stamp added');
  return <div><h1>Activity</h1><p className="mt-2 text-mute">Every stamp and who added it. Entries are never edited: an undo is its own line. Showing the latest {rows.length}.</p>
    <div className="panel mt-5 overflow-x-auto !p-0"><table className="tbl"><thead><tr><th>When</th><th>What</th><th>Customer</th><th>Staff</th><th><span className="sr-only">Actions</span></th></tr></thead>
      <tbody>{rows.map((e) => <tr key={e.id}><td className="whitespace-nowrap">{dayTime(e.created_at)}</td><td className={`whitespace-nowrap ${e.undone ? 'text-mute line-through' : ''}`}>{what(e)}</td><td dir="auto">{e.customer}</td><td dir="auto">{e.staff}</td><td>{e.type !== 'undo' && !e.undone && <Act className="tap underline" withId url={`/api/events/${e.id}/undo`} ask={`Undo “${what(e)}” for ${e.customer}?`}>Undo</Act>}</td></tr>)}</tbody></table></div></div>;
}
