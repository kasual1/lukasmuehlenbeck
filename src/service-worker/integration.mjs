// Writes dist/sw.js after each build, with the list of files to save for offline use.
// The list is every built page plus every local file those pages link to
// (stylesheets, icons, the manifest and all image sizes in srcset).
// The home page is a redirect (see dist/_redirects), so it is not saved; the worker answers it
// with a redirect to the newest artwork itself.

import { createHash } from "node:crypto";
import { readdir, readFile, writeFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import path from "node:path";

const TEMPLATE = fileURLToPath(new URL("./sw.js", import.meta.url));

/** dist/about.html -> /about, dist/index.html -> / */
function pageUrl(file) {
  const name = file.split(path.sep).join("/").slice(0, -".html".length);
  if (name === "index") return "/";
  return "/" + (name.endsWith("/index") ? name.slice(0, -"/index".length) : name);
}

function linkedFiles(html) {
  const urls = new Set();
  for (const [, value] of html.matchAll(/\s(?:src|href)="(\/[^"]*)"/g)) urls.add(value);
  for (const [, value] of html.matchAll(/\ssrcset="([^"]*)"/g)) {
    for (const candidate of value.split(",")) urls.add(candidate.trim().split(/\s+/)[0]);
  }
  return urls;
}

export default function serviceWorker() {
  return {
    name: "service-worker",
    hooks: {
      "astro:build:done": async ({ dir, logger }) => {
        const outDir = fileURLToPath(dir);
        const htmlFiles = (await readdir(outDir, { recursive: true })).filter(
          // Skip the Google ownership file, it is not part of the site, and the home page, a redirect.
          (file) => file.endsWith(".html") && !path.basename(file).startsWith("google") && pageUrl(file) !== "/",
        );

        const redirects = await readFile(path.join(outDir, "_redirects"), "utf8");
        const home = redirects.match(/^\/\s+(\S+)\s+302\s*$/m)?.[1];
        if (!home) throw new Error("dist/_redirects has no 302 rule for the home page");

        const urls = new Set();
        for (const file of htmlFiles) {
          urls.add(pageUrl(file));
          const html = await readFile(path.join(outDir, file), "utf8");
          for (const url of linkedFiles(html)) urls.add(url);
        }

        // Linked pages are already in the list under their clean URL; keep only real files and pages.
        const pages = new Set(htmlFiles.map(pageUrl));
        const precache = [...urls].filter((url) => pages.has(url) || path.extname(url)).sort();

        // The version changes whenever any saved file changes, which makes browsers install the new worker.
        const hash = createHash("sha256");
        for (const url of precache) {
          const file = pages.has(url) ? htmlFiles.find((f) => pageUrl(f) === url) : url.slice(1);
          hash.update(url).update(await readFile(path.join(outDir, file)));
        }
        hash.update(home);
        const version = hash.digest("hex").slice(0, 12);

        const template = await readFile(TEMPLATE, "utf8");
        const sw = template
          .replace("__VERSION__", version)
          .replace("__HOME__", JSON.stringify(home))
          .replace("__PRECACHE_URLS__", JSON.stringify(precache, null, 2));
        await writeFile(path.join(outDir, "sw.js"), sw);
        logger.info(`sw.js written: ${precache.length} files, version ${version}`);
      },
    },
  };
}
