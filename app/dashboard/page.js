import Link from 'next/link';
import { pageStaff } from '@/lib/session.js';
import { withShop } from '@/lib/db.js';
import { stats, approvals, away, nearReward, activity, AWAY_DAYS, REMINDER_GAP_DAYS } from '@/lib/customers.js';
import { dayTime, daysAgo } from '@/lib/when.js';
import { Top } from '@/components/dash/Top.js';
import { Stats, Stat, Change } from '@/components/dash/Stat.js';
import { Fresh } from '@/components/dash/waiting.js';
import Log from '@/components/dash/Log.js';
import Act from '@/components/dash/Act.js';
import WeeklyVisits from './WeeklyVisits.js';
import s from '@/components/dash/dash.module.css';
export const metadata = { title: 'Overview' };
const some = (n, one, many = `${one}s`) => `${n} ${n === 1 ? one : many}`;
const names = (list) => (list.length > 3 ? `${list.slice(0, 2).map((c) => c.name).join(', ')} and ${list.length - 2} more` : new Intl.ListFormat('en').format(list.map((c) => c.name)));
export default async function Page() {
  const who = await pageStaff('owner');
  const { n, waiting, gone, near, log } = await withShop(who.shopId, async (db) => ({ n: await stats(db), waiting: await approvals(db), gone: await away(db), near: await nearReward(db), log: await activity(db, { limit: 6 }) }));
  const ready = near.filter((c) => c.ready), one = near.length - ready.length;
  // Only people who can be reminded today are a job for today.
  const remind = gone.filter((c) => c.agreed && (c.reminded_at === null || daysAgo(c.reminded_at) >= REMINDER_GAP_DAYS)).length;
  const Job = ({ of, colour, title, children, go }) => <li><b className={s.many} style={{ '--c': `var(--${colour})` }}>{of}</b><div className={s.who}><b>{title}</b><span>{children}</span></div>{go}</li>;
  return (
    <>
      <Top title="Overview" of="home" colour="mint" />
      <Fresh shown={waiting.map((a) => a.id).join()} />
      <div className={s.stack}>
        <Stats>
          <Stat of="tick" colour="pink" label="Visits this month" value={n.visits_month}><Change now={n.visits_month} before={n.visits_before} /></Stat>
          <Stat of="people" colour="lilac" label="New customers this month" value={n.new_members}><Change now={n.new_members} before={n.new_before} /></Stat>
          <Stat of="gift" colour="yellow" label="Rewards given this month" value={n.rewards_month}>{n.rewards} since you started</Stat>
          <Stat of="away" colour="peach" label="Came back after a reminder" value={n.won_back}>{n.reminded ? `Of ${some(n.reminded, 'customer')} reminded` : 'No reminders sent yet'}</Stat>
        </Stats>
        <div className={s.split}>
          <section className={s.panel}><h2 className={s.h2}>To do today</h2>
            {remind + ready.length + waiting.length === 0 ? <p className={`${s.soft} mt-3`}>All done. Nobody is waiting for you.</p> : <ul className={s.jobs}>
              {waiting.length > 0 && <Job of={waiting.length} colour="lilac" title={waiting.length === 1 ? 'Stamp needs your yes' : 'Stamps need your yes'} go={
                <ul className={s.asks}>{waiting.map((a) => <li key={a.id}><p><strong dir="auto">{a.customer}</strong>, asked by <span dir="auto">{a.staff}</span>, {dayTime(a.created_at)}</p>
                  <div className={s.actions}><Act className={s.button} url={`/api/approvals/${a.id}`} data={{ approve: true }}>Approve</Act><Act url={`/api/approvals/${a.id}`} data={{ approve: false }}>Decline</Act></div></li>)}</ul>}>Stamped again too soon</Job>}
              {ready.length > 0 && <Job of={ready.length} colour="yellow" title={ready.length === 1 ? 'Reward is ready' : 'Rewards are ready'} go={<Link href="/dashboard/customers?show=ready" className={`${s.button} ${s.quiet}`}>See who</Link>}><span dir="auto">{names(ready)}</span>{one > 0 && <>. {some(one, 'more customer needs', 'more customers need')} one stamp.</>}</Job>}
              {remind > 0 && <Job of={gone.length} colour="peach" title={gone.length === 1 ? 'Customer is away' : 'Customers are away'} go={<Link href="/dashboard/away" className={`${s.button} ${s.quiet}`}>Remind</Link>}>{AWAY_DAYS} days or more. You can remind {remind === gone.length ? 'them all' : some(remind, 'of them', 'of them')} today.</Job>}
            </ul>}
          </section>
          <WeeklyVisits weeks={n.weeks} />
        </div>
        <div className={s.split}>
          <section className={`${s.panel} ${s.back}`}><h2 className={s.h2}>Customers who came back</h2>
            <p><b>{n.returning}</b> of {n.members}</p>
            {n.members <= 72 ? <div className={s.people} aria-hidden>{Array.from({ length: n.members }, (_, i) => <i key={i} data-on={i < n.returning || undefined} style={{ '--i': i }} />)}</div>
              : <div className={s.share} aria-hidden><i style={{ width: `${(n.returning / n.members) * 100}%` }} /></div>}
          </section>
          <section className={s.panel}><div className={s.chartTop}><h2 className={s.h2}>Latest activity</h2>{log.length > 0 && <Link href="/dashboard/activity" className={s.text}>See all<span className="sr-only"> activity</span></Link>}</div>
            {log.length ? <Log rows={log} /> : <p className={`${s.soft} mt-3`}>The first stamp you add shows up here.</p>}</section>
        </div>
      </div>
    </>
  );
}
