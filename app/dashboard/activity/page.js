import Form from 'next/form';
import Link from 'next/link';
import { pageStaff } from '@/lib/session.js';
import { withShop, many } from '@/lib/db.js';
import { activity } from '@/lib/customers.js';
import { dayTime } from '@/lib/when.js';
import { Top } from '@/components/dash/Top.js';
import Act from '@/components/dash/Act.js';
import s from '@/components/dash/dash.module.css';
export const metadata = { title: 'Activity' };
const PAGE = 50, KEYS = ['staff', 'type', 'from', 'to', 'card'];
const what = (e) => (e.type === 'undo' ? (e.undid === 'redeem' ? 'Reward undone' : 'Stamp removed') : e.type === 'redeem' ? 'Reward given' : 'Stamp added');
const colour = { add: 'mint', redeem: 'yellow', undo: 'lilac' };
export default async function Page({ searchParams }) {
  const who = await pageStaff('owner', 'manager'), asked = await searchParams, text = (k) => (typeof asked[k] === 'string' ? asked[k] : '');
  const f = Object.fromEntries(KEYS.map((k) => [k, text(k)]).filter(([, v]) => v)), before = text('before');
  const { rows, team } = await withShop(who.shopId, async (db) => ({ rows: await activity(db, { ...f, before, limit: PAGE + 1 }), team: await many(db, 'select id, name, active from staff order by active desc, name') }));
  const more = rows.length > PAGE, list = rows.slice(0, PAGE), backwards = f.from && f.to && f.from > f.to, filtered = Object.keys(f).length > 0, link = (x) => `/dashboard/activity?${new URLSearchParams({ ...f, ...x })}`;
  return <><Top title="Activity" of="list" colour="lilac" lead={f.card && list[0] ? <>Every stamp of <strong dir="auto">{list[0].customer}</strong>.</> : 'Every stamp and who added it. Entries are never edited: an undo is its own line.'} />
    <Form key={JSON.stringify(f)} action="/dashboard/activity" className={s.filters}>{f.card && <input type="hidden" name="card" value={f.card} />}
      <label className={s.field}>Staff<select name="staff" className={s.input} defaultValue={f.staff ?? ''}><option value="">Everyone</option>{team.map((p) => <option key={p.id} value={p.id}>{p.name}{p.active ? '' : ' (removed)'}</option>)}</select></label>
      <label className={s.field}>What<select name="type" className={s.input} defaultValue={f.type ?? ''}><option value="">Everything</option><option value="add">Stamps added</option><option value="redeem">Rewards given</option><option value="undo">Undone</option></select></label>
      <label className={s.field}>From<input name="from" type="date" className={s.input} defaultValue={f.from} /></label><label className={s.field}>To<input name="to" type="date" className={s.input} defaultValue={f.to} /></label>
      <span className="flex gap-2"><button className={`${s.button} min-h-12`}>Show</button>{filtered && <Link href="/dashboard/activity" className={`${s.button} ${s.quiet} min-h-12`}>Clear</Link>}</span></Form>
    {list.length === 0 ? <div className={s.empty}><p>{backwards ? 'The “From” date is after the “To” date.' : filtered || before ? 'No stamps match this.' : 'The first stamp you add shows up here.'}</p></div>
      : <ul className={`${s.list} ${s.log}`}>{list.map((e) => <li key={e.id}><time dateTime={e.created_at.toISOString()}>{dayTime(e.created_at)}</time>
        <span><i className={s.kind} style={{ '--c': `var(--${colour[e.type]})` }} aria-hidden /><b data-undone={e.undone || undefined}>{what(e)}</b>, <span dir="auto">{e.customer}</span></span><span className={s.by}>by <span dir="auto">{e.staff}</span></span>
        <span>{e.type !== 'undo' && (e.undone ? <span className={`${s.small} ${s.soft}`}>Undone</span> : !e.gone && <Act className={s.text} withId url={`/api/events/${e.id}/undo`} ask={{ title: `Undo “${what(e)}”?`, body: `This was for ${e.customer}, ${dayTime(e.created_at)}. The undo is added to this list as its own line.`, yes: 'Undo it' }}>Undo</Act>)}</span></li>)}</ul>}
    <nav className={s.pages} aria-label="Pages">{before && <Link href={link({})} className={`${s.button} ${s.quiet}`}>Newest</Link>}{more && <Link href={link({ before: list.at(-1).id })} className={`${s.button} ${s.quiet}`}>Show older</Link>}</nav></>;
}
