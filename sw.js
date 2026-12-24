const CACHE_NAME = 'tarot-veer-v38';
const ASSETS = [
  './',
  './index.html',
  './manifest.json',
  './icon-192.png',
  './icon-512.png',
  './icon-512-maskable.png',
  './i18n/en.js',
  './i18n/de.js',
  './privacy.html',
  './start/cards-back.webp',
  './start/cards-front.webp',
  './start/gold-tall.webp',
  './start/gold.webp',
  './start/hand-glow.webp',
  './start/hand.webp',
  './start/sky-tall.webp',
  './start/sky.webp',
  './palm/index.html',
  './palm/atlas.html',
  './palm/app.css',
  './palm/narr.js',
  './palm/tr.js',
  './palm/shapes.js',
  './palm/engine.js',
  './palm/scan.js',
  './palm/map.js',
  './palm/book-uk.json',
  './palm/book-en.json',
  './palm/book-de.json'
];
/* Кеш нейронного голосу (piper-*) не чіпаємо при оновленні версії —
   інакше користувач щоразу заново качав би ~105 МБ. */
const KEEP = k => k === CACHE_NAME || k.startsWith('piper-');

self.addEventListener('install', event => {
  event.waitUntil(
    caches.open(CACHE_NAME).then(cache => cache.addAll(ASSETS)).then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', event => {
  event.waitUntil(
    caches.keys().then(keys =>
      Promise.all(keys.filter(k => !KEEP(k)).map(k => caches.delete(k)))
    ).then(() => self.clients.claim())
  );
});

/* Network-first для власних файлів і бібліотек з jsDelivr.
   Моделі з HuggingFace кешує сам застосунок (piper-v1), тут їх пропускаємо. */
self.addEventListener('fetch', event => {
  if (event.request.method !== 'GET') return;
  const url = new URL(event.request.url);
  const own = url.origin === self.location.origin;
  const cdn = url.hostname === 'cdn.jsdelivr.net';
  if (!own && !cdn) return;
  event.respondWith(
    fetch(event.request).then(networkResponse => {
      if (networkResponse && networkResponse.status === 200) {
        const clone = networkResponse.clone();
        caches.open(CACHE_NAME).then(cache => cache.put(event.request, clone));
      }
      return networkResponse;
    }).catch(() =>
      caches.match(event.request).then(cached => cached || Promise.reject('offline, not cached'))
    )
  );
});
