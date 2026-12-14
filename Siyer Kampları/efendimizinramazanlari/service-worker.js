const CACHE_NAME = 'efendimizin-ramazanlari-cache-v2';
const CORE_ASSETS = [
  './',
  './index.html',
  './manifest.webmanifest?v=1.0',
  './css/variables.css?v=1.0',
  './css/themes.css?v=1.0',
  './css/main.css?v=1.0',
  './css/components.css?v=1.0',
  './css/pages.css?v=1.0',
  './css/responsive.css?v=1.0',
  './js/app.js?v=1.0',
  './js/utils.js',
  './js/storage.js',
  './js/layout.js',
  './js/home.js',
  './js/episodes.js',
  './js/quiz.js',
  './js/game.js',
  './js/favorites.js',
  './js/sharing.js',
  './data/app-settings.js',
  './data/app-content.js',
  './data/categories.js',
  './data/episodes.js',
  './data/episodes-part1.js',
  './data/episodes-part2.js',
  './data/episodes-part3.js',
  './data/episode-summaries.js',
  './data/episode-summaries-1.js',
  './data/episode-summaries-2.js',
  './data/episode-summaries-3.js',
  './assets/images/logo.png',
  './assets/icons/icon-192.png',
  './assets/icons/icon-512.png'
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(CORE_ASSETS)).then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k)))
    ).then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (event) => {
  if (event.request.method !== 'GET') return;
  const url = new URL(event.request.url);
  if (url.origin !== self.location.origin) return;

  event.respondWith(
    caches.match(event.request).then((cached) => {
      const networkFetch = fetch(event.request)
        .then((response) => {
          if (response && response.status === 200) {
            const copy = response.clone();
            caches.open(CACHE_NAME).then((cache) => cache.put(event.request, copy));
          }
          return response;
        })
        .catch(() => cached);
      return cached || networkFetch;
    })
  );
});
