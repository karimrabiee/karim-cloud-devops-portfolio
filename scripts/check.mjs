// Post-build checks. Run with: npm run check (after npm run build).
// Fails if a page is missing, a link or asset is broken, SEO URLs drift, or a page breaks the site's contracts. No dependencies.
import { readFileSync, existsSync, statSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { routes } from '../vite.config.js';

const root = fileURLToPath(new URL('../', import.meta.url));
const dist = join(root, 'dist') + '/';
const SITE = (process.env.VITE_SITE_URL || readFileSync(root + '.env', 'utf8').match(/^VITE_SITE_URL=(.+)$/m)?.[1] || '').trim().replace(/\/?$/, '/');
const errors = [];
const fail = (m) => errors.push(m);

const required = ['robots.txt', 'sitemap.xml', 'feed.xml', 'llms.txt', 'posts.json', 'site.webmanifest', '404.html', 'favicon.svg', 'logo-mark.svg', 'og-image.png', 'apple-touch-icon.png',
  'Karim_Rabie_Junior_DevOps_Engineer_CV.pdf', 'fonts/InstrumentSans-Var.woff2', 'fonts/IBMPlexMono-Regular.woff2',
  'images/karim-avatar-160.webp', 'images/badges/aws-saa.webp', 'images/badges/terraform-associate.webp', 'images/badges/aws-cloud-quest.webp', 'images/badges/isc2-candidate.webp', 'images/certs/aws-saa.webp', 'images/certs/terraform-associate.webp', 'images/certs/kodekloud-github-actions.webp', 'images/certs/kodekloud-kubernetes.webp', 'images/certs/kodekloud-docker.webp', 'images/certs/maharatech-cybersecurity.webp', 'images/nimbus-final.webp', 'images/nimbus-initial.webp', 'images/pipeline-solution.webp', 'images/network-topology.webp',
  ...routes.map((r) => (r ? `${r}/index.html` : 'index.html'))];
required.forEach((f) => { if (!existsSync(dist + f)) fail(`missing in dist: ${f}`); });
if (errors.length) { console.error(errors.join('\n')); process.exit(1); }

const sitemap = readFileSync(dist + 'sitemap.xml', 'utf8');
// posts.json feeds the search palette and the terminal: every entry must point at a built page
try {
  const { posts } = JSON.parse(readFileSync(dist + 'posts.json', 'utf8'));
  if (!Array.isArray(posts) || !posts.length) fail('posts.json has no posts');
  else posts.forEach((p) => { if (!p.title || !existsSync(dist + p.url + 'index.html')) fail(`posts.json: ${p.url} is not a built page`); });
} catch (e) { fail(`posts.json is not valid JSON: ${e.message}`); }
if (!readFileSync(dist + 'robots.txt', 'utf8').includes(`${SITE}sitemap.xml`)) fail('robots.txt does not point at the sitemap');
// files that must never be published
['666.jpg', 'images/karim-rabie.jpg', 'manus-routes.json'].forEach((f) => { if (existsSync(dist + f)) fail(`should not be published: ${f}`); });
try { execFileSync(process.execPath, [root + 'scripts/shell.mjs', '--check'], { stdio: 'pipe' }); } catch (e) { fail(`shell drift, run npm run shell: ${e.stderr || e.stdout}`); }
let largest = 0;
for (const route of routes) {
  const rel = route ? `${route}/index.html` : 'index.html';
  const file = dist + rel;
  const html = readFileSync(file, 'utf8');
  const where = `/${route ? route + '/' : ''}`;
  const url = SITE + (route ? route + '/' : '');
  if (html.includes('%VITE_')) fail(`${where}: unreplaced %VITE_...% placeholder`);
  if (html.match(/<link rel="canonical" href="([^"]+)"/)?.[1] !== url) fail(`${where}: canonical differs from ${url}`);
  if (html.match(/property="og:url" content="([^"]+)"/)?.[1] !== url) fail(`${where}: og:url differs from canonical`);
  if (!sitemap.includes(`<loc>${url}</loc>`)) fail(`${where}: not in sitemap.xml`);
  if (/\{\{[A-Z_]+\}\}/.test(html)) fail(`${where}: unreplaced template placeholder`);
  if (/manus|localhost|lorem ipsum|TODO|aditya/i.test(html)) fail(`${where}: leftover or foreign text found`);
  if (/fonts\.(googleapis|gstatic)\.com/.test(html)) fail(`${where}: external font host found`);
  if (/\sstyle="/.test(html)) fail(`${where}: inline style attribute (blocked by the CSP)`);
  if ((html.match(/<h1[\s>]/g) || []).length !== 1) fail(`${where}: must have exactly one <h1>`);
  if (!/<title>[^<]{10,}<\/title>/.test(html) || !/<meta name="description" content="[^"]{50,}"/.test(html)) fail(`${where}: weak title or description`);
  if ((html.match(/aria-current="page"/g) || []).length < 2) fail(`${where}: navigation has no aria-current="page"`);
  const ids = [...html.matchAll(/\sid="([^"]+)"/g)].map((m) => m[1]);
  const dup = ids.filter((id, i) => ids.indexOf(id) !== i);
  if (dup.length) fail(`${where}: duplicate ids: ${[...new Set(dup)].join(', ')}`);
  [...html.matchAll(/<img\b[^>]*>/g)].forEach((m) => { if (!/\salt="/.test(m[0])) fail(`${where}: img without alt`); });
  [...html.matchAll(/(?:href|src|data-full)="([^"#?]+)"/g)].map((m) => m[1]).filter((u) => !/^(https?:|mailto:|data:|\/\/)/.test(u)).forEach((u) => {
    const t = u.startsWith('/') ? dist + u.slice(1) : join(dirname(file), u);
    if (!existsSync(t)) fail(`${where}: broken local reference ${u}`);
  });
  [...html.matchAll(/href="#([^"]+)"/g)].map((m) => m[1]).forEach((a) => { if (!ids.includes(a)) fail(`${where}: anchor #${a} has no target`); });
  [...html.matchAll(/aria-controls="([^"]+)"/g)].map((m) => m[1]).forEach((a) => { if (!ids.includes(a)) fail(`${where}: aria-controls="${a}" has no target`); });
  // shell contract: every page carries the same top bar, footer and bottom navigation
  ['class="top"', 'class="top-nav"', 'class="foot"', 'class="bottom-nav"', 'id="main"'].forEach((c) => { if (!html.includes(c)) fail(`${where}: shell part missing: ${c}`); });
  if (!html.includes('Karim_Rabie_Junior_DevOps_Engineer_CV.pdf')) fail(`${where}: canonical CV link missing`);
  const assets = [...html.matchAll(/(?:href|src)="([^"]*\.(?:css|js))"/g)].map((m) => m[1]).filter((u) => !u.startsWith('http'));
  const kb = [file, ...assets.map((a) => (a.startsWith('/') ? dist + a.slice(1) : join(dirname(file), a)))].filter(existsSync).reduce((n, f) => n + statSync(f).size, 0) / 1024;
  largest = Math.max(largest, kb);
  if (kb > 250) fail(`${where}: first load ${kb.toFixed(1)} KB is over the 250 KB budget`);
}
console.log(`pages checked: ${routes.length}, largest first load (HTML+CSS+JS): ${largest.toFixed(1)} KB uncompressed`);
if (errors.length) { console.error('\nCheck failed:\n- ' + errors.join('\n- ')); process.exit(1); }
console.log('All checks passed.');
