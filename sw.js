const CACHE_NAME = 'toyota-acc-pwa-v3';
const CORE_ASSETS = [
  './',
  './index.html',
  './tutorial.html',
  './manifest.json',
  './data.enc.json',
  './icon-180.png',
  './icon-192.png',
  './icon-512.png',
  './tutorial-img/s02_lock.webp',
  './tutorial-img/s03_dropdown.webp',
  './tutorial-img/s04_search.webp',
  './tutorial-img/s05_combo_detail.webp',
  './tutorial-img/s06_emirror_gps.webp',
  './tutorial-img/s07_quote_menu.webp',
  './tutorial-img/s08_client_mode.webp'
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then((cache) => cache.addAll(CORE_ASSETS))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (event) => {
  if (event.request.method !== 'GET') return;
  const url = new URL(event.request.url);
  if (url.origin !== self.location.origin) return;

  event.respondWith(
    fetch(event.request)
      .then((resp) => {
        if (resp && resp.status === 200) {
          const copy = resp.clone();
          caches.open(CACHE_NAME).then((cache) => cache.put(event.request, copy));
        }
        return resp;
      })
      .catch(() => caches.match(event.request).then((cached) => cached || caches.match('./index.html')))
  );
});
