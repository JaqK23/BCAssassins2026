// Offline shell only. Game data always comes live from the server.
const C = 'agent-app-v17';
self.addEventListener('install', e => { e.waitUntil(caches.open(C).then(c => c.addAll(['./', 'index.html', 'config.js', 'icon-192.png']))); self.skipWaiting(); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== C).map(k => caches.delete(k))))); self.clients.claim(); });
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET' || u.origin !== location.origin) return;
  // network first, but if the network is slow (over 2.5 s) show the saved copy straight away
  const net = fetch(e.request).then(r => { const copy = r.clone(); caches.open(C).then(c => c.put(e.request, copy)); return r; });
  const slow = new Promise(res => setTimeout(res, 2500)).then(() => caches.match(e.request, { ignoreSearch: true })).then(r => r || net);
  e.respondWith(Promise.race([net.catch(() => caches.match(e.request, { ignoreSearch: true })), slow]));
});
