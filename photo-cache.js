/* Photo-only cache. No HTML, scripts, forms or external requests are intercepted. */
const PHOTO_FILES = [
  "demo-artisan-bread.c061b0f04979.webp",
  "demo-bar-day.0207e71e7a5a.webp",
  "demo-bar-evening.0f622a2748cb.webp",
  "demo-celebration-cake.a8411bc4caba.webp",
  "demo-chocolate-cake.23d24d13c5ec.webp",
  "demo-croissants.0c5165bc0e70.webp",
  "demo-danish.cb0748747219.webp",
  "demo-lounge-day.3b218d91de6c.webp",
  "demo-matcha.bd3793192784.webp",
  "demo-pastry-coffee.0a9a01187622.webp",
  "demo-platter.1689ac39ce40.webp",
  "demo-rice-bowl.bea4a6ecdfd2.webp"
];
const PHOTO_URLS = new Set(PHOTO_FILES.map(path => new URL(path, self.registration.scope).href));
const CACHE_PREFIX = 'parsley-photos:' + self.registration.scope + ':';
const CACHE_NAME = CACHE_PREFIX + 'v10';
self.addEventListener('install', event => {
    event.waitUntil((async () => {
        const cache = await caches.open(CACHE_NAME);
        await cache.addAll(PHOTO_FILES.map(path => new URL(path, self.registration.scope).href));
        await self.skipWaiting();
    })());
});
self.addEventListener('activate', event => {
    event.waitUntil((async () => {
        const keys = await caches.keys();
        await Promise.all(keys.filter(key => key.startsWith(CACHE_PREFIX) && key !== CACHE_NAME).map(key => caches.delete(key)));
        await self.clients.claim();
    })());
});
self.addEventListener('fetch', event => {
    if (event.request.method !== 'GET' || !PHOTO_URLS.has(event.request.url)) return;
    event.respondWith((async () => {
        const cache = await caches.open(CACHE_NAME);
        const cached = await cache.match(event.request);
        if (cached) return cached;
        const response = await fetch(event.request);
        if (response.ok) await cache.put(event.request, response.clone()).catch(() => {});
        return response;
    })());
});
