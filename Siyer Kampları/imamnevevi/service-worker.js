const CACHE_NAME = 'imam-nevevi-kampi-v3';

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
    caches
      .open(CACHE_NAME)
      .then((cache) =>
        Promise.allSettled(
          CORE_ASSETS.map((asset) =>
            cache.add(new Request(asset, { cache: 'reload' })).catch(() => {})
          )
        )
      )
      .then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) =>
        Promise.all(keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k)))
      )
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (event) => {
  const { request } = event;
  if (request.method !== 'GET') return;

  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;

  // PDF, HTML, CSS ve JS dosyaları için AĞ ÖNCELİKLİ (güncellemeler anında yansır)
  const isCodeOrDoc =
    request.mode === 'navigate' ||
    url.pathname.endsWith('.html') ||
    url.pathname.endsWith('.css') ||
    url.pathname.endsWith('.js') ||
    url.pathname.endsWith('.pdf') ||
    url.pathname.endsWith('/');

  if (isCodeOrDoc) {
    event.respondWith(
      fetch(request)
        .then((response) => {
          if (response && response.status === 200 && response.type === 'basic' && !url.pathname.endsWith('.pdf')) {
            const copy = response.clone();
            caches.open(CACHE_NAME).then((cache) => cache.put(request, copy));
          }
          return response;
        })
        .catch(() => caches.match(request).then((cached) => cached || caches.match('./index.html')))
    );
    return;
  }

  // Görseller ve ikonlar için önbellek öncelikli
  event.respondWith(
    caches.match(request).then((cached) => {
      if (cached) return cached;
      return fetch(request).then((response) => {
        if (response && response.status === 200 && response.type === 'basic') {
          const copy = response.clone();
          caches.open(CACHE_NAME).then((cache) => cache.put(request, copy));
        }
        return response;
      });
    })
  );
});
