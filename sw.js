// Ma BDthèque — mise en cache pour fonctionner hors ligne
const VERSION = 'bdtheque-v4';
const FILES = [
  './', 'index.html', 'manifest.webmanifest',
  'icon-192.png', 'icon-512.png', 'apple-touch-icon.png',
  'pdf.min.js', 'pdf.worker.min.js', 'jszip.min.js', 'avifworker.js', 'avif_enc.wasm',
  'cinzel-latin-500-normal.woff2', 'cinzel-latin-700-normal.woff2',
  'cormorant-garamond-latin-500-normal.woff2', 'cormorant-garamond-latin-600-normal.woff2',
  'cormorant-garamond-latin-700-normal.woff2', 'cormorant-garamond-latin-500-italic.woff2'
];
self.addEventListener('install', e => {
  e.waitUntil(caches.open(VERSION).then(c => c.addAll(FILES)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== VERSION).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET') return;
  const isPage = e.request.mode === 'navigate';
  e.respondWith((async () => {
    const c = await caches.open(VERSION);
    if (isPage) {
      // Page : réseau d'abord (pour recevoir les mises à jour), cache si hors ligne
      try { const r = await fetch(e.request); c.put('index.html', r.clone()); return r; }
      catch (err) { return (await c.match('index.html')) || Response.error(); }
    }
    const hit = await c.match(e.request, { ignoreSearch: true });
    if (hit) return hit;
    try { const r = await fetch(e.request); if (r.ok && new URL(e.request.url).origin === location.origin) c.put(e.request, r.clone()); return r; }
    catch (err) { return Response.error(); }
  })());
});
