// Service worker offline-first. Ao publicar uma nova versão, incremente CACHE.
const CACHE = 'placar-volei-v3';

const ASSETS = [
  './',
  './index.html',
  './manifest.webmanifest',
  './icon.svg',
  './apple-touch-icon.png',
  './icons/icon-192.png',
  './icons/icon-512.png',
  './icons/icon-maskable-512.png',
  './css/app.css',
  './js/main.js',
  './js/state.js',
  './js/storage.js',
  './js/ui.js',
  './js/gestures.js',
  './js/settings.js',
  './js/pwa.js',
  './fonts/gemunu-libre-800-latin.woff2',
  './fonts/barlow-condensed-600-latin.woff2',
  './fonts/barlow-condensed-600-latin-ext.woff2',
  './fonts/barlow-condensed-700-latin.woff2',
  './fonts/barlow-condensed-700-latin-ext.woff2',
  './fonts/barlow-condensed-800-latin.woff2',
  './fonts/barlow-condensed-800-latin-ext.woff2'
];

self.addEventListener('install', (e) => {
  e.waitUntil(
    caches.open(CACHE).then((c) => c.addAll(ASSETS)).then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (e) => {
  e.waitUntil(
    caches
      .keys()
      .then((chaves) => Promise.all(chaves.filter((k) => k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (e) => {
  const req = e.request;
  if (req.method !== 'GET') return;

  e.respondWith(
    caches.match(req).then((hit) => {
      if (hit) return hit;
      return fetch(req)
        .then((res) => {
          // Guarda o que for do próprio site para as próximas visitas.
          if (res.ok && new URL(req.url).origin === self.location.origin) {
            const copia = res.clone();
            caches.open(CACHE).then((c) => c.put(req, copia));
          }
          return res;
        })
        .catch(() => {
          if (req.mode === 'navigate') return caches.match('./index.html');
          return Response.error();
        });
    })
  );
});
