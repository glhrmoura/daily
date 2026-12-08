const APP_VERSION = '0.1.40';
const CACHE_NAME = `dailyapp-v${APP_VERSION}`;

const PRECACHE_URLS = ['/index.html', '/home', '/report', '/config', '/manifest.json', '/offline.html'];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches
      .open(CACHE_NAME)
      .then((cache) => cache.addAll(PRECACHE_URLS))
      .then(() => self.skipWaiting()),
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((cacheNames) =>
        Promise.all(
          cacheNames.map((cacheName) => {
            if (cacheName !== CACHE_NAME) {
              return caches.delete(cacheName);
            }
          }),
        ),
      )
      .then(() => self.clients.claim()),
  );
});

function putInCache(request, response) {
  if (
    !response ||
    response.status !== 200 ||
    (response.type !== 'basic' && response.type !== 'cors')
  ) {
    return;
  }

  const responseToCache = response.clone();
  caches.open(CACHE_NAME).then((cache) => {
    cache.put(request, responseToCache);
  });
}

self.addEventListener('fetch', (event) => {
  const { request } = event;
  const url = new URL(request.url);

  if (request.method !== 'GET') {
    return;
  }

  if (url.origin !== location.origin) {
    return;
  }

  if (request.mode === 'navigate') {
    event.respondWith(
      fetch(request)
        .then(async (networkResponse) => {
          if (networkResponse.type === 'opaqueredirect') {
            return networkResponse;
          }

          if (networkResponse.ok) {
            putInCache(url.pathname, networkResponse.clone());
            return networkResponse;
          }

          return (
            (await caches.match(url.pathname)) ||
            (await caches.match('/index.html')) ||
            networkResponse
          );
        })
        .catch(async () => {
          return (
            (await caches.match(url.pathname)) ||
            (await caches.match('/index.html')) ||
            (await caches.match('/offline.html')) ||
            Response.error()
          );
        }),
    );
    return;
  }

  event.respondWith(
    fetch(request)
      .then((networkResponse) => {
        putInCache(request, networkResponse);
        return networkResponse;
      })
      .catch(async () => {
        const cached = await caches.match(request);
        if (cached) return cached;
        throw new Error('Network request failed');
      }),
  );
});

self.addEventListener('message', (event) => {
  if (event.data && event.data.type === 'SKIP_WAITING') {
    self.skipWaiting();
  }

  if (event.data && event.data.type === 'GET_VERSION') {
    event.ports[0].postMessage({ version: APP_VERSION });
  }
});
