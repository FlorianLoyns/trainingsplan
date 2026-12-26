const PREFIX = 'trainingsplan-';
const CACHE_NAME = PREFIX + 'v3';
const ASSETS = ['./', './index.html', './inter.woff2', './manifest.json', './icon.svg', './icons/icon-180.png', './icons/icon-192.png', './icons/icon-512.png', './icons/icon-maskable-512.png'];

self.addEventListener('install', (event) => {
  event.waitUntil(caches.open(CACHE_NAME).then((cache) => cache.addAll(ASSETS)));
  self.skipWaiting();
});

// Nur eigene alte Speicher löschen, nicht die der anderen Apps auf derselben Domain
self.addEventListener('activate', (event) => {
  event.waitUntil(caches.keys().then((keys) => Promise.all(keys.filter((k) => k.startsWith(PREFIX) && k !== CACHE_NAME).map((k) => caches.delete(k)))));
  self.clients.claim();
});

// Zuerst aus dem Speicher (schlechter Empfang im Studio), im Hintergrund auffrischen
self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (req.method !== 'GET' || new URL(req.url).origin !== location.origin) return;
  event.respondWith(caches.open(CACHE_NAME).then((cache) => cache.match(req, { ignoreSearch: true }).then((da) => {
    const neu = fetch(req).then((res) => { if (res.ok) cache.put(req, res.clone()); return res; });
    if (da) { event.waitUntil(neu.catch(() => {})); return da; }
    return neu;
  })));
});
