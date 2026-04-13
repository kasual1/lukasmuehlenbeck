const CACHE_NAME = "shop-images-v1";
const API_CACHE_NAME = "shop-api-v1";
const API_MAX_AGE = 20 * 60 * 1000; // 20 minutes

self.addEventListener("install", () => self.skipWaiting());
self.addEventListener("activate", (event) => {
  const keep = new Set([CACHE_NAME, API_CACHE_NAME]);
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(
        keys.filter((k) => !keep.has(k)).map((k) => caches.delete(k))
      )
    )
  );
  self.clients.claim();
});

function handleApiRequest(request) {
  return caches.open(API_CACHE_NAME).then(async (cache) => {
    const metaKey = request.url + "::meta";
    const cached = await cache.match(request);

    if (cached) {
      const metaResponse = await cache.match(metaKey);
      if (metaResponse) {
        const meta = await metaResponse.json();
        if (Date.now() - meta.cachedAt < API_MAX_AGE) {
          return cached;
        }
      }
    }

    const response = await fetch(request);
    if (response.ok) {
      const body = await response.clone().text();
      await cache.put(request, new Response(body, {
        status: response.status,
        statusText: response.statusText,
        headers: response.headers,
      }));
      await cache.put(metaKey, new Response(JSON.stringify({ cachedAt: Date.now() })));
    }
    return response;
  });
}

function handleImageRequest(request) {
  return caches.open(CACHE_NAME).then((cache) =>
    cache.match(request).then((cached) => {
      if (cached) return cached;
      return fetch(request).then((response) => {
        if (response.ok || response.type === "opaque") {
          cache.put(request, response.clone());
        }
        return response;
      });
    })
  );
}

self.addEventListener("fetch", (event) => {
  const { request } = event;
  const url = new URL(request.url);

  // Cache /api/products with a 20-minute TTL
  if (url.origin === self.location.origin && url.pathname === "/api/products") {
    event.respondWith(handleApiRequest(request));
    return;
  }

  // Cache external CDN images (e.g. Stripe)
  if (request.destination === "image" && url.origin !== self.location.origin) {
    event.respondWith(handleImageRequest(request));
  }
});
