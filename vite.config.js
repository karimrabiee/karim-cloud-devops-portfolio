import { defineConfig } from "vite";
import { fileURLToPath } from "node:url";

// One HTML entry per page. Each page lives in its own folder (portfolio/index.html, blog/<post>/index.html, ...)
// so URLs end with a slash and work the same on GitHub Pages, Cloudflare Pages and the dev server.
export const routes = [
  "", "portfolio", "resume", "journey", "blog", "contact", "terminal", "infrastructure", "design-system",
  "blog/pin-actions-by-sha", "blog/console-before-terraform", "blog/github-actions-oidc-aws", "blog/waf-block-count",
  "blog/dev-single-az-prod-multi-az", "blog/serverless-image-pipeline",
];
const input = Object.fromEntries(
  routes.map((r) => [r || "index", fileURLToPath(new URL(r ? `./${r}/index.html` : "./index.html", import.meta.url))])
);

// base "./" keeps every asset relative, so the site works at a sub-path such as /karim-cloud-devops-portfolio/.
export default defineConfig({
  base: "./",
  build: { rollupOptions: { input } },
});
