const CACHE_NAME = 'sovev-venisgor-v15';

const APP_ASSETS = [
  './',
  './index.html',
  './manifest.webmanifest',
  './icons/icon.svg',
  './icons/icon-192.png',
  './icons/icon-512.png',
  './fonts/fredoka-hebrew.woff2',
  './fonts/fredoka-latin.woff2',
  './fonts/assistant-hebrew.woff2',
  './fonts/assistant-latin.woff2',
  './fonts/rubik-hebrew.woff2',
  './fonts/rubik-latin.woff2',
  './fonts/playpen-hebrew.woff2',
  './fonts/playpen-latin.woff2',
  './fonts/heebo-hebrew.woff2',
  './fonts/heebo-latin.woff2',
  './fonts/spacegrotesk-latin.woff2',
  './fonts/caveat-latin.woff2',
  './fonts/dmsans-latin.woff2',
  './src/styles.css?v=15',
  './src/main.js?v=15',
  './src/core/palette.js',
  './src/core/i18n.js',
  './src/core/wheelEngine.js',
  './src/core/sessionStore.js',
  './src/services/storage.js',
  './src/services/feedback.js',
  './src/ui/wheelCanvas.js',
  './src/ui/drumReel.js',
  './src/ui/confetti.js',
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(APP_ASSETS))
  );
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(
        keys
          .filter((key) => key !== CACHE_NAME)
          .map((key) => caches.delete(key))
      )
    )
  );
  self.clients.claim();
});

self.addEventListener('fetch', (event) => {
  const { request } = event;
  if (request.method !== 'GET') return;

  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;

  // Network-first with HTTP revalidation so GitHub Pages updates appear immediately on refresh, with offline cache fallback
  event.respondWith(
    fetch(request, { cache: 'no-cache' })
      .then((response) => {
        if (response && response.status === 200 && response.type === 'basic') {
          const copy = response.clone();
          caches.open(CACHE_NAME).then((cache) => cache.put(request, copy));
        }
        return response;
      })
      .catch(() => caches.match(request))
  );
});
