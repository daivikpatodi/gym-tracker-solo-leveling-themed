/* ==============================
   Service Worker — Offline + Update Support
   ============================== */

// 🔑 CHANGE THIS VERSION when you update files → triggers update on phones
const CACHE_VERSION = 'sl-v1.0';

const ASSETS_TO_CACHE = [
    '/',
    '/index.html',
    '/manifest.json',
    '/css/variables.css',
    '/css/base.css',
    '/css/layout.css',
    '/css/dashboard.css',
    '/css/quests.css',
    '/css/rewards.css',
    '/css/habits.css',
    '/css/gates.css',
    '/css/manual.css',
    '/js/engine.js',
    '/js/storage.js',
    '/js/dashboard.js',
    '/js/quests.js',
    '/js/rewards.js',
    '/js/habits.js',
    '/js/gates.js',
    '/js/manual.js',
    '/js/particles.js',
    '/js/app.js'
];

// Install — cache all assets
self.addEventListener('install', (event) => {
    event.waitUntil(
        caches.open(CACHE_VERSION).then((cache) => {
            console.log('[SW] Caching app assets v' + CACHE_VERSION);
            return cache.addAll(ASSETS_TO_CACHE);
        })
    );
    // Activate immediately (don't wait for old tabs to close)
    self.skipWaiting();
});

// Activate — delete old caches
self.addEventListener('activate', (event) => {
    event.waitUntil(
        caches.keys().then((cacheNames) => {
            return Promise.all(
                cacheNames
                    .filter((name) => name !== CACHE_VERSION)
                    .map((name) => {
                        console.log('[SW] Deleting old cache:', name);
                        return caches.delete(name);
                    })
            );
        })
    );
    // Take control of all pages immediately
    self.clients.claim();

    // Notify all open pages that an update happened
    self.clients.matchAll().then((clients) => {
        clients.forEach((client) => {
            client.postMessage({ type: 'SW_UPDATED', version: CACHE_VERSION });
        });
    });
});

// Fetch — serve from cache, fallback to network
self.addEventListener('fetch', (event) => {
    event.respondWith(
        caches.match(event.request).then((cached) => {
            return cached || fetch(event.request);
        })
    );
});
