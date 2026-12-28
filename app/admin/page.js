import { redirect } from 'next/navigation';
import { getUser, requireAdmin } from '@/lib/session.js';
import { pool, many } from '@/lib/db.js';
import { day, daysAgo } from '@/lib/when.js';
import Frame from '@/components/dash/Frame.js';
import { Top } from '@/components/dash/Top.js';
import { Stats, Stat } from '@/components/dash/Stat.js';
import WeeklyVisits from '../dashboard/WeeklyVisits.js';
import Shops from './Shops.js';
import NewShop from './NewShop.js';
import s from '@/components/dash/dash.module.css';
export const dynamic = 'force-dynamic';
export const metadata = { title: 'Admin' };
export const viewport = { themeColor: '#161111' };
const QUIET_DAYS = 14, TRIAL_WARNING_DAYS = 7;
const days = (n) => `${n} ${n === 1 ? 'day' : 'days'}`, num = (n) => n.toLocaleString('en-US'), sum = (list, k) => list.reduce((t, x) => t + Number(x[k] ?? 0), 0);
// Why a shop needs a look today: money first, then a shop that has gone quiet.
function reasons(x) {
  if (x.billing_status === 'stopped') return [];
  const out = [], quiet = daysAgo(x.last_visit ?? x.created_at);
  if (x.billing_status === 'trial' && x.trial_days <= TRIAL_WARNING_DAYS) out.push(x.trial_days < 0 ? `Trial ended ${days(-x.trial_days)} ago` : x.trial_days === 0 ? 'Trial ends today' : `Trial ends in ${days(x.trial_days)}`);
  if (x.billing_status === 'paying' && x.monthly_fee === null) out.push('Paying, but no fee is saved');
  if (quiet >= QUIET_DAYS) out.push(x.last_visit ? `No visits for ${days(quiet)}` : `No visits since it joined ${days(quiet)} ago`);
  return out;
}
export default async function Page() {
  const admin = await requireAdmin().catch(() => null);
  if (!admin) redirect((await getUser()) ? '/login?admin' : '/login');
  const [shops, weeks] = await Promise.all([many(pool(), 'select * from admin_shops($1)', [admin.id]), many(pool(), 'select * from admin_weeks($1)', [admin.id])]);
  const of = (k) => shops.filter((x) => x.billing_status === k), paying = of('paying'), noFee = paying.filter((x) => x.monthly_fee === null).length;
  const rows = shops.map((x) => ({ id: x.id, name: x.name, slug: x.slug, status: x.billing_status, fee: x.monthly_fee, members: Number(x.members), visits: Number(x.visits_30d), last: day(x.last_visit), joined: day(x.created_at), trial: day(x.trial_ends_on), owner: x.owner_username, phone: x.contact_phone, why: reasons(x) }));
  return <Frame who={{ role: 'admin', name: admin.name }} shop="TillNext admin">
    <div id="overview" className={s.part}><Top title="Overview" of="home" colour="mint" lead="About 6 paying shops cover the running costs." />
      <Stats>
        <Stat of="shop" colour="mint" label="Paying shops" value={<>{paying.length}<small> of {shops.length}</small></>}>{of('trial').length} on trial, {of('stopped').length} stopped</Stat>
        <Stat of="money" colour="yellow" label="Income each month" value={<><small>Rs </small>{num(sum(paying, 'monthly_fee'))}</>}>{noFee ? `${noFee} paying ${noFee === 1 ? 'shop has' : 'shops have'} no fee saved` : 'From paying shops'}</Stat>
        <Stat of="people" colour="sky" label="Customers" value={num(sum(shops, 'members'))}>In all shops</Stat>
        <Stat of="tick" colour="pink" label="Visits" value={num(sum(shops, 'visits_30d'))}>In the last 30 days</Stat>
      </Stats></div>
    <Shops rows={rows}><WeeklyVisits weeks={weeks} title="Visits each week, all shops" /></Shops>
    <NewShop />
  </Frame>;
}
