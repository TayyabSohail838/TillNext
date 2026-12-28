import Link from 'next/link';
import { pageStaff } from '@/lib/session.js';
import { withShop } from '@/lib/db.js';
import { stats, approvals, away, nearReward, AWAY_DAYS, REMINDER_GAP_DAYS } from '@/lib/customers.js';
import { dayTime, daysAgo } from '@/lib/when.js';
import { Top } from '@/components/dash/Top.js';
import { Fresh } from '@/components/dash/waiting.js';
import Act from '@/components/dash/Act.js';
import WeeklyVisits from './WeeklyVisits.js';
import s from '@/components/dash/dash.module.css';
export const metadata = { title: 'Overview' };
const some = (n, one, many = `${one}s`) => `${n} ${n === 1 ? one : many}`;
const names = (list) => (list.length > 3 ? `${list.slice(0, 2).map((c) => c.name).join(', ')} and ${list.length - 2} more` : new Intl.ListFormat('en').format(list.map((c) => c.name)));
const than = (now, before) => (now === before ? 'Same as this time last month' : `${Math.abs(now - before)} ${now > before ? 'more' : 'fewer'} than this time last month`);
export default async function Page() {
  const who = await pageStaff('owner');
  const { n, waiting, gone, near } = await withShop(who.shopId, async (db) => ({ n: await stats(db), waiting: await approvals(db), gone: await away(db), near: await nearReward(db) }));
  if (!n.members) return <><Top title="No customers yet" of="people" shape="bean" colour="sky" lead="Print your counter code and put it where people pay. Each customer who scans it shows up here." /><Link href="/dashboard/stand" className={s.button}>Get the counter code</Link></>;
  const ready = near.filter((c) => c.ready), one = near.length - ready.length;
  // Only people who can be reminded today are a job for today.
  const remind = gone.filter((c) => c.agreed && (c.reminded_at === null || daysAgo(c.reminded_at) >= REMINDER_GAP_DAYS)).length;
  const jobs = remind + ready.length + waiting.length;
  return (
    <>
      <Top title={jobs ? 'To do today' : 'All done for today'} of="tick" shape="bean" colour="pink" lead={jobs ? null : 'Nobody is waiting for you.'} />
      <Fresh shown={waiting.map((a) => a.id).join()} />
      <div className={s.stack}>
        {jobs > 0 && <section className={s.tasks} aria-label="To do today">
          {remind > 0 && <div className={s.task} style={{ '--c': 'var(--peach)' }}><h2><b>{gone.length}</b> {gone.length === 1 ? 'customer is away' : 'customers are away'}</h2><p>{AWAY_DAYS} days or more since the last visit. You can remind {remind === gone.length ? 'them all' : some(remind, 'of them', 'of them')} today.</p><Link href="/dashboard/away" className={`${s.button} ${s.dark}`}>Remind them</Link></div>}
          {ready.length > 0 && <div className={s.task} style={{ '--c': 'var(--yellow)' }}><h2><b>{ready.length}</b> {ready.length === 1 ? 'reward is ready' : 'rewards are ready'}</h2><p><span dir="auto">{names(ready)}</span>{one > 0 && <>. {some(one, 'more customer needs', 'more customers need')} one stamp.</>}</p><Link href="/dashboard/customers?show=ready" className={`${s.button} ${s.dark}`}>See who</Link></div>}
          {waiting.length > 0 && <div className={s.task} style={{ '--c': 'var(--lilac)' }}><h2><b>{waiting.length}</b> {waiting.length === 1 ? 'stamp needs your yes' : 'stamps need your yes'}</h2>
            <ul>{waiting.map((a) => <li key={a.id}><span><strong dir="auto">{a.customer}</strong>, asked by <span dir="auto">{a.staff}</span>, {dayTime(a.created_at)}</span>
              <span><Act className={`${s.button} ${s.dark}`} errorClass={s.bad} url={`/api/approvals/${a.id}`} data={{ approve: true }}>Approve</Act><Act className={`${s.button} ${s.line}`} errorClass={s.bad} url={`/api/approvals/${a.id}`} data={{ approve: false }}>Decline</Act></span></li>)}</ul></div>}
        </section>}
        <section className={s.back}>
          <h2><span><span className={s.count} style={{ '--n': n.returning }} aria-hidden /><span className="sr-only">{n.returning}</span> of {n.members}</span> customers came back</h2>
          {n.members <= 72 ? <div className={s.people} aria-hidden>{Array.from({ length: n.members }, (_, i) => <i key={i} data-on={i < n.returning || undefined} style={{ '--i': i }} />)}</div>
            : <div className={s.share} aria-hidden><i style={{ width: `${(n.returning / n.members) * 100}%` }} /></div>}
        </section>
        <dl className={s.numbers}>
          <div><dt>Visits this month</dt><dd>{n.visits_month}</dd><dd>{than(n.visits_month, n.visits_before)}</dd></div>
          <div><dt>New customers this month</dt><dd>{n.new_members}</dd><dd>{than(n.new_members, n.new_before)}</dd></div>
          <div><dt>Rewards given this month</dt><dd>{n.rewards_month}</dd><dd>{n.rewards} since you started</dd></div>
          <div><dt>Came back after a reminder</dt><dd>{n.won_back}</dd><dd>{n.reminded ? `Of ${some(n.reminded, 'customer')} reminded` : 'No reminders sent yet'}</dd></div>
        </dl>
        <WeeklyVisits weeks={n.weeks} />
      </div>
    </>
  );
}
