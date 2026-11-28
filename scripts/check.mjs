// Post-build sanity checks for the portfolio. Run with: npm run check (after npm run build).
// Fails the build if the output is missing files, links to assets that do not exist,
// or the SEO URLs drift apart. No dependencies.
import { readFileSync, existsSync, statSync } from 'node:fs';
import { join } from 'node:path';

const dist = new URL('../dist/', import.meta.url).pathname;
const errors = [];
const fail = (m) => errors.push(m);
const read = (f) => readFileSync(join(dist, f), 'utf8');

const required = ['index.html', 'robots.txt', 'sitemap.xml', 'site.webmanifest', '_headers', '404.html',
  'favicon.svg', 'og-image.png', 'apple-touch-icon.png', 'Karim_Rabie_Junior_DevOps_Engineer_CV.pdf',
  'images/nimbus-final.webp', 'images/nimbus-initial.webp', 'images/pipeline-solution.webp', 'images/network-topology.webp'];
required.forEach((f) => { if (!existsSync(join(dist, f))) fail(`missing in dist: ${f}`); });
if (errors.length) { console.error(errors.join('\n')); process.exit(1); }

const html = read('index.html');
const canonical = html.match(/<link rel="canonical" href="([^"]+)"/)?.[1];
if (!canonical) fail('no canonical link');
const og = html.match(/property="og:url" content="([^"]+)"/)?.[1];
if (og !== canonical) fail(`og:url (${og}) differs from canonical (${canonical})`);
if (!read('sitemap.xml').includes(`<loc>${canonical}</loc>`)) fail('sitemap.xml does not list the canonical URL');
if (!read('robots.txt').includes(`${canonical}sitemap.xml`)) fail('robots.txt does not point at the sitemap');
if (/manus|localhost|lorem ipsum|TODO/i.test(html)) fail('placeholder or leftover text found in index.html');

// every local href/src/data-full must exist
const refs = [...html.matchAll(/(?:href|src|data-full)="([^"#?]+)"/g)].map((m) => m[1])
  .filter((u) => !/^(https?:|mailto:|data:|\/\/)/.test(u));
refs.forEach((u) => {
  const p = u.replace(/^\.?\//, '');
  if (p && !existsSync(join(dist, p))) fail(`broken local reference: ${u}`);
});

// single H1, unique ids
if ((html.match(/<h1[\s>]/g) || []).length !== 1) fail('page must have exactly one <h1>');
const ids = [...html.matchAll(/\sid="([^"]+)"/g)].map((m) => m[1]);
const dup = ids.filter((id, i) => ids.indexOf(id) !== i);
if (dup.length) fail(`duplicate ids: ${[...new Set(dup)].join(', ')}`);

// every image has alt text
[...html.matchAll(/<img\b[^>]*>/g)].forEach((m) => { if (!/\salt="/.test(m[0])) fail(`img without alt: ${m[0].slice(0, 80)}`); });

// size budget for the first page load (HTML + CSS + JS), in KB
const assets = [...html.matchAll(/(?:href|src)="([^"]*\.(?:css|js))"/g)].map((m) => m[1]).filter((u) => !u.startsWith('http'));
const kb = [join(dist, 'index.html'), ...assets.map((a) => join(dist, a.replace(/^\.?\//, '')))]
  .filter(existsSync).reduce((n, f) => n + statSync(f).size, 0) / 1024;
console.log(`first-load HTML+CSS+JS: ${kb.toFixed(1)} KB (uncompressed)`);
if (kb > 250) fail(`first-load budget exceeded: ${kb.toFixed(1)} KB > 250 KB`);

if (errors.length) { console.error('\nCheck failed:\n- ' + errors.join('\n- ')); process.exit(1); }
console.log('All checks passed.');
