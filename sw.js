/* Temporary UI-reset worker.
 * Removes cached legacy presentation assets while preserving cached TOEIC data.
 * The replacement frontend must provide its own versioned caching strategy.
 */
const LEGACY_CACHE_PREFIX = 'toeic-vocab-github-only-v';
const RESET_SHELL_CACHE = 'toeic-ui-reset-shell-v1';
const PRESERVED_DATA_CACHE = 'toeic-data-preserved-v2.96.6';

function isSameOrigin(url) {
  return url.origin === self.location.origin;
}

function isLegacyPresentationRequest(requestUrl) {
  const url = new URL(requestUrl);
  const scopePath = new URL(self.registration.scope).pathname;
  const normalizedPath = url.pathname;
  return (
    normalizedPath === scopePath ||
    normalizedPath === scopePath.replace(/\/$/, '') ||
    normalizedPath === new URL('./index.html', self.registration.scope).pathname ||
    normalizedPath.includes('/assets/css/') ||
    normalizedPath.endsWith('/assets/js/app.js') ||
    normalizedPath.includes('/assets/js/ui/')
  );
}

function normalizedDataRequest(requestUrl) {
  const url = new URL(requestUrl);
  url.searchParams.delete('__release');
  url.searchParams.delete('__shell');
  url.searchParams.delete('__sync');
  return new Request(url.toString(), { method: 'GET' });
}

async function findPreservedData(request) {
  const key = normalizedDataRequest(request.url);
  const ownCache = await caches.open(PRESERVED_DATA_CACHE);
  const ownCopy = await ownCache.match(key);
  if (ownCopy) return ownCopy;

  const names = (await caches.keys())
    .filter(name => name.startsWith(LEGACY_CACHE_PREFIX))
    .sort()
    .reverse();

  for (const name of names) {
    const cache = await caches.open(name);
    const response = await cache.match(key);
    if (response) return response;
  }
  return null;
}

self.addEventListener('install', event => {
  event.waitUntil((async () => {
    const cache = await caches.open(RESET_SHELL_CACHE);
    const shellUrl = new URL('./index.html', self.registration.scope);
    const response = await fetch(shellUrl, { cache: 'reload' });
    if (!response.ok) {
      throw new Error('Không thể tải trang chờ làm mới giao diện.');
    }
    await cache.put(shellUrl, response);
    await self.skipWaiting();
  })());
});

self.addEventListener('activate', event => {
  event.waitUntil((async () => {
    const names = (await caches.keys()).filter(name => name.startsWith(LEGACY_CACHE_PREFIX));
    for (const name of names) {
      const cache = await caches.open(name);
      const requests = await cache.keys();
      for (const request of requests) {
        if (isLegacyPresentationRequest(request.url)) {
          await cache.delete(request);
        }
      }
      // Keep the old cache container when it still holds vocabulary, questions or learning data.
      if ((await cache.keys()).length === 0) {
        await caches.delete(name);
      }
    }
    await self.clients.claim();
  })());
});

self.addEventListener('fetch', event => {
  const request = event.request;
  if (request.method !== 'GET') return;

  const requestUrl = new URL(request.url);
  if (!isSameOrigin(requestUrl)) return;

  if (requestUrl.pathname.includes('/data/')) {
    event.respondWith((async () => {
      try {
        const fresh = await fetch(request);
        if (fresh.ok) {
          const cache = await caches.open(PRESERVED_DATA_CACHE);
          await cache.put(normalizedDataRequest(request.url), fresh.clone());
        }
        return fresh;
      } catch (error) {
        const cached = await findPreservedData(request);
        if (cached) return cached;
        return new Response('Dữ liệu chưa có trong bộ nhớ ngoại tuyến trên thiết bị.', {
          status: 503,
          headers: { 'Content-Type': 'text/plain; charset=utf-8' }
        });
      }
    })());
    return;
  }

  if (request.mode === 'navigate') {
    event.respondWith((async () => {
      try {
        const fresh = await fetch(request);
        if (fresh.ok) return fresh;
      } catch {}
      const cache = await caches.open(RESET_SHELL_CACHE);
      const shellUrl = new URL('./index.html', self.registration.scope);
      return (await cache.match(shellUrl)) || new Response(
        'TOEIC Dictionary & Workspace — giao diện đang được tái xây dựng.',
        { status: 503, headers: { 'Content-Type': 'text/plain; charset=utf-8' } }
      );
    })());
  }
});

// Keep notification clicks safe during the temporary UI-reset phase.
self.addEventListener('notificationclick', event => {
  event.notification.close();
  event.waitUntil(self.clients.openWindow(new URL('./', self.registration.scope).href));
});
