// Brine team alerts. Shows the push the server sends for a new booking or WhatsApp message and keeps the
// number on the app icon. No caching: the app always loads fresh.
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', e => e.waitUntil(self.clients.claim()));

self.addEventListener('push', e => {
  let d = {};
  try { d = e.data ? e.data.json() : {}; } catch (_) { d = { title: 'Brine', body: e.data ? e.data.text() : '' }; }
  e.waitUntil((async () => {
    const n = Number(d.badge);
    if (Number.isFinite(n) && self.navigator && 'setAppBadge' in self.navigator) {
      try { n > 0 ? await self.navigator.setAppBadge(n) : await self.navigator.clearAppBadge(); } catch (_) {}
    }
    await self.registration.showNotification(d.title || 'Brine', {
      body: d.body || '', tag: d.tag || undefined, renotify: !!d.tag,
      icon: '/icon-192.png', badge: '/favicon-32.png', data: { url: d.url || '/' }
    });
  })());
});

self.addEventListener('notificationclick', e => {
  e.notification.close();
  const url = new URL((e.notification.data && e.notification.data.url) || '/', self.location.origin).href;
  e.waitUntil((async () => {
    const wins = await self.clients.matchAll({ type: 'window', includeUncontrolled: true });
    for (const w of wins) {
      if (new URL(w.url).origin === self.location.origin) {
        try { await w.focus(); } catch (_) {}
        w.postMessage({ type: 'brine-open', url });
        return;
      }
    }
    await self.clients.openWindow(url);
  })());
});
