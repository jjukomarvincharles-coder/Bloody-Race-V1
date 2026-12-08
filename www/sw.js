const CACHE_NAME = 'bloody-race-v4.0.0';
const APP_SHELL = [
  './', 'index.html', 'manifest.webmanifest',
  'css/game.css', 'css/home.css',
  'js/engine/01-renderer.js', 'js/engine/02-vehicle-models.js',
  'js/engine/03-tracks-and-world.js', 'js/engine/04-vehicle-physics-and-ai.js',
  'js/engine/05-race-director.js', 'js/engine/06-hud-audio-runtime.js',
  'js/engine/07-menu-and-garage.js',
  'js/features/progression.js', 'js/features/home-screen.js', 'js/register-sw.js',
  'icons/icon-192.png', 'icons/icon-512.png', 'icons/icon-maskable-512.png'
];
self.addEventListener('install', event => {
  event.waitUntil(caches.open(CACHE_NAME).then(cache => cache.addAll(APP_SHELL)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', event => {
  event.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(key => key.startsWith('bloody-race-') && key !== CACHE_NAME).map(key => caches.delete(key)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', event => {
  if (event.request.method !== 'GET') return;
  const url = new URL(event.request.url);
  if (url.origin !== self.location.origin) return;
  event.respondWith(caches.match(event.request).then(cached => {
    if (cached) return cached;
    return fetch(event.request).then(response => {
      if (response && response.ok) {
        const copy = response.clone();
        caches.open(CACHE_NAME).then(cache => cache.put(event.request, copy)).catch(() => {});
      }
      return response;
    }).catch(() => event.request.mode === 'navigate' ? caches.match('index.html') : Response.error());
  }));
});
