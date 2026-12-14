const CACHE_NAME = 'sahabenin-ramazanlari-cache-v3';
const CORE_ASSETS = [
  './',
  './index.html',
  './manifest.webmanifest?v=1.1',
  './assets/images/logo.png',
  './assets/icons/icon-192.png',
  './assets/icons/icon-512.png',
  './css/variables.css?v=1.1',
  './css/themes.css?v=1.1',
  './css/main.css?v=1.1',
  './css/components.css?v=1.1',
  './css/pages.css?v=1.1',
  './css/responsive.css?v=1.1',
  './js/app.js?v=1.1',
  './js/episodes.js',
  './data/categories.js',
  './data/episodes.js',
  './data/episode-summaries.js',
  './data/episode-summaries-1.js',
  './data/episode-summaries-2.js',
  './data/episode-summaries-3.js'
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(CORE_ASSETS)).catch(() => {})
  );
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k)))
    )
  );
  self.clients.claim();
});

// Network-First: Her zaman güncel sürümü sunucudan alır, çevrimdışıyken önbelleğe döner
self.addEventListener('fetch', (event) => {
  if (event.request.method !== 'GET') return;
  const url = new URL(event.request.url);
  if (url.origin !== self.location.origin) return;

  event.respondWith(
    fetch(event.request)
      .then((response) => {
        if (response && response.status === 200) {
          const copy = response.clone();
          caches.open(CACHE_NAME).then((cache) => cache.put(event.request, copy));
        }
        return response;
      })
      .catch(() => caches.match(event.request).then((cached) => cached || caches.match('./index.html')))
  );
});
