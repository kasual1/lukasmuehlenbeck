// Writes dist/_redirects for Cloudflare. A file whose name starts with "_" is not a route in
// Astro, so the name comes in as a parameter.
import type { APIRoute, GetStaticPaths } from "astro";
import { getArtworks } from "../lib/artworks";

export const getStaticPaths = (() => [{ params: { file: "_redirects" } }]) satisfies GetStaticPaths;

export const GET: APIRoute = async () => {
  const [newest] = await getArtworks();
  const rules = `# Home page: the newest artwork. 302, not 301: the target changes with each new artwork,
# and browsers keep a 301 for good.
/ /${newest.id} 302

# Old URLs from the hand-written site
/pages/made_in_cologne_2026.html /koelner_stange 301
/pages/kreuz_auf_banane.html /banane_mit_kreuz 301

# Renamed artworks
/made_in_cologne_2026 /koelner_stange 301
/made_in_cologne_2026.html /koelner_stange 301
/kreuz_auf_banane /banane_mit_kreuz 301
/kreuz_auf_banane.html /banane_mit_kreuz 301
`;
  return new Response(rules);
};
