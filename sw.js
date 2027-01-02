const CACHE_VERSION = 'toeic-workspace-shell-v2.96.18-r30';
const SHELL_ASSETS = [
  './',
  './index.html',
  './manifest.webmanifest',
  './assets/icons/icon.svg',
  './assets/icons/icon-192.png',
  './assets/icons/icon-512.png',
  './assets/icons/icon-maskable-512.png',
  './assets/media/toeic-part1-example.jpg',
  './assets/css/tokens.css',
  './assets/css/layout.css',
  './assets/css/components.css',
  './assets/css/responsive.css',
  './assets/css/ux-polish.css',
  './assets/js/app.js',
  './assets/js/router.js',
  './assets/js/data/evaluation.js',
  './assets/js/data/loader.js',
  './assets/js/data/progress.js',
  './assets/js/data/store.js',
  './assets/js/modules/content.js',
  './assets/js/modules/dictionary.js',
  './assets/js/modules/grammar-overrides.js',
  './assets/js/modules/learn.js',
  './assets/js/modules/review-bank.js',
  './assets/js/modules/screens.js',
  './assets/js/modules/sessions.js',
  './assets/js/modules/shared.js',
  './assets/js/modules/listening/playback-engine.js',
  './assets/js/modules/listening/profiles.js',
  './assets/js/modules/listening/question-renderer.js',
  './assets/js/ui/avatars.js',
  './assets/js/ui/buddy.js',
  './assets/js/ui/dialog.js',
  './assets/js/ui/icons.js',
  './assets/js/ui/loading.js',
  './assets/js/ui/mascot.js',
  './assets/js/ui/pwa.js',
  './assets/js/ui/toast.js',
  './assets/js/ui/util.js'
];

self.addEventListener('install', event => {
  event.waitUntil(
    caches.open(CACHE_VERSION)
      .then(cache => cache.addAll(SHELL_ASSETS.map(u => new Request(u, { cache: 'reload' }))))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', event => {
  event.waitUntil(
    caches.keys()
      .then(keys => Promise.all(
        keys
          .filter(k => k.startsWith('toeic-workspace-shell-') && k !== CACHE_VERSION)
          .map(k => caches.delete(k))
      ))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', event => {
  const req = event.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return;

  // Never intercept or overwrite data/** or user storage endpoints.
  if (url.pathname.startsWith(new URL('./data/', self.registration.scope).pathname)) return;

  if (req.mode === 'navigate') {
    event.respondWith(
      fetch(req).catch(() => caches.match('./index.html', { ignoreSearch: true }))
    );
    return;
  }

  const isCodeOrStyle = url.pathname.endsWith('.js') || url.pathname.endsWith('.css');
  if (isCodeOrStyle) {
    event.respondWith(
      caches.open(CACHE_VERSION).then(cache =>
        cache.match(req, { ignoreSearch: true }).then(cached => {
          const networkUpdate = fetch(req).then(res => {
            if (res && res.ok && res.type === 'basic') {
              cache.put(req, res.clone()).catch(() => {});
            }
            return res;
          }).catch(() => cached);
          if (cached) {
            event.waitUntil(networkUpdate);
            return cached;
          }
          return networkUpdate;
        })
      )
    );
    return;
  }

  event.respondWith(
    caches.match(req, { ignoreSearch: true }).then(cached => {
      if (cached) return cached;
      return fetch(req);
    })
  );
});
