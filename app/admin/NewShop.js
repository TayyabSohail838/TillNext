'use client';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { send } from '@/components/client.js';
import s from '@/components/dash/dash.module.css';
const link = (name) => name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 40);
function Field({ label, ...p }) { return <label className={s.field}>{label}<input className={s.input} autoComplete="off" required {...p} /></label>; }
export default function NewShop() {
  const router = useRouter(), [note, setNote] = useState(null), [slug, setSlug] = useState(''), [busy, setBusy] = useState(false);
  async function add(e) {
    e.preventDefault(); const f = e.currentTarget; if (busy) return; setNote(null); setBusy(true);
    try { await send('/api/admin/shops', Object.fromEntries(new FormData(f))); f.reset(); setSlug(''); setNote({ ok: true, m: 'Shop added. The owner can sign in now.' }); router.refresh(); } catch (x) { setNote({ m: x.message }); }
    setBusy(false);
  }
  return <section id="add" className={`${s.part} ${s.panel} mt-4`}><h2 className={s.h2}>Add a shop</h2><form onSubmit={add} className={`${s.grid4} mt-4`}>
    <Field label="Shop name" name="name" maxLength={60} onBlur={(e) => slug || setSlug(link(e.target.value))} />
    <Field label="Link name" name="slug" value={slug} onChange={(e) => setSlug(e.target.value)} autoCapitalize="none" spellCheck={false} pattern="[a-z0-9][a-z0-9\-]{1,39}" title="Small letters, numbers and dashes" />
    <Field label="Reward" name="reward" maxLength={80} /><Field label="Stamps needed" name="stamps_needed" type="number" min={2} max={20} defaultValue={5} />
    <Field label="Owner name" name="owner_name" maxLength={60} /><Field label="Owner username" name="owner_username" autoCapitalize="none" spellCheck={false} pattern="[a-z0-9_.]{3,30}" title="Small letters, numbers, dots or underscores" />
    <Field label="Owner password" name="owner_password" type="password" minLength={8} maxLength={128} autoComplete="new-password" />
    <label className={s.field}>First language<select name="language" className={s.input}><option value="ur">Urdu</option><option value="en">English</option></select></label>
    <Field label="Card colour" name="card_colour" type="color" defaultValue="#11403a" /><Field label="Stamp colour" name="stamp_colour" type="color" defaultValue="#f5b21a" />
    <button className={`${s.button} min-h-12 self-end`} disabled={busy}>{busy ? 'Adding…' : 'Add shop'}</button></form>
    {note && <p role={note.ok ? 'status' : 'alert'} className={`mt-3 ${note.ok ? s.good : s.error}`}>{note.m}</p>}</section>;
}
