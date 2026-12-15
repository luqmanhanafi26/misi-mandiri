/* sw.js — Service Worker Misi Mandiri PWA (/gas-pwa-github + /gas-scale-turbo2 §4.7)
   Aset statis: cache-dulu + segarkan di latar. API GAS tidak pernah di-cache oleh SW. */
const CACHE_NAME = 'misimandiri-pwa-v1.0.0';
const STATIC_ASSETS = [
  './',
  './index.html',
  './manifest.json',
  './icon-192.png',
  './icon-512.png',
  './css/style.css',
  './js/config.js',
  './js/core.js',
  './js/demo.js',
  './js/ai-setup.js',
  './js/child-views.js',
  './js/mama-views.js',
  './js/owner-views.js'
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(STATIC_ASSETS)).catch(() => {})
  );
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) => Promise.all(
      keys.map((key) => (key !== CACHE_NAME ? caches.delete(key) : null))
    ))
  );
  self.clients.claim();
});

self.addEventListener('fetch', (event) => {
  const url = new URL(event.request.url);
  // Permintaan ke Google Apps Script atau metode non-GET tidak pernah di-cache SW
  if (event.request.method !== 'GET' || url.origin.includes('script.google.com') || url.origin.includes('script.googleusercontent.com')) {
    return;
  }
  // Navigasi HTML: network-first dengan fallback cache offline
  if (event.request.mode === 'navigate') {
    event.respondWith(
      fetch(event.request).then((res) => {
        const clone = res.clone();
        caches.open(CACHE_NAME).then((c) => c.put(event.request, clone));
        return res;
      }).catch(() => caches.match('./index.html'))
    );
    return;
  }
  // Aset statis: cache-first + stale-while-revalidate di latar
  event.respondWith(
    caches.match(event.request).then((cached) => {
      const fetched = fetch(event.request).then((res) => {
        if (res && res.status === 200) {
          const clone = res.clone();
          caches.open(CACHE_NAME).then((c) => c.put(event.request, clone));
        }
        return res;
      }).catch(() => cached);
      return cached || fetched;
    })
  );
});
