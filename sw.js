const CACHE_NAME = 'slovicka-v36';
const ASSETS = [
  './',
  './index.html',
  './styles.css',
  './app.js',
  './minigames.js',
  './manifest.json',
  './icons/icon-192.png',
  './icons/icon-512.png',
  './icons/icon.svg',
  './assets/fighter/bg.jpg',
  './assets/fighter/player_idle.png',
  './assets/fighter/player_punch.png',
  './assets/fighter/player_kick.png',
  './assets/fighter/hero_samurai.png',
  './assets/fighter/hero_knight.png',
  './assets/fighter/enemy_ninja.png',
  './assets/fighter/enemy_boxer.png',
  './assets/fighter/enemy_cyber.png',
  './assets/fighter/enemy_ronin.png',
  './assets/fighter/enemy_dragon.png',
  './assets/fighter/enemy_golem.png',
  './assets/wizard/player_idle.png',
  './assets/wizard/hero_firemage.png',
  './assets/wizard/hero_frost.png',
  './assets/wizard/enemy_pixie.png',
  './assets/wizard/enemy_goblin.png',
  './assets/wizard/enemy_wraith.png',
  './assets/wizard/enemy_gargoyle.png',
  './assets/wizard/enemy_basilisk.png',
  './assets/wizard/enemy_phoenix.png'
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => {
      return cache.addAll(ASSETS);
    }).then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) => {
      return Promise.all(
        keys.filter((key) => key !== CACHE_NAME).map((key) => caches.delete(key))
      );
    }).then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (event) => {
  event.respondWith(
    caches.match(event.request).then((cachedResponse) => {
      if (cachedResponse) {
        return cachedResponse;
      }
      return fetch(event.request).catch(() => {
        // Fallback for navigation requests if offline
        if (event.request.mode === 'navigate') {
          return caches.match('./index.html');
        }
      });
    })
  );
});
