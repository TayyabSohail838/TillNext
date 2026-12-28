'use client';
import { useCallback, useEffect, useRef, useState } from 'react';
import jsQR from 'jsqr';
import { send, uuid } from '@/components/client.js';

export default function Scanner({ owner }) {
  const [step, setStep] = useState({ at: 'scan' }), [camera, setCamera] = useState('starting'), [busy, setBusy] = useState(false), [error, setError] = useState(null);
  const [q, setQ] = useState(''), [found, setFound] = useState(null), video = useRef(null);
  const again = useCallback(() => { setStep({ at: 'scan' }); setError(null); setQ(''); setFound(null); }, []);

  const open = useCallback(async (token) => {
    setBusy(true); setError(null);
    // One id per card opened: however often Confirm is tapped, one stamp is added.
    try { const { card } = await send(`/api/cards/${encodeURIComponent(token)}`, null, 'GET'); setStep({ at: 'card', token, card, request: uuid() }); }
    catch (e) { setError(e.message); setStep({ at: 'scan', paused: true }); }
    setBusy(false);
  }, []);

  const scanning = step.at === 'scan' && !step.paused;
  useEffect(() => {
    if (!scanning) return;
    if (!navigator.mediaDevices?.getUserMedia) { setCamera('insecure'); return; }
    let stream, timer, stop = false;
    const canvas = document.createElement('canvas'), ctx = canvas.getContext('2d', { willReadFrequently: true });
    const look = () => {
      const v = video.current;
      if (stop) return;
      if (v?.videoWidth) {
        canvas.width = 480; canvas.height = Math.round(480 * v.videoHeight / v.videoWidth);
        ctx.drawImage(v, 0, 0, canvas.width, canvas.height);
        const hit = jsQR(ctx.getImageData(0, 0, canvas.width, canvas.height).data, canvas.width, canvas.height, { inversionAttempts: 'dontInvert' })?.data;
        if (hit) { stop = true; navigator.vibrate?.(40); if (hit.startsWith('TN1:')) open(hit.slice(4)); else { setError('That code is not a stamp card. Ask the customer to open their card.'); setStep({ at: 'scan', paused: true }); } return; }
      }
      timer = setTimeout(look, 120);
    };
    navigator.mediaDevices.getUserMedia({ video: { facingMode: 'environment' } }).then(async (s) => {
      stream = s; if (stop) return s.getTracks().forEach((t) => t.stop());
      video.current.srcObject = s; await video.current.play().catch(() => {}); setCamera('on'); look();
    }).catch((e) => setCamera(e.name === 'NotAllowedError' ? 'blocked' : 'missing'));
    return () => { stop = true; clearTimeout(timer); stream?.getTracks().forEach((t) => t.stop()); };
  }, [scanning, open]);

  useEffect(() => { if (step.at !== 'done') return; const t = setTimeout(again, 3500); return () => clearTimeout(t); }, [step.at, again]);

  async function act(kind) {
    setBusy(true); setError(null);
    try { const { card } = await send(`/api/cards/${step.token}/${kind}`, { request_id: step.request }); setStep({ at: 'done', card, kind }); }
    catch (e) { if (e.code === 'repeat_limit') setStep({ ...step, repeat: e.message }); else setError(e.code === 'offline' ? 'No internet. Nothing is lost: tap again when you are back online, it will only count once.' : e.message); }
    setBusy(false);
  }
  async function repeat() {
    setBusy(true); setError(null);
    try {
      const { id } = await send(`/api/cards/${step.token}/approval`);
      if (owner) { const { card } = await send(`/api/approvals/${id}`, { approve: true }); setStep({ at: 'done', card, kind: 'stamp' }); } else setStep({ at: 'asked', card: step.card });
    } catch (e) { setError(e.message); }
    setBusy(false);
  }
  async function find(e) {
    e.preventDefault(); setError(null);
    try { setFound((await send(`/api/cards/search?q=${encodeURIComponent(q)}`, null, 'GET')).cards); } catch (x) { setError(x.message); }
  }
  async function recover(c) {
    if (!confirm(`Make a new card for ${c.name}? The old one stops working. WhatsApp opens so you can send the new link to the number on file.`)) return;
    const w = window.open('', '_blank');
    try { const { url } = await send(`/api/members/${c.id}`, { action: 'recover' }); if (w) w.location = url; else location.href = url; again(); } catch (x) { w?.close(); setError(x.message); }
  }

  if (step.at === 'done') return (
    <div className="panel bg-till text-center text-white" role="status">
      <p className="text-3xl font-display font-bold">{step.kind === 'redeem' ? 'Reward given' : 'Stamp added'}</p>
      <p className="mt-2 text-lg" dir="auto">{step.card.name}</p><p className="mt-4 font-display text-6xl font-bold tabular-nums">{step.card.count} / {step.card.needed}</p>
      <p className="mt-3">{step.kind === 'redeem' ? 'A new card has started.' : step.card.full ? `Card full. Reward: ${step.card.reward}` : ''}</p>
      <button className="btn btn-genda mt-6 w-full" onClick={again}>Scan next card</button>
    </div>);
  if (step.at === 'asked') return <div className="panel" role="status"><h1>Sent to the owner</h1><p className="mt-2 text-mute">The stamp is added to <span dir="auto">{step.card.name}</span>’s card when the owner approves it.</p><button className="btn mt-5 w-full" onClick={again}>Scan next card</button></div>;
  if (step.at === 'card') return (
    <div className="panel">
      <p className="text-mute">Customer</p><h1 dir="auto">{step.card.name}</h1>
      <p className="mt-4 font-display text-6xl font-bold tabular-nums text-till">{step.card.count} / {step.card.needed}</p>
      {step.card.full && <p className="mt-3 text-lg">Card full. Reward: <strong>{step.card.reward}</strong></p>}
      {step.repeat && <p role="alert" className="mt-3 font-semibold">{step.repeat} {owner ? '' : 'The owner must approve another one.'}</p>}
      {error && <p role="alert" className="err mt-3">{error}</p>}
      <div className="mt-6 grid gap-3">
        {step.repeat ? <button className="btn min-h-16 text-xl" disabled={busy} onClick={repeat}>{owner ? 'Approve and stamp' : 'Ask the owner'}</button>
          : step.card.full ? <button className="btn btn-genda min-h-16 text-xl" disabled={busy} onClick={() => act('redeem')}>Redeem</button>
            : <button className="btn min-h-16 text-xl" disabled={busy} onClick={() => act('stamp')}>{busy ? 'Saving…' : 'Confirm stamp'}</button>}
        <button className="btn btn-quiet" disabled={busy} onClick={again}>Cancel</button>
      </div>
    </div>);
  return (
    <div>
      <div className="relative aspect-square overflow-hidden rounded-2xl bg-till-deep text-white">
        {scanning && camera !== 'insecure' && camera !== 'missing' && camera !== 'blocked' && <video ref={video} muted playsInline className="size-full object-cover" />}
        <div className="pointer-events-none absolute inset-[16%] rounded-2xl border-4 border-genda/90" />
        {(camera !== 'on' || step.paused) && <div className="absolute inset-0 grid place-content-center gap-4 bg-till-deep/85 p-8 text-center" role={step.paused ? 'alert' : undefined}>
          <p>{step.paused ? error : { starting: 'Starting the camera…', blocked: 'The camera is blocked. Allow it in your browser settings, or find the customer below.', missing: 'No camera found. Find the customer below.', insecure: 'The camera only works on a secure (https) address. Find the customer below.', on: '' }[camera]}</p>
          {step.paused && <button className="btn btn-genda" onClick={again}>Scan again</button>}</div>}
      </div>
      <p className="mt-3 text-center text-mute">Point at the code on the customer’s card.</p>
      <form onSubmit={find} className="mt-6"><label className="font-semibold" htmlFor="q">Or find by phone number or name</label>
        <div className="mt-1 flex gap-2"><input id="q" className="field" value={q} onChange={(e) => setQ(e.target.value)} minLength={3} required placeholder="Last 4 digits, or a name" /><button className="btn">Find</button></div></form>
      {error && !step.paused && <p role="alert" className="err mt-3">{error}</p>}
      {found && <ul className="panel mt-4 divide-y divide-line !p-0">{found.length === 0 && <li className="p-4 text-mute">Nobody found. They can scan the counter code to get a card.</li>}
        {found.map((c) => <li key={c.id} className="flex items-center justify-between gap-3 p-3"><div className="min-w-0"><p className="truncate font-semibold" dir="auto">{c.name}</p><p className="text-mute tabular-nums">{c.phone} · {c.count} / {c.needed}</p></div>
          <div className="flex shrink-0 gap-2"><button className="btn btn-quiet" onClick={() => recover(c)}>New phone</button><button className="btn" disabled={busy} onClick={() => open(c.token)}>Open</button></div></li>)}</ul>}
    </div>
  );
}
