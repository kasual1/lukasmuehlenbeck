# lukasmuehlenbeck.com

Static site built with [Astro](https://astro.build). Every page is a plain HTML file; images
are resized and converted to AVIF/WebP at build time.

## Speed and offline use

- Each artwork page tells the browser to load the next artwork before it is clicked
  (speculation rules, plus `<link rel="prefetch">` for browsers without them).
- Pages cross-fade with CSS view transitions where supported.
- A small service worker (`src/service-worker/`) saves every page and image on the first
  visit, so the site works offline and clicks are answered from the saved copy. The build
  writes `dist/sw.js` with the current list of files; a changed file means a new version,
  which browsers install on their next visit.
- `npm run dev` removes the service worker and its saved files, so it doesn't serve old
  pages while developing. After using `npm run preview`, the first page in dev can still be
  the saved one; reload once more.

**Turning the service worker off:** replace the template in `src/service-worker/sw.js` with

```js
self.addEventListener("install", () => self.skipWaiting());
self.addEventListener("activate", async () => {
  for (const key of await caches.keys()) await caches.delete(key);
  await self.registration.unregister();
});
```

and deploy. Every visitor's browser then removes it on its next visit.

## Develop

```sh
npm install
npm run dev      # http://localhost:4321
npm run build    # output in dist/
npm run preview  # serve dist/ locally
```

## Add an artwork

1. Create a folder `src/content/artworks/<slug>/` — the slug becomes the URL (`/<slug>`).
2. Put the image in it (any size, ideally the full-resolution original).
3. Add `index.md`:

   ```md
   ---
   title: Made in Cologne, 2026
   date: 2026-09-14     # newest artwork is the home page
   image: ./made_in_cologne_2026_1.webp
   size: small          # optional, for smaller works
   draft: true          # optional, hides the artwork
   ---
   ```

Clicking an artwork leads to the next older one, wrapping around to the newest.

## Deploy

Cloudflare: build command `npm run build`, output directory `dist`.
`public/_headers` and `public/_redirects` are copied into the build.
