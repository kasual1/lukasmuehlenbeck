// @ts-check
import { defineConfig } from "astro/config";
import serviceWorker from "./src/service-worker/integration.mjs";

export default defineConfig({
  site: "https://lukasmuehlenbeck.com",
  trailingSlash: "never",
  build: {
    // about.html instead of about/index.html, so Cloudflare serves /about without a trailing slash
    format: "file",
  },
  integrations: [serviceWorker()],
});
