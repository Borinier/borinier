/* ==========================================================================
   BORINIER 宝来纳尔 — Service Worker
   作用：把网站的核心文件缓存一份，断网时也能打开。
   策略：联网时优先拿最新的，断网时用缓存兜底。
   ========================================================================== */

const CACHE_NAME = 'borinier-v11';
const INDEX_URL = new URL('./index.html', self.registration.scope).href;

const PRECACHE_URLS = [
  './index.html',
  './styles.css',
  './theme-studio.css',
  './effects.css',
  './intro.css',
  './data.js',
  './app.js',
  './manifest.json',
  './assets/favicon.png',
  './assets/icon-192.png',
  './assets/icon-512.png',
  './assets/icon-maskable-512.png',
  './assets/apple-touch-icon.png',
  './assets/brand/borinier-wordmark-blue.png',
  './assets/brand/borinier-wordmark-white.png',
  './assets/brand/borinier-mark-b-white-square.png',
  './assets/video/borinier-brand-film-poster.webp',
  './assets/works/li-tang-luo-yue-hua-v2.webp',
  './assets/promo/li-tang-luo-yue-hua-poster.webp',
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches
      .open(CACHE_NAME)
      .then((cache) => cache.addAll(PRECACHE_URLS))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) =>
        Promise.all(
          keys
            .filter((key) => key !== CACHE_NAME)
            .map((key) => caches.delete(key))
        )
      )
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (event) => {
  const request = event.request;
  if (request.method !== 'GET') return;

  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;

  /* 视频交给浏览器原生处理（支持 Range 请求和字节范围缓存）；
     离线时首屏会回退到已经缓存的封面图。 */
  if (url.pathname.endsWith('.mp4') || request.headers.has('range')) return;

  event.respondWith(
    fetch(request)
      .then((response) => {
        if (response && response.ok) {
          const copy = response.clone();
          caches
            .open(CACHE_NAME)
            .then((cache) => cache.put(request, copy))
            .catch(() => {});
        }
        return response;
      })
      .catch(async () => {
        const cached = await caches.match(request);
        if (cached) return cached;

        if (request.mode === 'navigate') {
          const fallback = await caches.match(INDEX_URL);
          if (fallback) return fallback;
        }

        return new Response('现在离线了，请联网后再试。', {
          status: 503,
          statusText: 'Offline',
          headers: { 'Content-Type': 'text/plain; charset=utf-8' },
        });
      })
  );
});
