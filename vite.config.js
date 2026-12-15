import { defineConfig } from "vite";
import { fileURLToPath } from "node:url";
import { execSync } from "node:child_process";

// One HTML entry per page. Each page lives in its own folder (portfolio/index.html, blog/<post>/index.html, ...)
// so URLs end with a slash and work the same on GitHub Pages, Cloudflare Pages and the dev server.
export const routes = [
  "", "portfolio", "resume", "journey", "blog", "contact", "terminal", "infrastructure", "design-system",
  "blog/console-before-terraform", "blog/github-actions-oidc-aws", "blog/waf-block-count",
  "blog/dev-single-az-prod-multi-az", "blog/serverless-image-pipeline",
];
const input = Object.fromEntries(
  routes.map((r) => [r || "index", fileURLToPath(new URL(r ? `./${r}/index.html` : "./index.html", import.meta.url))])
);

// Build stamp: the commit this build came from, added to every footer at build time (no runtime JS).
function commitSha() {
  const env = process.env.CF_PAGES_COMMIT_SHA || process.env.GITHUB_SHA;
  if (env) return env.trim();
  try { return execSync("git rev-parse HEAD", { stdio: ["ignore", "pipe", "ignore"] }).toString().trim(); } catch { return ""; }
}
const sha = commitSha();
const buildStamp = {
  name: "build-stamp",
  transformIndexHtml(html) {
    if (!/^[0-9a-f]{7,40}$/i.test(sha)) return html;
    const day = new Date().toISOString().slice(0, 10);
    const stamp = `<span>·</span><span class="build">build <a href="https://github.com/karimrabiee/karim-cloud-devops-portfolio/commit/${sha}">${sha.slice(0, 7)}</a> · ${day}</span>`;
    return html.replace(/(<footer class="foot">[\s\S]*?<p>[\s\S]*?)(<\/p>)/, `$1${stamp}$2`);
  },
};

// base "./" keeps every asset relative, so the site works at a sub-path such as /karim-cloud-devops-portfolio/.
export default defineConfig({
  base: "./",
  plugins: [buildStamp],
  build: { rollupOptions: { input } },
});
