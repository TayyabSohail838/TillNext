'use client';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { send } from '@/components/client.js';
export default function AwayList({ rows }) {
  const can = (r) => r.agreed && r.reachable && !r.recent, router = useRouter();
  const [picked, setPicked] = useState(() => new Set(rows.filter(can).map((r) => r.id))), [note, setNote] = useState(null), [busy, setBusy] = useState(false), [asked, setAsked] = useState(() => new Set());
  const chosen = rows.filter((r) => can(r) && picked.has(r.id));
  async function go() {
    setBusy(true); setNote(null);
    try { const r = await send('/api/reminders', { cards: chosen.map((c) => c.id) }); setNote(`${r.sent} sent${r.failed ? `, ${r.failed} did not go through` : ''}${r.skipped ? `, ${r.skipped} skipped` : ''}.`); router.refresh(); } catch (e) { setNote(e.message); }
    setBusy(false);
  }
  const any = rows.some(can);
  const ask = (id, on) => setAsked((p) => { const n = new Set(p); if (on) n.add(id); else n.delete(id); return n; });
  // Only the owner knows whether the WhatsApp message was sent, so nothing is recorded until they say so.
  async function sentIt(r) {
    setBusy(true); setNote(null);
    try { const x = await send('/api/reminders', { cards: [r.id], channel: 'whatsapp' }); setNote(x.sent ? `Reminder to ${r.name} saved.` : `${r.name} was already reminded this week, or has stopped reminders.`); ask(r.id, false); router.refresh(); } catch (e) { setNote(e.message); }
    setBusy(false);
  }
  const why = (r) => (!r.agreed ? 'Did not agree to reminders' : r.recent ? (r.ago ? `Reminded ${r.ago} ${r.ago === 1 ? 'day' : 'days'} ago` : 'Reminded today') : r.reachable ? 'Phone notification' : 'WhatsApp only');
  return (
    <div className="mt-5">
      <ul className="panel divide-y divide-line !p-0">{rows.map((r) => <li key={r.id} className="flex flex-wrap items-center gap-3 p-3 sm:px-4">
        {any && (can(r) ? <input type="checkbox" className="size-5 accent-till" aria-label={`Remind ${r.name}`} checked={picked.has(r.id)} onChange={() => setPicked((p) => { const n = new Set(p); if (!n.delete(r.id)) n.add(r.id); return n; })} /> : <span className="size-5" />)}
        <div className="min-w-0 flex-1"><p className="truncate font-semibold" dir="auto">{r.name}</p><p className="text-sm text-mute">Last visit {r.days} days ago · {r.count} / {r.needed} stamps · {why(r)}</p></div>
        {r.wa && !r.recent && <a className="btn btn-quiet shrink-0" href={r.wa} target="_blank" rel="noreferrer" onClick={() => { setNote(null); ask(r.id, true); }}>WhatsApp</a>}
        {asked.has(r.id) && !r.recent && <div role="group" aria-label={`Reminder to ${r.name}`} className="flex w-full flex-wrap items-center justify-between gap-3 rounded-lg bg-paper p-3"><p role="status" className="font-semibold">Did you send it?</p><span className="flex gap-2"><button className="btn" disabled={busy} onClick={() => sentIt(r)}>Yes, sent</button><button className="btn btn-quiet" disabled={busy} onClick={() => ask(r.id, false)}>No</button></span></div>}
      </li>)}</ul>
      <div className="mt-4 flex flex-wrap items-center gap-4">{any && <button className="btn" disabled={busy || !chosen.length} onClick={go}>{busy ? 'Sending…' : chosen.length ? `Send ${chosen.length} ${chosen.length === 1 ? 'reminder' : 'reminders'}` : 'Choose who to remind'}</button>}{note && <p role="status" className="font-semibold">{note}</p>}</div>
    </div>
  );
}
