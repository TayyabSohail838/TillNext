'use client';
import { useCallback, useEffect, useRef, useState } from 'react';
import jsQR from 'jsqr';
import { send, uuid } from '@/components/client.js';
import { Top } from '@/components/dash/Top.js';
import { Dots } from '@/components/dash/Dots.js';
import NewPhone from '@/components/dash/NewPhone.js';
import s from '@/components/dash/dash.module.css';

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
    navigator.mediaDevices.getUserMedia({ video: { facingMode: 'environment' } }).then(async (live) => {
      stream = live; if (stop) return live.getTracks().forEach((t) => t.stop());
      video.current.srcObject = live; await video.current.play().catch(() => {}); setCamera('on'); look();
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

  if (step.at === 'done') return (
    <div className={s.result} data-done style={{ '--c': `var(--${step.kind === 'redeem' || step.card.full ? 'yellow' : 'mint'})` }} role="status">
      <h1>{step.kind === 'redeem' ? 'Reward given' : 'Stamp added'}</h1>
      <p className="mt-2 text-lg" dir="auto">{step.card.name}</p><p className={s.score}>{step.card.count} / {step.card.needed}</p>
      {(step.kind === 'redeem' || step.card.full) && <p className="text-lg">{step.kind === 'redeem' ? 'A new card has started.' : <>Card full. Reward: <strong>{step.card.reward}</strong></>}</p>}
      <button className={`${s.button} ${s.dark} ${s.big} mt-6`} onClick={again}>Scan next card</button>
    </div>);
  if (step.at === 'asked') return <div className={s.result} style={{ '--c': 'var(--lilac)', '--on': 'var(--ink)' }} role="status"><h1>Sent to the owner</h1><p className="mt-3">The stamp is added to <span dir="auto">{step.card.name}</span>’s card when the owner approves it.</p><button className={`${s.button} ${s.dark} ${s.big} mt-6`} onClick={again}>Scan next card</button></div>;
  if (step.at === 'card') return (
    <div className={s.result}>
      <h1 dir="auto">{step.card.name}</h1>
      <p className={s.score}>{step.card.count} / {step.card.needed}</p><Dots count={step.card.count} needed={step.card.needed} />
      {step.card.full && <p className="mt-3 text-lg">Card full. Reward: <strong>{step.card.reward}</strong></p>}
      {step.repeat && <p role="alert" className="mt-3 font-semibold">{step.repeat} {owner ? '' : 'The owner must approve another one.'}</p>}
      {error && <p role="alert" className={`${s.error} mt-3`}>{error}</p>}
      <div className="mt-6 grid gap-3">
        {step.repeat ? <button className={`${s.button} ${s.big}`} disabled={busy} onClick={repeat}>{owner ? 'Approve and stamp' : 'Ask the owner'}</button>
          : step.card.full ? <button className={`${s.button} ${s.big}`} disabled={busy} onClick={() => act('redeem')}>{busy ? 'Saving…' : 'Redeem'}</button>
            : <button className={`${s.button} ${s.big}`} disabled={busy} onClick={() => act('stamp')}>{busy ? 'Saving…' : 'Confirm stamp'}</button>}
        <button className={`${s.button} ${s.quiet}`} disabled={busy} onClick={again}>Cancel</button>
      </div>
    </div>);
  return (
    <><Top title="Scan a card" of="scan" colour="pink" />
    <div className={s.scan}>
      <div><div className={s.camera}>
        {scanning && camera !== 'insecure' && camera !== 'missing' && camera !== 'blocked' && <video ref={video} muted playsInline />}
        <div className={s.aim} />
        {(camera !== 'on' || step.paused) && <div className={s.say} role={step.paused ? 'alert' : undefined}>
          <p>{step.paused ? error : { starting: 'Starting the camera…', blocked: 'The camera is blocked. Allow it in your browser settings, or find the customer by name.', missing: 'No camera found. Find the customer by name.', insecure: 'The camera only works on a secure (https) address. Find the customer by name.', on: '' }[camera]}</p>
          {step.paused && <button className={s.button} onClick={again}>Scan again</button>}</div>}
      </div><p className={`${s.soft} mt-3`}>Point at the code on the customer’s card.</p></div>
      <div className={s.stack}><form onSubmit={find} className={s.panel}><label className={s.field} htmlFor="q">Or find by phone number or name</label>
        <div className="mt-2 flex gap-2"><input id="q" type="search" className={s.input} value={q} onChange={(e) => setQ(e.target.value)} minLength={3} required autoComplete="off" spellCheck={false} enterKeyHint="search" placeholder="Last 4 digits, or a name" /><button className={`${s.button} min-h-12`}>Find</button></div>
        {error && !step.paused && <p role="alert" className={`${s.error} mt-3`}>{error}</p>}</form>
        {found && (found.length === 0 ? <p className={s.empty} role="status">Nobody found. They can scan the counter code to get a card.</p>
          : <ul className={s.list}>{found.map((c) => <li key={c.id}><div className={s.who}><b dir="auto">{c.name}</b><span>{c.phone}, {c.count} / {c.needed} stamps</span></div>
            <div className="flex gap-2"><NewPhone card={c} className={`${s.button} ${s.quiet}`} onDone={again} /><button className={s.button} disabled={busy} onClick={() => open(c.token)}>Open</button></div></li>)}</ul>)}</div>
    </div></>
  );
}
