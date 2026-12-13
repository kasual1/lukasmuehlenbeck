// Writes dist/sitemap.xml: every page search engines should find, with the date it last changed.
// Its address is in public/robots.txt; submit it once in Google Search Console as well.
import type { APIRoute } from "astro";
import { getArtworks } from "../lib/artworks";

export const GET: APIRoute = async ({ site }) => {
  const artworks = await getArtworks();
  const entries = [
    ...artworks.map((a) => ({ path: `/${a.id}`, lastmod: a.data.date })),
    { path: "/about", lastmod: undefined },
  ];
  const urls = entries
    .map(({ path, lastmod }) => {
      const date = lastmod ? `<lastmod>${lastmod.toISOString().slice(0, 10)}</lastmod>` : "";
      return `  <url><loc>${new URL(path, site)}</loc>${date}</url>`;
    })
    .join("\n");
  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls}
</urlset>
`;
  return new Response(xml, { headers: { "Content-Type": "application/xml" } });
};
