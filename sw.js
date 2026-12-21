const CACHE = 'edu-companion-v5';
const SHELL_ASSETS = [
  './',
  './index.html',
  './styles.css?v=5',
  './app.js?v=5',
  './course-data.js?v=5',
  './icon.svg?v=5',
  './icon-lesson.svg?v=5'
];

async function networkFirst(request, cacheKey) {
  try {
    const response = await fetch(request);
    if (response && response.ok) {
      const cache = await caches.open(CACHE).catch(() => null);
      if (cache) await cache.put(cacheKey || request, response.clone()).catch(() => {});
    }
    return response;
  } catch {
    const cached = await caches.match(cacheKey || request, { cacheName: CACHE }).catch(() => null);
    if (cached) return cached;
    if (request.mode === 'navigate') {
      return caches.match('./index.html', { cacheName: CACHE });
    }
    return Response.error();
  }
}

self.addEventListener('install', event => {
  event.waitUntil(
    caches.open(CACHE)
      .then(cache => cache.addAll(SHELL_ASSETS))
      .catch(() => {})
      .then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', event => {
  event.waitUntil(
    caches.keys()
      .then(keys => Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', event => {
  const { request } = event;
  if (request.method !== 'GET') return;
  const url = new URL(request.url);
  if (url.origin !== self.location.origin || url.pathname.includes('/api/')) return;

  if (request.mode === 'navigate' || url.pathname.endsWith('/') || url.pathname.endsWith('/index.html')) {
    event.respondWith(networkFirst(request, './index.html'));
    return;
  }

  const isVersionedShell =
    /\/(styles\.css|app\.js|course-data\.js|icon\.svg|icon-lesson\.svg)$/.test(url.pathname) &&
    /^\d+$/.test(url.searchParams.get('v') || '');
  if (isVersionedShell) {
    event.respondWith(networkFirst(request));
    return;
  }

  event.respondWith(
    caches.match(request, { cacheName: CACHE }).then(cached => cached || fetch(request))
  );
});
