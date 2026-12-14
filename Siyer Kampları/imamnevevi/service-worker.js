const CACHE_NAME = 'imam-nevevi-kampi-v2';

const CORE_ASSETS = [
  './',
  './index.html',
  './manifest.webmanifest',
  './css/variables.css',
  './css/themes.css',
  './css/main.css',
  './css/components.css',
  './css/pages.css',
  './css/responsive.css',
  './data/app-settings.js',
  './data/app-content.js',
  './data/categories.js',
  './data/episodes-part1.js',
  './data/episodes-part2.js',
  './data/episodes-part3.js',
  './data/episode-summaries-1.js',
  './data/episode-summaries-2.js',
  './data/episode-summaries-3.js',
  './data/episode-summaries.js',
  './data/episodes.js',
  './js/utils.js',
  './js/storage.js',
  './js/layout.js',
  './js/sharing.js',
  './js/home.js',
  './js/episodes.js',
  './js/reading.js',
  './js/quiz.js',
  './js/game.js',
  './js/favorites.js',
  './js/app.js',
  './assets/icons/favicon-32.png',
  './assets/icons/apple-touch-icon.png',
  './assets/icons/icon-192.png',
  './assets/icons/icon-512.png',
  './assets/images/logo.png',
  './assets/images/og-cover.png'
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(CORE_ASSETS)).then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (event) => {
  const { request } = event;
  if (request.method !== 'GET') return;

  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;

  // Büyük PDF dosyası için doğrudan ağ öncelikli
  if (url.pathname.endsWith('.pdf')) {
    event.respondWith(fetch(request).catch(() => caches.match(request)));
    return;
  }

  event.respondWith(
    caches.match(request).then((cached) => {
      if (cached) return cached;
      return fetch(request)
        .then((response) => {
          if (response && response.status === 200 && response.type === 'basic') {
            const copy = response.clone();
            caches.open(CACHE_NAME).then((cache) => cache.put(request, copy));
          }
          return response;
        })
        .catch(() => caches.match('./index.html'));
    })
  );
});
