'use client';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { send } from '@/components/client.js';
export function Billing({ id, status }) {
  const router = useRouter();
  return <select aria-label="Payment" className="field w-auto" value={status} onChange={(e) => send(`/api/admin/shops/${id}`, { billing_status: e.target.value }).then(() => router.refresh()).catch((x) => alert(x.message))}><option value="trial">On trial</option><option value="paying">Paying</option><option value="stopped">Stopped</option></select>;
}
export function OwnerPassword({ id }) {
  return <button className="tap underline" onClick={() => { const p = prompt('New password for this owner (at least 8 characters)'); if (p) send(`/api/admin/shops/${id}`, { owner_password: p }).then(() => alert('Password changed.')).catch((x) => alert(x.message)); }}>New password</button>;
}
export function NewShop() {
  const router = useRouter(), [note, setNote] = useState(null), [slug, setSlug] = useState('');
  async function add(e) { e.preventDefault(); const f = e.currentTarget; setNote(null); try { await send('/api/admin/shops', Object.fromEntries(new FormData(f))); f.reset(); setSlug(''); setNote({ ok: true, m: 'Shop added. The owner can sign in now.' }); router.refresh(); } catch (x) { setNote({ m: x.message }); } }
  const F = ({ l, ...p }) => <label className="grid gap-1 font-semibold">{l}<input className="field" required {...p} /></label>;
  return <section className="mt-10"><h2>Add a shop</h2><form onSubmit={add} className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
    {F({ l: 'Shop name', name: 'name', maxLength: 60, onBlur: (e) => slug || setSlug(e.target.value.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 40)) })}
    {F({ l: 'Link name', name: 'slug', value: slug, onChange: (e) => setSlug(e.target.value), pattern: '[a-z0-9][a-z0-9\\-]{1,39}', title: 'Small letters, numbers and dashes' })}
    {F({ l: 'Reward', name: 'reward', maxLength: 80 })}{F({ l: 'Stamps needed', name: 'stamps_needed', type: 'number', min: 2, max: 20, defaultValue: 5 })}
    {F({ l: 'Owner name', name: 'owner_name', maxLength: 60 })}{F({ l: 'Owner username', name: 'owner_username', autoCapitalize: 'none', pattern: '[a-z0-9_.]{3,30}', title: 'Small letters, numbers, dots or underscores' })}{F({ l: 'Owner password', name: 'owner_password', minLength: 8, autoComplete: 'off' })}
    <label className="grid gap-1 font-semibold">First language<select name="language" className="field"><option value="ur">Urdu</option><option value="en">English</option></select></label>
    {F({ l: 'Card colour', name: 'card_colour', type: 'color', defaultValue: '#11403a' })}{F({ l: 'Stamp colour', name: 'stamp_colour', type: 'color', defaultValue: '#f5b21a' })}
    <button className="btn self-end">Add shop</button></form>{note && <p role="status" className={`mt-3 ${note.ok ? 'font-semibold' : 'err'}`}>{note.m}</p>}</section>;
}
