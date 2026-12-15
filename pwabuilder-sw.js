// DigimonClassManagement Service Worker v4 — Network-First No-Cache HTML
const CACHE = "pwabuilder-page-v4";
const STATIC_ICONS = [
  './manifest.json',
  './manifest.webmanifest',
  './icon-192.png',
  './icon-512.png'
];

self.addEventListener("message", (event) => {
  if (event.data && event.data.type === "SKIP_WAITING") {
    self.skipWaiting();
  }
});

// 立即接管，不再預先快取 index.html 避免 iPad / 手機卡在舊版
self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE).then((cache) => cache.addAll(STATIC_ICONS).catch(() => {}))
  );
  self.skipWaiting();
});

// 徹底清除舊版 pwabuilder-page-v1/v2/v3 快取並即時接管所有分頁
self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((cacheNames) =>
      Promise.all(cacheNames.map((name) => (name !== CACHE ? caches.delete(name) : Promise.resolve())))
    ).then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);

  // Firebase、Google API 與 version.json 永遠直連網路不經過快取
  if (
    url.hostname.includes('firebaseio.com') ||
    url.hostname.includes('googleapis.com') ||
    url.pathname.endsWith('/version.json')
  ) {
    return;
  }

  // HTML 頁面（index.html / dungeon.html）一律強制 Network-Only (no-store)
  if (req.mode === 'navigate' || url.pathname.endsWith('.html') || url.pathname.endsWith('/')) {
    event.respondWith(
      fetch(req, { cache: 'no-store' }).catch(() => caches.match(req))
    );
    return;
  }

  // 僅針對圖示與 manifest 使用快取回退
  if (STATIC_ICONS.some((asset) => url.pathname.endsWith(asset.replace('./', '/')))) {
    event.respondWith(
      caches.match(req).then((cached) => cached || fetch(req))
    );
  }
});
