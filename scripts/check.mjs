// Post-build sanity checks for the portfolio. Run with: npm run check (after npm run build).
// Fails if the output is missing files, links to files that do not exist, or the SEO URLs drift apart.
// No dependencies.
import { readFileSync, existsSync, statSync, readdirSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const dist = fileURLToPath(new URL('../dist/', import.meta.url));
const SITE = 'https://karimrabiee.github.io/karim-cloud-devops-portfolio/';
const routes = ['', 'portfolio/', 'resume/', 'journey/', 'contact/', 'terminal/', 'infrastructure/', 'design-system/'];
const errors = [];
const fail = (m) => errors.push(m);
const routePaths = new Set(routes.map((route) => `/${route}`));

const required = ['robots.txt', 'sitemap.xml', 'site.webmanifest', '_headers', '404.html', '404.css', 'manus-routes.json', 'favicon.svg', 'og-image.png',
  'apple-touch-icon.png', 'llms.txt', 'fonts/SourceSans3-Latin.woff', 'fonts/InterDisplay-SemiBold.woff', 'fonts/InterDisplay-Bold.woff', 'Karim_Rabie_Junior_DevOps_Engineer_CV.pdf', 'images/nimbus-final.webp',
  'images/nimbus-initial.webp', 'images/pipeline-solution.webp', 'images/network-topology.webp',
  ...routes.map((r) => `${r}index.html`)];
required.forEach((f) => { if (!existsSync(join(dist, f))) fail(`missing in dist: ${f}`); });
if (errors.length) { console.error(errors.join('\n')); process.exit(1); }

const routeManifest = JSON.parse(readFileSync(join(dist, 'manus-routes.json'), 'utf8'));
const manifestPaths = new Set((routeManifest.routes || []).map((route) => route.path));
if (manifestPaths.size !== routePaths.size || [...routePaths].some((path) => !manifestPaths.has(path))) {
  fail(`manus-routes.json drift: expected ${[...routePaths].join(', ')}, found ${[...manifestPaths].join(', ')}`);
}
const cssFiles = [...(existsSync(join(dist, 'assets')) ? readdirSync(join(dist, 'assets')) : [])]
  .filter((file) => file.endsWith('.css'));
if (!cssFiles.length) fail('missing emitted CSS asset in dist/assets');
const css = cssFiles.map((file) => readFileSync(join(dist, 'assets', file), 'utf8')).join('\n');
if (/url\(['"]?\/fonts\//.test(css) || /url\(['"]?\/(?!\/)/.test(css)) fail('styles.css contains root-relative asset URLs; use project-subpath-safe relative URLs');
if (!/\.site-header \.site-nav>a\{display:inline-flex\}/.test(css) || !/\.site-header \.site-nav>a\{display:block\}/.test(css)) fail('shared navigation visibility overrides are missing');

const shellCv = new Set();
const shellLabels = ['About','Portfolio','Resume','Journey','Notes','Contact','Terminal','Infrastructure','Design system'];
for (const route of routes) {
  const html = readFileSync(join(dist, route, 'index.html'), 'utf8');
  const cvRefs = [...html.matchAll(/href=\"([^\"]+Karim_Rabie_Junior_DevOps_Engineer_CV\.pdf)\"/g)].map((m) => m[1]);
  cvRefs.forEach((ref) => shellCv.add(ref));
  if (!html.includes('aria-label=\"Availability\"')) fail(`${route || '/'}: missing shared availability label`);
  if (!html.includes('class=\"profile-brand\"')) fail(`${route || '/'}: missing shared profile brand`);
  shellLabels.forEach((label) => { if (!html.includes(`>${label}<`)) fail(`${route || '/'}: missing shell label ${label}`); });
  const activeRail = (html.match(/<nav class=\"dashboard-nav\"[\s\S]*?<\/nav>/)?.[0].match(/class=\"active\"/g) || []).length;
  if (activeRail !== 1) fail(`${route || '/'}: dashboard rail must have exactly one active item`);
}
if (shellCv.size !== 1) fail(`shell CV target drift: ${[...shellCv].join(', ')}`);
const sitemap = readFileSync(join(dist, 'sitemap.xml'), 'utf8');
const robots = readFileSync(join(dist, 'robots.txt'), 'utf8');
if (!robots.includes(`${SITE}sitemap.xml`)) fail('robots.txt does not point at the sitemap');

let firstLoad = 0;
for (const route of routes) {
  const file = join(dist, route, 'index.html');
  const html = readFileSync(file, 'utf8');
  const where = `/${route}`;
  const url = SITE + route;
  const canonical = html.match(/<link rel="canonical" href="([^"]+)"/)?.[1];
  if (canonical !== url) fail(`${where}: canonical is ${canonical}, expected ${url}`);
  if (html.match(/property="og:url" content="([^"]+)"/)?.[1] !== url) fail(`${where}: og:url differs from canonical`);
  if (!sitemap.includes(`<loc>${url}</loc>`)) fail(`${where}: not listed in sitemap.xml`);
  if (/\{\{[A-Z_]+\}\}/.test(html)) fail(`${where}: unreplaced template placeholder`);
  if (/localhost|lorem ipsum|TODO|Cursor prompt|Claude prompt|internal review|directive/i.test(html)) fail(`${where}: placeholder, prompt, or internal review text found`);
  if (/(?:href|src|data-full)="\/(?!\/)/.test(html)) fail(`${where}: root-relative asset path breaks GitHub Pages project subpath`);
  if (/rel="stylesheet"[^>]*href="https?:/.test(html) || /fonts\.(googleapis|gstatic)\.com/.test(html)) fail(`${where}: external stylesheet or font host found; fonts must be self-hosted`);
  if ((html.match(/<h1[\s>]/g) || []).length !== 1) fail(`${where}: must have exactly one <h1>`);
  if (!/<title>[^<]{10,}<\/title>/.test(html)) fail(`${where}: missing or short <title>`);
  if (!/<meta name="description" content="[^"]{50,}"/.test(html)) fail(`${where}: missing or short meta description`);
  const ids = [...html.matchAll(/\sid="([^"]+)"/g)].map((m) => m[1]);
  const dup = ids.filter((id, i) => ids.indexOf(id) !== i);
  if (dup.length) fail(`${where}: duplicate ids: ${[...new Set(dup)].join(', ')}`);
  [...html.matchAll(/<img\b[^>]*>/g)].forEach((m) => { if (!/\salt="/.test(m[0])) fail(`${where}: img without alt`); });
  // every local reference must exist, resolved from the page's own folder
  const refs = [...html.matchAll(/(?:href|src|data-full)="([^"#?]+)"/g)].map((m) => m[1]).filter((u) => !/^(https?:|mailto:|data:|\/\/)/.test(u));
  refs.forEach((u) => {
    const target = u.startsWith('/') ? join(dist, u) : join(dirname(file), u);
    if (!existsSync(target)) fail(`${where}: broken local reference ${u}`);
    else if (statSync(target).isDirectory() && !existsSync(join(target, 'index.html'))) fail(`${where}: folder link without index.html ${u}`);
  });
  // in-page anchors must point at an id on the same page
  [...html.matchAll(/href="#([^"]+)"/g)].map((m) => m[1]).forEach((a) => { if (!ids.includes(a)) fail(`${where}: anchor #${a} has no target`); });
  // first-load budget per page (HTML + CSS + JS, uncompressed)
  const assets = [...html.matchAll(/(?:href|src)="([^"]*\.(?:css|js))"/g)].map((m) => m[1]).filter((u) => !u.startsWith('http'));
  const kb = [file, ...assets.map((a) => (a.startsWith('/') ? join(dist, a) : join(dirname(file), a)))].filter(existsSync)
    .reduce((n, f) => n + statSync(f).size, 0) / 1024;
  firstLoad = Math.max(firstLoad, kb);
  if (kb > 250) fail(`${where}: first-load ${kb.toFixed(1)} KB is over the 250 KB budget`);
}
for (const file of ['index.html', '404.html']) {
  if (existsSync(join(dist, file)) && /Cursor prompt|Claude prompt|internal review|directive/i.test(readFileSync(join(dist, file), 'utf8'))) {
    fail(`${file}: internal implementation text must not ship`);
  }
}
console.log(`pages checked: ${routes.length}, largest first load (HTML+CSS+JS): ${firstLoad.toFixed(1)} KB uncompressed`);
if (errors.length) { console.error('\nCheck failed:\n- ' + errors.join('\n- ')); process.exit(1); }
console.log('All checks passed.');
