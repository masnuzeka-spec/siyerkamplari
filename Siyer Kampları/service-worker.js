// Siyer Kampları Ana Portal — Hafif & Ağ Öncelikli Service Worker (PWA + OneSignal Uyumlu)

try {
  importScripts("https://cdn.onesignal.com/sdks/web/v16/OneSignalSDK.sw.js");
} catch (err) {
  // OneSignal yüklenemezse PWA normal çalışmaya devam eder
}

const CACHE_NAME = "siyer-kamplari-portal-v1";
const PORTAL_ASSETS = [
  "/",
  "/index.html",
  "/manifest.json",
  "/404.html",
  "/icon-192.png",
  "/icon-512.png"
];

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches
      .open(CACHE_NAME)
      .then((cache) =>
        Promise.allSettled(
          PORTAL_ASSETS.map((url) =>
            cache.add(new Request(url, { cache: "reload" })).catch(() => {})
          )
        )
      )
      .then(() => self.skipWaiting())
  );
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) =>
        Promise.all(
          keys
            .filter((k) => k.startsWith("siyer-kamplari-portal-") && k !== CACHE_NAME)
            .map((k) => caches.delete(k))
        )
      )
      .then(() => self.clients.claim())
  );
});

self.addEventListener("fetch", (event) => {
  const { request } = event;
  if (request.method !== "GET") return;

  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;

  // Sadece ana portalın kendi dosyalarını yakala; alt çalışmalara (/imamnevevi/, /siyerusulu/ vb.) hiç dokunma
  const isRootPage = url.pathname === "/" || url.pathname === "/index.html";
  const isPortalAsset =
    url.pathname === "/manifest.json" ||
    url.pathname.startsWith("/logos/") ||
    url.pathname.startsWith("/icon-") ||
    url.pathname === "/apple-touch-icon.png";

  if (!isRootPage && !isPortalAsset) return;

  // Ağ öncelikli: Her zaman en güncel sürümü çeker, internet yoksa önbellekten açar
  event.respondWith(
    fetch(request)
      .then((response) => {
        if (response && response.status === 200 && response.type === "basic") {
          const copy = response.clone();
          caches.open(CACHE_NAME).then((cache) => cache.put(request, copy));
        }
        return response;
      })
      .catch(() => caches.match(request).then((cached) => cached || caches.match("/index.html")))
  );
});