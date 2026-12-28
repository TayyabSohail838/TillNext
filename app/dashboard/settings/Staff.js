'use client';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { send } from '@/components/client.js';
import Act from '@/components/Act.js';
export default function Staff({ staff }) {
  const router = useRouter(), [error, setError] = useState(null);
  async function add(e) { e.preventDefault(); const form = e.currentTarget; setError(null); try { await send('/api/staff', Object.fromEntries(new FormData(form))); form.reset(); router.refresh(); } catch (x) { setError(x.message); } }
  async function reset(s) { const password = prompt(`New password for ${s.name} (at least 8 characters)`); if (!password) return; try { await send(`/api/staff/${s.id}`, { password }); setError(null); alert(`Password changed. ${s.name} must sign in again.`); } catch (x) { setError(x.message); } }
  return (
    <section><h1>Staff logins</h1><p className="mt-2 text-mute">Give each person their own login, so the activity list shows who added every stamp. Managers can also undo.</p>
      {staff.length > 0 && <ul className="panel mt-4 divide-y divide-line !p-0">{staff.map((s) => <li key={s.id} className="flex flex-wrap items-center justify-between gap-3 p-4"><span><strong dir="auto">{s.name}</strong> <span className="text-mute">{s.username}, {s.role}</span></span><span className="flex gap-4"><button className="tap underline" onClick={() => reset(s)}>New password</button><Act className="tap text-ruby underline" url={`/api/staff/${s.id}`} data={{ remove: true }} ask={`Remove ${s.name}’s login? They are signed out at once.`}>Remove</Act></span></li>)}</ul>}
      <form onSubmit={add} className="mt-4 grid items-end gap-4 sm:grid-cols-2 lg:grid-cols-[1fr_1fr_1fr_9rem_auto]">
        <label className="grid gap-1 font-semibold">Name<input name="name" className="field" maxLength={60} required /></label><label className="grid gap-1 font-semibold">Username<input name="username" className="field" autoCapitalize="none" autoComplete="off" pattern="[a-z0-9_.]{3,30}" title="Small letters, numbers, dots or underscores" required /></label>
        <label className="grid gap-1 font-semibold">Password<input name="password" type="password" className="field" minLength={8} autoComplete="new-password" required /></label><label className="grid gap-1 font-semibold">Role<select name="role" className="field"><option value="cashier">Cashier</option><option value="manager">Manager</option></select></label>
        <button className="btn">Add login</button></form>{error && <p role="alert" className="err mt-3">{error}</p>}</section>
  );
}
