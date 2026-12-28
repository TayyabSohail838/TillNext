'use client';
import { useEffect, useId, useRef, useState } from 'react';
import s from './dash.module.css';
export function Dialog({ open, onClose, title, children }) {
  const box = useRef(null), id = useId(), pressed = useRef(false);
  useEffect(() => { const d = box.current; if (open && !d.open) d.showModal(); else if (!open && d.open) d.close(); }, [open]);
  // A question can open inside another dialog, so only this one's own events count. The dialog has no padding of its own, so a click on it is a click outside the panel.
  // The press must start there too: selecting text in a field often ends outside.
  return <dialog ref={box} className={s.dialog} aria-labelledby={id} onClose={(e) => { if (e.target === e.currentTarget) onClose(); }} onPointerDown={(e) => { pressed.current = e.target === e.currentTarget; }} onClick={(e) => { if (e.target === e.currentTarget && pressed.current) onClose(); }}>{open && <div className={s.inside}><h2 id={id} dir="auto">{title}</h2>{children}</div>}</dialog>;
}
// A button that asks first. run gets the fields of the form, if there are any.
export default function Ask({ label, className, title, body, yes, danger, run, children }) {
  const [open, setOpen] = useState(false), [busy, setBusy] = useState(false), [error, setError] = useState(null);
  async function go(e) {
    e.preventDefault(); setBusy(true); setError(null);
    try { await run(Object.fromEntries(new FormData(e.currentTarget))); setOpen(false); } catch (x) { setError(x.message); }
    setBusy(false);
  }
  return <><button type="button" className={className} onClick={() => { setError(null); setOpen(true); }}>{label}</button>
    <Dialog open={open} onClose={() => setOpen(false)} title={title}><form onSubmit={go} className={s.form}>{body && <p>{body}</p>}{children}{error && <p role="alert" className={s.error}>{error}</p>}
      <div className={s.actions}><button className={`${s.button} ${danger ? s.danger : ''}`} disabled={busy}>{busy ? 'Working…' : yes}</button><button type="button" className={`${s.button} ${s.quiet}`} onClick={() => setOpen(false)}>Cancel</button></div></form></Dialog></>;
}
