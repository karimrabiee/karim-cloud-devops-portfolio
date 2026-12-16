import { defineConfig } from "vite";
import { fileURLToPath } from "node:url";
import { loadContent } from "./scripts/content/load.mjs";
import { contentPages } from "./scripts/content/vite-plugin.mjs";

// One HTML entry per page. Each page lives in its own folder (portfolio/index.html, blog/<post>/index.html, ...)
// so URLs end with a slash and work the same on GitHub Pages, Cloudflare Pages and the dev server.
// Hand-written pages are listed here. Blog pages come from content/ (see docs/BLOG.md) and are registered
// automatically: never add a post here.
export const staticRoutes = [
  "", "portfolio", "resume", "journey", "contact", "terminal", "infrastructure", "design-system",
];
const content = loadContent();
export const lastmod = content.lastmod;
export const routes = [...staticRoutes, ...content.legacyRoutes, ...content.routes];

const input = Object.fromEntries(
  routes.map((r) => [r || "index", fileURLToPath(new URL(r ? `./${r}/index.html` : "./index.html", import.meta.url))])
);

// base "./" keeps every asset relative, so the site works at a sub-path such as /karim-cloud-devops-portfolio/.
export default defineConfig({
  base: "./",
  plugins: [contentPages()],
  // generated pages are not files on disk, so only scan the hand-written ones for dependencies
  optimizeDeps: { entries: ["index.html", "*/index.html", "blog/*/index.html"] },
  build: { rollupOptions: { input } },
});
