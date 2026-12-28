import Link from 'next/link';
import { pageStaff } from '@/lib/session.js';
import { withShop } from '@/lib/db.js';
import { stats, approvals, away, AWAY_DAYS } from '@/lib/customers.js';
import { dayTime } from '@/lib/when.js';
import Act from '@/components/Act.js';
import WeeklyVisits from './WeeklyVisits.js';
export const metadata = { title: 'Overview' };
export default async function Page() {
  const who = await pageStaff('owner');
  const { s, waiting, gone } = await withShop(who.shopId, async (db) => ({ s: await stats(db), waiting: await approvals(db), gone: (await away(db)).length }));
  if (!s.members) return <div><h1>No customers yet</h1><p className="mt-2 text-mute">Print your counter code and put it where people pay. Each customer who scans it shows up here.</p><Link href="/dashboard/stand" className="btn mt-5">Get the counter code</Link></div>;
  return (
    <div className="grid gap-6">
      <div><h1 className="text-[clamp(1.9rem,4vw,2.75rem)] text-till">{s.returning} of your {s.members} customers have come back.</h1>
        <p className="mt-3 text-lg text-mute">{gone ? <>{gone} {gone === 1 ? 'has' : 'have'} been away for {AWAY_DAYS} days or more. <Link className="font-semibold text-till underline" href="/dashboard/away">Bring them back</Link></> : `Nobody has been away for ${AWAY_DAYS} days.`}</p></div>
      {waiting.length > 0 && <section className="panel border-genda bg-genda/15"><h2>Repeat stamps waiting for you</h2><ul className="mt-3 grid gap-3">{waiting.map((a) => <li key={a.id} className="flex flex-wrap items-center justify-between gap-3"><span><strong dir="auto">{a.customer}</strong>, asked by <span dir="auto">{a.staff}</span>, {dayTime(a.created_at)}</span>
        <span className="flex gap-2"><Act className="btn" url={`/api/approvals/${a.id}`} data={{ approve: true }}>Approve</Act><Act url={`/api/approvals/${a.id}`} data={{ approve: false }}>Decline</Act></span></li>)}</ul></section>}
      <dl className="grid grid-cols-2 gap-px overflow-hidden rounded-xl border border-line bg-line sm:grid-cols-4">{[['Visits this month', s.visits_month], ['New customers this month', s.new_members], ['Rewards given', s.rewards], ['Came back after a reminder', s.reminded ? `${s.won_back} of ${s.reminded}` : 0, !s.reminded && gone > 0]].map(([l, v, first]) => <div key={l} className="flex flex-col-reverse justify-end bg-white p-4"><dt className="text-sm text-mute">{l}{first && <Link href="/dashboard/away" className="tap font-semibold text-till underline">Send your first reminder</Link>}</dt><dd className="font-display text-3xl font-bold">{v}</dd></div>)}</dl>
      <WeeklyVisits weeks={s.weeks} />
    </div>
  );
}
