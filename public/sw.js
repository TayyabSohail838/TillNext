// Shows reminders, and keeps the last copy of a card for when there is no internet.
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', (e) => e.waitUntil(self.clients.claim()));
self.addEventListener('push', (e) => {
  const d = e.data?.json() ?? {};
  e.waitUntil(self.registration.showNotification(d.title ?? 'Your card', { body: d.body, dir: d.dir, data: { url: d.url } }));
});
self.addEventListener('notificationclick', (e) => { e.notification.close(); e.waitUntil(self.clients.openWindow(e.notification.data?.url ?? '/')); });
self.addEventListener('fetch', (e) => {
  const u = new URL(e.request.url);
  const page = e.request.mode === 'navigate' && u.pathname.startsWith('/c/'), asset = u.origin === location.origin && u.pathname.startsWith('/_next/static/');
  if (e.request.method !== 'GET' || (!page && !asset)) return;
  e.respondWith((async () => {
    const cache = await caches.open('card-1');
    try { const r = await fetch(e.request); if (r.ok) await cache.put(e.request, r.clone()); else if (page && r.status === 404) await cache.delete(e.request, { ignoreSearch: true }); return r; }
    catch (err) { const hit = await cache.match(e.request, { ignoreSearch: page }); if (hit) return hit; throw err; }
  })());
});
