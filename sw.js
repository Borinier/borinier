/* ==========================================================================
   BORINIER 宝来纳尔 — Service Worker
   作用：把核心文件、图片和开场视频缓存一份；第二次打开和断网时更快。
   策略：页面/CSS/JS 网络优先，图片缓存优先，开场视频从缓存按 Range 返回。
   ========================================================================== */

const CACHE_NAME = 'borinier-v12';
const INDEX_URL = new URL('./index.html', self.registration.scope).href;

const CORE_URLS = [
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
  './assets/video/borinier-brand-film-poster.webp',
];

// 图片和视频单独缓存；单个文件失败不应该让整个 Service Worker 安装失败。
const MEDIA_URLS = [
  './assets/brand/borinier-wordmark-blue.png',
  './assets/brand/borinier-wordmark-white.png',
  './assets/brand/borinier-mark-b-white-square.png',
  './assets/works/li-tang-luo-yue-hua-v2.webp',
  './assets/promo/li-tang-luo-yue-hua-poster.webp',
  './assets/promo/li-tang-luo-yue-hua-poster-thumb.webp',
  './assets/video/borinier-brand-film.mp4',
];

const IMAGE_RE = /\.(?:avif|webp|png|jpe?g|gif|svg|ico)$/i;

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then(async (cache) => {
      await cache.addAll(CORE_URLS);
      await Promise.all(MEDIA_URLS.map((url) => cache.add(url).catch(() => undefined)));
      await self.skipWaiting();
    })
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

  if (url.pathname.endsWith('.mp4')) {
    event.respondWith(serveVideo(request));
    return;
  }

  if (IMAGE_RE.test(url.pathname)) {
    event.respondWith(serveImage(request));
    return;
  }

  event.respondWith(networkFirst(request));
});

async function serveImage(request) {
  const cache = await caches.open(CACHE_NAME);
  const cached = await cache.match(request);
  if (cached) return cached;

  const response = await fetch(request);
  if (response && response.ok) {
    const copy = response.clone();
    cache.put(request, copy).catch(() => {});
  }
  return response;
}

async function serveVideo(request) {
  const cache = await caches.open(CACHE_NAME);
  const cached = await cache.match(request.url);
  if (!cached) return fetch(request);

  const rangeHeader = request.headers.get('range');
  if (!rangeHeader) return cached.clone();

  const buffer = await cached.arrayBuffer();
  const size = buffer.byteLength;
  const range = parseRange(rangeHeader, size);
  if (!range) return fetch(request);

  const chunk = buffer.slice(range.start, range.end + 1);
  const headers = new Headers();
  headers.set('Content-Type', cached.headers.get('content-type') || 'video/mp4');
  headers.set('Content-Length', String(chunk.byteLength));
  headers.set('Content-Range', `bytes ${range.start}-${range.end}/${size}`);
  headers.set('Accept-Ranges', 'bytes');
  headers.set('Cache-Control', cached.headers.get('cache-control') || 'public, max-age=600');

  return new Response(chunk, {
    status: 206,
    statusText: 'Partial Content',
    headers,
  });
}

function parseRange(header, size) {
  const match = /^bytes=(\d*)-(\d*)$/.exec(header.trim());
  if (!match) return null;

  const [, startText, endText] = match;
  if (!startText && !endText) return null;

  let start;
  let end;

  if (!startText) {
    const suffix = Number(endText);
    if (!Number.isFinite(suffix) || suffix <= 0) return null;
    start = Math.max(0, size - suffix);
    end = size - 1;
  } else {
    start = Number(startText);
    end = endText ? Number(endText) : size - 1;
    if (!Number.isFinite(start) || !Number.isFinite(end)) return null;
  }

  if (start < 0 || start > end || start >= size) return null;
  end = Math.min(end, size - 1);
  return { start, end };
}

async function networkFirst(request) {
  try {
    const response = await fetch(request);
    if (response && response.ok) {
      const copy = response.clone();
      caches
        .open(CACHE_NAME)
        .then((cache) => cache.put(request, copy))
        .catch(() => {});
    }
    return response;
  } catch (error) {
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
  }
}
