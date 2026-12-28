'use client';
import { useRouter } from 'next/navigation';
import { useEffect, useSyncExternalStore } from 'react';
// The stamps that wait for the owner. One check every 8 seconds is shared by the menu and the overview, and it rests while the page is hidden.
let ids = null, timer;
const told = new Set(), tell = (next) => { if (next !== ids) { ids = next; told.forEach((f) => f()); } };
async function look() {
  if (document.hidden) return;
  try { const r = await fetch('/api/approvals', { cache: 'no-store' }); if (r.ok) tell((await r.json()).ids.join()); } catch { /* offline: the next check tries again */ }
}
function listen(f) {
  told.add(f);
  if (told.size === 1) { look(); timer = setInterval(look, 8000); document.addEventListener('visibilitychange', look); }
  return () => { told.delete(f); if (!told.size) { clearInterval(timer); document.removeEventListener('visibilitychange', look); } };
}
const quiet = () => () => {};
const useIds = (on) => useSyncExternalStore(on ? listen : quiet, () => (on ? ids : null), () => null);
export const useWaiting = (owner) => { const now = useIds(owner); return now ? now.split(',').length : 0; };
// Reloads the overview when a request arrives or is answered somewhere else.
export function Fresh({ shown }) {
  const router = useRouter(), now = useIds(true);
  useEffect(() => tell(shown), [shown]);
  useEffect(() => { if (now !== null && now !== shown) router.refresh(); }, [now]); // eslint-disable-line react-hooks/exhaustive-deps
  return <p role="status" className="sr-only">{shown ? `Stamps that need your yes: ${shown.split(',').length}` : ''}</p>;
}
