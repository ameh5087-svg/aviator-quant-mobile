/* Offline support. App files: network first, cache fallback (so updates arrive).
   OCR engine/model files (large, never change): cache first, filled on first use. */
const VERSION = 'aqt-v1';
const SHELL = ['./', 'index.html', 'styles.css', 'mobile.css', 'mobile.js', 'core.js', 'protocol.js', 'series.js', 'edge.js', 'chart.js', 'app.js',
  'manifest.webmanifest', 'icons/icon-192.png', 'icons/icon-512.png', 'ocr/tesseract.min.js', 'ocr/worker.min.js'];

self.addEventListener('install', event => {
  event.waitUntil(caches.open(VERSION).then(cache => cache.addAll(SHELL)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', event => {
  event.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(k => k !== VERSION).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', event => {
  const request = event.request, url = new URL(request.url);
  if (request.method !== 'GET' || url.origin !== self.location.origin) return;
  const heavy = url.pathname.includes('/ocr/');
  event.respondWith((async () => {
    const cache = await caches.open(VERSION);
    if (heavy) {
      const hit = await cache.match(request); if (hit) return hit;
      const res = await fetch(request); if (res.ok) cache.put(request, res.clone()); return res;
    }
    try { const res = await fetch(request); if (res.ok) cache.put(request, res.clone()); return res; }
    catch (error) { const hit = await cache.match(request, { ignoreSearch: true }); if (hit) return hit; if (request.mode === 'navigate') return cache.match('index.html'); throw error; }
  })());
});
