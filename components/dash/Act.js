'use client';
import { useRouter } from 'next/navigation';
import { useRef, useState } from 'react';
import { send, uuid } from '@/components/client.js';
import Ask from './Ask.js';
import s from './dash.module.css';
// One button that saves something, then refreshes the page behind it. With ask, it asks first.
export default function Act({ url, data, withId, ask, onDone, className = `${s.button} ${s.quiet}`, errorClass = s.error, children }) {
  const router = useRouter(), [busy, setBusy] = useState(false), [error, setError] = useState(null), id = useRef(null);
  async function save() { id.current ??= uuid(); await send(url, withId ? { ...data, request_id: id.current } : data); onDone?.(); router.refresh(); }
  if (ask) return <Ask {...ask} label={children} className={className} run={save} />;
  return <><button type="button" className={className} disabled={busy} onClick={async () => { setBusy(true); setError(null); try { await save(); } catch (e) { setError(e.message); } setBusy(false); }}>{children}</button>{error && <span role="alert" className={errorClass}>{error}</span>}</>;
}
