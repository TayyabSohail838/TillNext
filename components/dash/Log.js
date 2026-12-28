import { dayTime } from '@/lib/when.js';
import s from './dash.module.css';
// Stamps, rewards and undos, newest first. action draws what stands at the end of a line, if anything.
const COLOUR = { add: 'mint', redeem: 'yellow', undo: 'lilac' };
export const what = (e) => (e.type === 'undo' ? (e.undid === 'redeem' ? 'Reward undone' : 'Stamp removed') : e.type === 'redeem' ? 'Reward given' : 'Stamp added');
export default function Log({ rows, action }) {
  return <div className={s.log} data-action={action ? '' : undefined}><p className={s.logHead} aria-hidden><span>When</span><span>What</span><span>Customer</span><span>Added by</span></p>
    <ul>{rows.map((e) => <li key={e.id}><time dateTime={e.created_at.toISOString()}>{dayTime(e.created_at)}</time>
      <span className={s.what}><i className={s.kind} style={{ '--c': `var(--${COLOUR[e.type]})` }} aria-hidden /><b data-undone={e.undone || undefined}>{what(e)}</b></span><span className={s.for} dir="auto">{e.customer}</span><span className={s.by}><span className={s.byWord}>by </span><span dir="auto">{e.staff}</span></span>
      {action && <span className={s.do}>{action(e)}</span>}</li>)}</ul></div>;
}
