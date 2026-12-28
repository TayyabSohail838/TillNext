'use client';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { useState } from 'react';
import Act from '@/components/dash/Act.js';
import { Dialog } from '@/components/dash/Ask.js';
import { Dots } from '@/components/dash/Dots.js';
import NewPhone from '@/components/dash/NewPhone.js';
import s from '@/components/dash/dash.module.css';
// Numbers are stored as +92300…, but people type 0300… or just the last few digits.
function matches(m, q) {
  if (m.name.toLowerCase().includes(q.toLowerCase())) return true;
  if (!/^[\d\s()+-]+$/.test(q)) return false;
  const typed = q.replace(/\D/g, ''), phone = m.phone.replace(/\D/g, '');
  return typed !== '' && (phone.includes(typed) || (typed[0] === '0' && phone.startsWith(`92${typed.slice(1)}`)));
}
const SHOW = { all: ['Everyone', 'sky', () => true], ready: ['Reward ready', 'yellow', (m) => m.count >= m.needed], one: ['One stamp left', 'mint', (m) => m.count === m.needed - 1], away: ['Away', 'peach', (m) => m.away] };
const STEP = 100; // rows drawn at a time: a shop with thousands of customers stays quick
export default function CustomerList({ rows }) {
  // The address bar holds the filter, so Back and a shared link show the same list.
  const params = useSearchParams(), asked = params.get('show'), show = Object.hasOwn(SHOW, asked ?? '') ? asked : 'all';
  const [text, setText] = useState(() => params.get('q') ?? ''), [upTo, setUpTo] = useState(STEP), [open, setOpen] = useState(null), q = text.trim();
  const found = rows.filter((m) => SHOW[show][2](m) && (!q || matches(m, q))), who = rows.find((m) => m.id === open), shut = () => setOpen(null);
  const pick = (k) => { setUpTo(STEP); history.replaceState(null, '', k === 'all' ? location.pathname : `?show=${k}`); };
  return (
    <>
      <div className={s.tools}><label className={s.field}>Find a customer<input type="search" className={s.input} value={text} onChange={(e) => { setText(e.target.value); setUpTo(STEP); }} placeholder="Name or phone number" autoComplete="off" spellCheck={false} enterKeyHint="search" /></label>
        <div role="group" aria-label="Show" className={s.chips}>{Object.entries(SHOW).map(([k, [name, colour, test]]) => <button key={k} type="button" aria-pressed={show === k} style={{ '--c': `var(--${colour})` }} onClick={() => pick(k)}>{name} <span className="tabular-nums">{rows.filter(test).length}</span></button>)}</div></div>
      <p role="status" className="sr-only">{found.length} of {rows.length} customers</p>
      {found.length === 0 ? <div className={s.empty}><p>{q ? `Nobody matches “${q}”.` : 'Nobody here right now.'}</p><button type="button" className={`${s.button} ${s.quiet}`} onClick={() => { setText(''); pick('all'); }}>Show everyone</button></div>
        : <div className={`${s.panel} ${s.people2}`}><table className={s.table}><thead><tr><th>Name</th><th className={s.cell}>Phone</th><th>Stamps</th><th className={s.cell}>Visits</th><th className={s.cell}>Last visit</th></tr></thead>
          <tbody>{found.slice(0, upTo).map((m) => <tr key={m.id}>
            <td><button type="button" className={s.open} aria-haspopup="dialog" onClick={() => setOpen(m.id)}><span dir="auto">{m.name}</span><small>{m.visits ? `${m.visits} ${m.visits === 1 ? 'visit' : 'visits'}, last ${m.last}` : 'No visits yet'}</small></button></td>
            <td className={`${s.cell} whitespace-nowrap`}>{m.phone}</td><td className="whitespace-nowrap"><span className={s.wide}><Dots count={m.count} needed={m.needed} /></span>{m.count >= m.needed ? <span className={s.tag} style={{ '--c': 'var(--yellow)' }}>Reward ready</span> : `${m.count} / ${m.needed}`}</td><td className={s.cell}>{m.visits}</td><td className={`${s.cell} whitespace-nowrap`}>{m.last}{m.away && <> <span className={s.tag} style={{ '--c': 'var(--peach)' }}>Away</span></>}</td></tr>)}</tbody></table></div>}
      {found.length > upTo && <div className={s.pages}><button type="button" className={`${s.button} ${s.quiet}`} onClick={() => setUpTo(upTo + STEP)}>Show {Math.min(STEP, found.length - upTo)} more</button><p className={`${s.soft} self-center`}>Showing {upTo} of {found.length}</p></div>}
      <Dialog open={!!who} onClose={shut} title={who?.name}>{who && <>
        <p><Dots count={who.count} needed={who.needed} />{who.count} / {who.needed} stamps</p>
        <dl className={s.facts}><dt>Phone</dt><dd>{who.phone}</dd><dt>Visits</dt><dd>{who.visits}</dd><dt>Last visit</dt><dd>{who.last}</dd><dt>Joined</dt><dd>{who.joined}</dd></dl>
        <div className={s.actions}><Link className={s.button} href={`/dashboard/activity?card=${who.id}`}>See all stamps</Link><NewPhone card={who} className={`${s.button} ${s.quiet}`} onDone={shut} />
          <Act className={`${s.button} ${s.danger}`} url={`/api/members/${who.id}`} data={{ action: 'delete' }} onDone={shut} ask={{ title: `Delete ${who.name}?`, body: 'Their name and phone number are deleted and their card stops working. This cannot be undone.', yes: 'Delete customer', danger: true }}>Delete</Act></div>
        <button type="button" className={`${s.text} justify-self-start`} onClick={shut}>Close</button></>}</Dialog>
    </>
  );
}
