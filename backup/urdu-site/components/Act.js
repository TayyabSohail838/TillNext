'use client';
import { useRouter } from 'next/navigation';
import { useRef, useState } from 'react';
import { send, uuid } from './client.js';
// One button that saves something, then refreshes the page behind it.
export default function Act({ url, data, withId, ask, className = 'btn btn-quiet', children }) {
  const router = useRouter(), [busy, setBusy] = useState(false), [error, setError] = useState(null), id = useRef(null);
  return <span className="inline-flex flex-col items-start gap-1"><button className={className} disabled={busy} onClick={async () => {
    if (ask && !confirm(ask)) return;
    setBusy(true); setError(null); id.current ??= uuid();
    try { await send(url, withId ? { ...data, request_id: id.current } : data); router.refresh(); } catch (e) { setError(e.message); }
    setBusy(false);
  }}>{children}</button>{error && <span role="alert" className="err text-sm">{error}</span>}</span>;
}
