'use client';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { send } from '@/components/client.js';
import Act from '@/components/dash/Act.js';
import Ask from '@/components/dash/Ask.js';
import s from '@/components/dash/dash.module.css';
export default function Staff({ staff }) {
  const router = useRouter(), [note, setNote] = useState(null), [busy, setBusy] = useState(false);
  async function add(e) { e.preventDefault(); const form = e.currentTarget; if (busy) return; setNote(null); setBusy(true); try { await send('/api/staff', Object.fromEntries(new FormData(form))); form.reset(); setNote({ ok: true, m: 'Login added.' }); router.refresh(); } catch (x) { setNote({ m: x.message }); } setBusy(false); }
  return (
    <section className={s.panel}><h2 className={s.h2}>Staff logins</h2><p className={s.lead}>Give each person their own login, so the activity list shows who added every stamp. Managers can also undo.</p>
      {staff.length > 0 && <ul className={`${s.list} !p-0 mt-3`}>{staff.map((p) => <li key={p.id}><div className={s.who}><b dir="auto">{p.name}</b><span>{p.username}, {p.role}</span></div>
        <Ask label="New password" className={`${s.button} ${s.quiet}`} title={`New password for ${p.name}`} body="They are signed out and must sign in again with the new password." yes="Change password" run={async (f) => { await send(`/api/staff/${p.id}`, f); setNote({ ok: true, m: `Password changed for ${p.name}.` }); }}><label className={s.field}>New password<input name="password" type="password" className={s.input} minLength={8} maxLength={128} autoComplete="new-password" required /></label></Ask>
        <Act className={`${s.button} ${s.danger}`} url={`/api/staff/${p.id}`} data={{ remove: true }} ask={{ title: `Remove ${p.name}’s login?`, body: 'They are signed out at once. The stamps they added stay in the activity list.', yes: 'Remove login', danger: true }}>Remove</Act></li>)}</ul>}
      <h3 className="mt-6 text-xl font-bold">Add a login</h3>
      <form onSubmit={add} className={`${s.addStaff} mt-3`}>
        <label className={s.field}>Name<input name="name" className={s.input} maxLength={60} autoComplete="off" required /></label><label className={s.field}>Username<input name="username" className={s.input} autoCapitalize="none" autoComplete="off" spellCheck={false} pattern="[a-z0-9_.]{3,30}" title="Small letters, numbers, dots or underscores" required /></label>
        <label className={s.field}>Password<input name="password" type="password" className={s.input} minLength={8} maxLength={128} autoComplete="new-password" required /></label><label className={s.field}>Role<select name="role" className={s.input}><option value="cashier">Cashier</option><option value="manager">Manager</option></select></label>
        <button className={`${s.button} min-h-12`} disabled={busy}>{busy ? 'Adding…' : 'Add login'}</button></form>{note && <p role={note.ok ? 'status' : 'alert'} className={`mt-3 ${note.ok ? s.good : s.error}`}>{note.m}</p>}</section>
  );
}
