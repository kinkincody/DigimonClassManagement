// DigimonClassManagement Service Worker v5 — Network-First No-Cache HTML & Fresh Icons
const CACHE = "pwabuilder-page-v5";
const STATIC_ICONS = [
  './manifest.json',
  './manifest.webmanifest',
  './apple-touch-icon.png',
  './apple-touch-icon-167.png',
  './apple-touch-icon-152.png',
  './icon-192.png',
  './icon-512-app.png'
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

  // 圖示與 manifest 改為 Network-First，確保更新圖示即時生效
  if (STATIC_ICONS.some((asset) => url.pathname.endsWith(asset.replace('./', '/')))) {
    event.respondWith(
      fetch(req).then((res) => {
        if (res && res.ok) {
          const clone = res.clone();
          caches.open(CACHE).then((c) => c.put(req, clone)).catch(() => {});
        }
        return res;
      }).catch(() => caches.match(req))
    );
  }
});
