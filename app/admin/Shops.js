'use client';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { send } from '@/components/client.js';
import Ask, { Dialog } from '@/components/dash/Ask.js';
import s from '@/components/dash/dash.module.css';
const STATUS = { trial: ['On trial', 'lilac'], paying: ['Paying', 'mint'], stopped: ['Stopped', 'soft'] };
const rs = (n) => (n === null ? 'Not saved' : `Rs ${n.toLocaleString('en-US')}`);
const Status = ({ of }) => <span className={s.tag} style={{ '--c': `var(--${STATUS[of][1]})` }}>{STATUS[of][0]}</span>;
function Payment({ shop }) {
  const router = useRouter(), [note, setNote] = useState(null), [busy, setBusy] = useState(false);
  async function save(e) {
    e.preventDefault(); const f = Object.fromEntries(new FormData(e.currentTarget)); setBusy(true); setNote(null);
    try { await send(`/api/admin/shops/${shop.id}`, f); setNote({ ok: true, m: 'Saved' }); router.refresh(); } catch (x) { setNote({ m: x.message }); }
    setBusy(false);
  }
  return <form onSubmit={save} onChange={() => setNote(null)} className={s.form}><div className={s.pair}>
    <label className={s.field}>Payment<select name="billing_status" className={s.input} defaultValue={shop.status}>{Object.entries(STATUS).map(([k, [l]]) => <option key={k} value={k}>{l}</option>)}</select></label>
    <label className={s.field}>Fee each month, Rs<input name="monthly_fee" type="number" min={0} max={1000000} step={1} inputMode="numeric" className={s.input} defaultValue={shop.fee ?? ''} autoComplete="off" /></label></div>
    <div className="flex flex-wrap items-center gap-4"><button className={s.button} disabled={busy}>{busy ? 'Saving…' : 'Save payment'}</button>{note && <p role={note.ok ? 'status' : 'alert'} className={note.ok ? s.good : s.error}>{note.m}</p>}</div></form>;
}
// The chart is drawn on the server and handed in, because the shops that need a look stand beside it and open the same dialog as the table.
export default function Shops({ rows, children }) {
  const [open, setOpen] = useState(null), [note, setNote] = useState(null), shop = rows.find((r) => r.id === open), look = rows.filter((r) => r.why.length);
  const show = (id) => { setNote(null); setOpen(id); };
  return (
    <>
      <div className={`${s.split} mt-4`}>
        <section className={s.panel}><h2 className={s.h2}>Needs a look</h2>
          {look.length === 0 ? <p className={`${s.soft} mt-3`}>{rows.length ? 'All shops are fine today.' : 'No shops yet.'}</p>
            : <ul className={`${s.jobs} ${s.scroll}`}>{look.map((r) => <li key={r.id}><div className={s.who}><b dir="auto">{r.name}</b>{r.why.map((w) => <span key={w}>{w}</span>)}</div><button type="button" className={`${s.button} ${s.quiet}`} aria-haspopup="dialog" onClick={() => show(r.id)}>Open<span className="sr-only"> {r.name}</span></button></li>)}</ul>}</section>
        {children}
      </div>
      <section id="shops" className={`${s.part} ${s.panel} ${s.people2} mt-4`}><h2 className={`${s.h2} ${s.tableTitle}`}>Shops</h2>
        {rows.length === 0 ? <p className={`${s.soft} px-5 pb-5`}>Each shop you add, or that registers itself, shows up here.</p>
          : <table className={s.table}><thead><tr><th>Shop</th><th>Payment</th><th className={s.num}>Fee each month</th><th className={`${s.cell} ${s.num}`}>Customers</th><th className={`${s.cell} ${s.num}`}>Visits, 30 days</th><th className={s.cell}>Last visit</th><th className={s.cell}>Trial ends</th></tr></thead>
            <tbody>{rows.map((r) => <tr key={r.id}><td><button type="button" className={s.open} aria-haspopup="dialog" onClick={() => show(r.id)}><span dir="auto">{r.name}</span><small>{r.members} {r.members === 1 ? 'customer' : 'customers'}, {r.visits} {r.visits === 1 ? 'visit' : 'visits'} in 30 days</small></button></td>
              <td><Status of={r.status} /></td><td className={`${s.num} ${r.fee === null ? s.soft : ''} whitespace-nowrap`}>{rs(r.fee)}</td><td className={`${s.cell} ${s.num}`}>{r.members}</td><td className={`${s.cell} ${s.num}`}>{r.visits}</td><td className={`${s.cell} whitespace-nowrap`}>{r.last}</td><td className={`${s.cell} whitespace-nowrap`}>{r.status === 'trial' ? r.trial : ''}</td></tr>)}</tbody></table>}</section>
      <Dialog open={!!shop} onClose={() => setOpen(null)} title={shop?.name}>{shop && <>
        {shop.why.length > 0 && <ul className={s.why}>{shop.why.map((w) => <li key={w}>{w}</li>)}</ul>}
        <dl className={s.facts}><dt>Join page</dt><dd><a className={s.link} href={`/j/${shop.slug}`} target="_blank" rel="noreferrer">/j/{shop.slug}</a></dd><dt>Customers</dt><dd>{shop.members}</dd><dt>Visits, 30 days</dt><dd>{shop.visits}</dd><dt>Last visit</dt><dd>{shop.last}</dd><dt>Joined</dt><dd>{shop.joined}</dd><dt>Trial ends</dt><dd>{shop.trial}</dd><dt>Owner login</dt><dd>{shop.owner}</dd>{shop.phone && <><dt>Owner phone</dt><dd>{shop.phone}</dd></>}</dl>
        <Payment shop={shop} />
        <div className={s.actions}>{shop.phone && <a className={`${s.button} ${s.quiet}`} href={`https://wa.me/${shop.phone.slice(1)}`} target="_blank" rel="noreferrer">WhatsApp</a>}
          <Ask label="New password" className={`${s.button} ${s.quiet}`} title={`New password for ${shop.owner}`} body="The owner is signed out and must sign in again with the new password." yes="Change password" run={async (f) => { await send(`/api/admin/shops/${shop.id}`, f); setNote('Password changed.'); }}><label className={s.field}>New password<input name="owner_password" type="password" className={s.input} minLength={8} maxLength={128} autoComplete="new-password" required /></label></Ask>
          <button type="button" className={`${s.button} ${s.quiet}`} onClick={() => setOpen(null)}>Close</button></div>
        {note && <p role="status" className={s.good}>{note}</p>}</>}</Dialog>
    </>
  );
}
