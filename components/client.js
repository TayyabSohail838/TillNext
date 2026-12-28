'use client';
export async function send(url, data, method = 'POST') {
  let r;
  try { r = await fetch(url, { method, headers: { 'content-type': 'application/json' }, body: method === 'GET' ? undefined : JSON.stringify(data ?? {}) }); }
  catch { throw Object.assign(new Error('No internet. Check the connection and try again.'), { code: 'offline' }); }
  const j = await r.json().catch(() => ({}));
  // The session ended: no button on this page can work any more.
  if (r.status === 401 && !url.startsWith('/api/auth/sign-in')) location.href = '/login?ended';
  if (!r.ok) throw Object.assign(new Error(j.message ?? 'That did not go through. Try again.'), { code: j.error, data: j });
  return j;
}
// crypto.randomUUID is missing on plain http pages, which a Wi-Fi demo uses.
export function uuid() {
  const b = crypto.getRandomValues(new Uint8Array(16));
  b[6] = (b[6] & 15) | 64; b[8] = (b[8] & 63) | 128;
  const h = [...b].map((x) => x.toString(16).padStart(2, '0')).join('');
  return `${h.slice(0, 8)}-${h.slice(8, 12)}-${h.slice(12, 16)}-${h.slice(16, 20)}-${h.slice(20)}`;
}
