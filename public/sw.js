const CACHE_NAME = 'neatlist-pwa-v1';

self.addEventListener('install', (event) => {
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  event.waitUntil(self.clients.claim());
});

self.addEventListener('fetch', (event) => {
  // Network-first passthrough so updates always load fresh
  event.respondWith(
    fetch(event.request).catch(() => caches.match(event.request))
  );
});
