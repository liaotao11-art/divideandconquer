// Divide & Conquer service worker.  Cache-first for the game, its manifest and its icons.
// Bump CACHE_VERSION whenever the shipped assets change; old caches are cleared on activate.
const CACHE_VERSION = 'dc-v1-2026-12-24';
const PRECACHE = [
  './',
  './divide-and-conquer.html',
  './manifest.webmanifest',
  './pwa/icons/icon-192.png',
  './pwa/icons/icon-512.png',
  './pwa/icons/apple-touch-icon.png',
  './pwa/icons/favicon-32.png'
];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE_VERSION).then(c => c.addAll(PRECACHE)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', e => {
  e.waitUntil(
    caches.keys().then(keys => Promise.all(keys.filter(k => k !== CACHE_VERSION).map(k => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

// Cache-first for everything under the SW's scope.  Network requests update the cache quietly
// so the next open serves the newer file; a failed network falls back to what's cached.
self.addEventListener('fetch', e => {
  const req = e.request;
  if(req.method !== 'GET') return;
  const url = new URL(req.url);
  if(url.origin !== self.location.origin) return;
  e.respondWith(
    caches.match(req).then(hit => {
      const fetchAndUpdate = fetch(req).then(res => {
        if(res && res.status === 200 && res.type === 'basic'){
          const copy = res.clone();
          caches.open(CACHE_VERSION).then(c => c.put(req, copy));
        }
        return res;
      }).catch(() => hit);
      return hit || fetchAndUpdate;
    })
  );
});
