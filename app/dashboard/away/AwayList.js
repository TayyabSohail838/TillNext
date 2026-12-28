'use client';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { send } from '@/components/client.js';
import { Dots } from '@/components/dash/Dots.js';
import s from '@/components/dash/dash.module.css';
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
  const why = (r) => (!r.agreed ? 'Did not agree to reminders' : r.recent ? (r.ago ? `Reminded ${r.ago} ${r.ago === 1 ? 'day' : 'days'} ago` : 'Reminded today') : r.reachable ? 'Gets phone notifications' : null);
  return (
    <>
      <ul className={s.list}>{rows.map((r) => <li key={r.id}>
        {any && (can(r) ? <input type="checkbox" className="size-6 accent-(--peach)" aria-label={`Remind ${r.name}`} checked={picked.has(r.id)} onChange={() => setPicked((p) => { const n = new Set(p); if (!n.delete(r.id)) n.add(r.id); return n; })} /> : <span className="size-6" />)}
        <div className={s.who}><b dir="auto">{r.name}</b><span>Last visit {r.days} days ago{why(r) && `. ${why(r)}`}</span></div>
        <span className={s.end}><span className={`${s.wide} ${s.small}`}><Dots count={r.count} needed={r.needed} /></span><span className={`${s.small} ${s.soft} tabular-nums`}>{r.count} / {r.needed}<span className="sr-only"> stamps</span></span>
        {r.wa && !r.recent && <a className={`${s.button} ${s.quiet}`} href={r.wa} target="_blank" rel="noreferrer" aria-label={`WhatsApp ${r.name}`} onClick={() => { setNote(null); ask(r.id, true); }}>WhatsApp</a>}</span>
        {asked.has(r.id) && !r.recent && <div role="group" aria-label={`Reminder to ${r.name}`} className="flex w-full flex-wrap items-center justify-between gap-3 rounded-xl bg-(--peach) p-3 text-(--ink)"><p role="status" className="font-semibold">Did you send it?</p><span className="flex gap-2"><button className={`${s.button} ${s.dark}`} disabled={busy} onClick={() => sentIt(r)}>Yes, sent</button><button className={`${s.button} ${s.line}`} disabled={busy} onClick={() => ask(r.id, false)}>No</button></span></div>}
      </li>)}</ul>
      <div className="mt-4 flex flex-wrap items-center gap-4">{any && <button className={s.button} disabled={busy || !chosen.length} onClick={go}>{busy ? 'Sending…' : chosen.length ? `Send ${chosen.length} ${chosen.length === 1 ? 'reminder' : 'reminders'}` : 'Choose who to remind'}</button>}{note && <p role="status" className="font-semibold">{note}</p>}</div>
    </>
  );
}
