// Post-build sanity checks for the portfolio. Run with: npm run check (after npm run build).
// Fails if the output is missing files, links to files that do not exist, or the SEO URLs drift apart.
// No dependencies.
import { readFileSync, existsSync, statSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const dist = fileURLToPath(new URL('../dist/', import.meta.url));
const SITE = 'https://karim-cloud-devops-portfolio.pages.dev/';
const routes = ['', 'portfolio/', 'resume/', 'journey/', 'contact/', 'terminal/', 'infrastructure/', 'design-system/'];
const errors = [];
const fail = (m) => errors.push(m);

const required = ['robots.txt', 'sitemap.xml', 'site.webmanifest', '_headers', '404.html', 'favicon.svg', 'og-image.png',
  'apple-touch-icon.png', 'llms.txt', 'fonts/SourceSans3-Latin.woff', 'fonts/InterDisplay-SemiBold.woff', 'fonts/InterDisplay-Bold.woff', 'Karim_Rabie_Junior_DevOps_Engineer_CV.pdf', 'images/nimbus-final.webp',
  'images/nimbus-initial.webp', 'images/pipeline-solution.webp', 'images/network-topology.webp',
  ...routes.map((r) => `${r}index.html`)];
required.forEach((f) => { if (!existsSync(join(dist, f))) fail(`missing in dist: ${f}`); });
if (errors.length) { console.error(errors.join('\n')); process.exit(1); }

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
  if (/manus|localhost|lorem ipsum|TODO/i.test(html)) fail(`${where}: placeholder or leftover text found`);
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
console.log(`pages checked: ${routes.length}, largest first load (HTML+CSS+JS): ${firstLoad.toFixed(1)} KB uncompressed`);
if (errors.length) { console.error('\nCheck failed:\n- ' + errors.join('\n- ')); process.exit(1); }
console.log('All checks passed.');
