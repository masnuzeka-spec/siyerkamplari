const CACHE_NAME = 'siyerusulu-v2';
const ASSETS = [
  './',
  './index.html',
  './manifest.webmanifest',
  './css/variables.css',
  './css/themes.css',
  './css/main.css',
  './css/components.css',
  './css/pages.css',
  './css/responsive.css',
  './js/app.js',
  './js/storage.js',
  './js/utils.js',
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
  './assets/images/og-cover.png',
  './assets/icons/icon-192.png',
  './assets/icons/icon-512.png',
  './assets/icons/apple-touch-icon.png',
  './assets/icons/favicon-32.png'
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(ASSETS)).then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(keys.filter((key) => key !== CACHE_NAME).map((key) => caches.delete(key)))
    ).then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (event) => {
  if (event.request.method !== 'GET') return;
  const url = new URL(event.request.url);
  if (url.origin !== self.location.origin) return;

  event.respondWith(
    caches.match(event.request).then((cached) => {
      const fetchPromise = fetch(event.request)
        .then((response) => {
          if (response && response.status === 200 && response.type === 'basic') {
            const copy = response.clone();
            caches.open(CACHE_NAME).then((cache) => cache.put(event.request, copy));
          }
          return response;
        })
        .catch(() => cached);
      return cached || fetchPromise;
    })
  );
});
