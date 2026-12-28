'use client';
import { useState } from 'react';
import { send } from '@/components/client.js';
import s from '@/components/dash/dash.module.css';
export default function Password() {
  const [note, setNote] = useState(null), [busy, setBusy] = useState(false);
  async function save(e) {
    e.preventDefault(); const form = e.currentTarget, f = new FormData(form); setNote(null); setBusy(true);
    try { await send('/api/auth/change-password', { currentPassword: f.get('current'), newPassword: f.get('next'), revokeOtherSessions: true }); form.reset(); setNote({ ok: true, m: 'Password changed. Your other devices are signed out.' }); }
    catch (x) { setNote({ m: x.code === 'offline' ? x.message : /many/i.test(x.message) ? 'Too many tries. Wait a minute and try again.' : /invalid password/i.test(x.message) ? 'The current password is not right.' : 'The password was not changed. Try again.' }); }
    setBusy(false);
  }
  return <section className={s.panel}><h2 className={s.h2}>Your password</h2>
    <form onSubmit={save} className={`${s.addStaff} mt-4`}><label className={s.field}>Current password<input name="current" type="password" className={s.input} autoComplete="current-password" required /></label><label className={s.field}>New password<input name="next" type="password" className={s.input} minLength={8} maxLength={128} autoComplete="new-password" required /></label><button className={`${s.button} min-h-12`} disabled={busy}>{busy ? 'Saving…' : 'Change password'}</button></form>
    {note && <p role={note.ok ? 'status' : 'alert'} className={`mt-3 ${note.ok ? s.good : s.error}`}>{note.m}</p>}</section>;
}
