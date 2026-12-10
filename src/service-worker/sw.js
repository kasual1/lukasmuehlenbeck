// Service worker template. The build (src/service-worker/integration.mjs) fills in
// the version and file-list placeholders below and writes the result to dist/sw.js.
//
// - On install, saves every page and every image they use (the whole site works offline).
// - Pages and other files: answered from the cache at once, refreshed in the background.
// - The home page: redirected to the newest artwork at once, as the server does (dist/_redirects).
// - /_astro/* files have content hashes in their names, so the cached copy is final.

const CACHE = "site-__VERSION__";
const PRECACHE_URLS = __PRECACHE_URLS__;
const HOME = __HOME__;

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches
      .open(CACHE)
      .then((cache) => cache.addAll(PRECACHE_URLS.map((url) => new Request(url, { cache: "reload" }))))
      .then(() => self.skipWaiting()),
  );
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) => Promise.all(keys.filter((key) => key !== CACHE).map((key) => caches.delete(key))))
      .then(() => self.clients.claim()),
  );
});

self.addEventListener("fetch", (event) => {
  const { request } = event;
  const url = new URL(request.url);
  if (request.method !== "GET" || url.origin !== self.location.origin) return;

  if (url.pathname === "/") {
    event.respondWith(Response.redirect(HOME, 302));
  } else if (url.pathname.startsWith("/_astro/")) {
    event.respondWith(cacheFirst(request));
  } else {
    event.respondWith(staleWhileRevalidate(event));
  }
});

async function cacheFirst(request) {
  const cached = await caches.match(request);
  if (cached) return cached;
  const response = await fetch(request);
  if (response.ok) {
    const cache = await caches.open(CACHE);
    await cache.put(request, response.clone());
  }
  return response;
}

async function staleWhileRevalidate(event) {
  const { request } = event;
  const cache = await caches.open(CACHE);
  const cached = await cache.match(request, { ignoreSearch: true });

  const refresh = fetch(request).then(async (response) => {
    // Only keep real pages and files, not redirects or errors.
    if (response.ok && response.type === "basic" && !response.redirected) {
      await cache.put(request, response.clone());
    }
    return response;
  });

  if (cached) {
    event.waitUntil(refresh.catch(() => {}));
    return cached;
  }

  try {
    return await refresh;
  } catch (error) {
    // Offline and never saved: fall back to the newest artwork for page loads.
    if (request.mode === "navigate") {
      const home = await cache.match(HOME);
      if (home) return home;
    }
    throw error;
  }
}
