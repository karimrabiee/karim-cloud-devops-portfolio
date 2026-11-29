import { defineConfig } from "vite";
import { fileURLToPath } from "node:url";

// One HTML entry per page. Each page lives in its own folder (portfolio/index.html, ...)
// so the URLs are /portfolio/, /resume/ ... on any static host, in dev and in production.
const pages = ["", "portfolio", "resume", "journey", "contact", "terminal", "infrastructure", "design-system"];
const input = Object.fromEntries(
  pages.map((p) => [p || "index", fileURLToPath(new URL(p ? `./${p}/index.html` : "./index.html", import.meta.url))])
);

export default defineConfig({
  base: "./",
  build: { rollupOptions: { input } },
});
