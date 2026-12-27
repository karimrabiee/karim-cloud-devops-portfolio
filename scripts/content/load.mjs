// Reads content/ (Markdown + YAML frontmatter), validates it and works out every generated route.
// Synchronous and dependency-light on purpose: vite.config.js, postbuild and check all import it.
import { readFileSync, readdirSync, existsSync } from 'node:fs';
import { join, basename } from 'node:path';
import { fileURLToPath } from 'node:url';
import matter from 'gray-matter';
import { TAGS, PROJECTS, CHEATSHEETS, isSeries, slugify } from './taxonomy.mjs';

export const ROOT = fileURLToPath(new URL('../../', import.meta.url));
const CONTENT = join(ROOT, 'content');

/** Drafts are built only for local preview: `npm run dev`, or BLOG_DRAFTS=1 for a build. */
export const draftsWanted = () => process.env.BLOG_DRAFTS === '1';

const DATE = /^\d{4}-\d{2}-\d{2}$/;
const toDate = (v) => (v instanceof Date ? v.toISOString().slice(0, 10) : v == null || v === '' ? undefined : String(v));
const readDir = (dir) => (existsSync(join(CONTENT, dir)) ? readdirSync(join(CONTENT, dir)).filter((f) => f.endsWith('.md') && !f.startsWith('_')).sort() : []);

function parse(dir, file) {
  const path = join(CONTENT, dir, file);
  const { data, content } = matter(readFileSync(path, 'utf8'));
  return { path, rel: `content/${dir}/${file}`, slug: basename(file, '.md'), data, body: content };
}

function validateEntry(e, kind, errors) {
  const d = e.data;
  const err = (m) => errors.push(`${e.rel}: ${m}`);
  if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(e.slug)) err('file name must be lowercase-words-with-dashes.md');
  if (!d.title || typeof d.title !== 'string') err('title is required');
  if (!d.description || String(d.description).length < 50) err('description is required (50+ characters, used for search results and link previews)');
  else if (String(d.description).length > 170) err('description is longer than 170 characters');
  for (const k of ['date_published', 'date_happened', 'updated']) {
    d[k] = toDate(d[k]);
    if (d[k] && !DATE.test(d[k])) err(`${k} must be a date like 2026-12-16`);
  }
  if (!d.date_published) err('date_published is required');
  if (kind === 'post' && !d.legacy_html && !d.date_happened) err('date_happened is required (when the work really happened)');
  if (d.updated && d.date_published && d.updated < d.date_published) err('updated is before date_published');
  if (d.date_happened && d.date_published && d.date_happened > d.date_published) err('date_happened is after date_published');
  if (d.series != null) {
    if (!isSeries(d.series)) err(`unknown series "${d.series}" (see scripts/content/taxonomy.mjs)`);
    if (!Number.isInteger(d.series_no) || d.series_no < 1) err('series_no must be a whole number from 1 when series is set');
  } else if (d.series_no != null) err('series_no is set but series is not');
  if (d.project != null && !PROJECTS[d.project]) err(`unknown project "${d.project}" (see scripts/content/taxonomy.mjs)`);
  d.tags = d.tags || [];
  if (!Array.isArray(d.tags) || d.tags.length < 1 || d.tags.length > 3) err('tags must be a list of 1 to 3 tags');
  else d.tags.forEach((t) => { if (!TAGS[t]) err(`unknown tag "${t}" (see scripts/content/taxonomy.mjs)`); });
  if (d.og_image != null && !/^\/[\w./-]+\.(png|jpe?g|webp)$/.test(d.og_image)) err('og_image must be a site path such as /images/blog/my-post.png');
  if (d.og_image && !existsSync(join(ROOT, 'public', d.og_image))) err(`og_image ${d.og_image} is not in public/`);
  if (d.canonical != null && !/^https:\/\//.test(d.canonical)) err('canonical must be an absolute https URL');
  if (d.refs != null && (!Array.isArray(d.refs) || d.refs.some((r) => !r || !r.label || !/^https:\/\//.test(r.url || '')))) err('refs must be a list of { label, url } with https URLs');
  if (d.interactive != null && typeof d.interactive !== 'boolean') err('interactive must be true or false');
  d.interactive = d.interactive === true;
  d.draft = d.draft === true;
}

function validateSimple(e, errors) {
  const d = e.data;
  const err = (m) => errors.push(`${e.rel}: ${m}`);
  if (!d.title) err('title is required');
  if (!d.description || String(d.description).length < 50) err('description is required (50+ characters)');
  d.updated = toDate(d.updated);
  if (d.updated && !DATE.test(d.updated)) err('updated must be a date like 2026-12-16');
  d.draft = d.draft === true;
}

const readingMinutes = (text) => Math.max(1, Math.ceil(text.replace(/```[\s\S]*?```/g, (m) => m.split(/\s+/).slice(0, 40).join(' ')).split(/\s+/).filter(Boolean).length / 200));

// reading time of a hand-written post: the "N min read" it already shows, so the index and the page agree
const legacyMinutes = (route) => {
  const file = join(ROOT, route, 'index.html');
  const shown = existsSync(file) && readFileSync(file, 'utf8').match(/(\d+) min read/);
  return shown ? Number(shown[1]) : 1;
};

/**
 * Loads and validates everything under content/. Throws one error listing every problem.
 * @param {{ drafts?: boolean }} [opts]
 */
export function loadContent({ drafts = draftsWanted() } = {}) {
  const errors = [];
  const keep = (e) => drafts || !e.data.draft;

  const entries = (dir, kind) => readDir(dir).map((f) => parse(dir, f)).map((e) => {
    validateEntry(e, kind, errors);
    const route = `${kind === 'post' ? 'blog' : 'til'}/${e.slug}`;
    return { ...e, kind, route, minutes: e.data.legacy_html ? legacyMinutes(route) : readingMinutes(e.body), lastmod: e.data.updated || e.data.date_published };
  });
  const allPosts = entries('posts', 'post');
  const allTils = entries('til', 'til');

  // series numbers must be unique inside a series
  const seen = new Map();
  [...allPosts, ...allTils].filter((e) => e.data.series).forEach((e) => {
    const k = `${e.data.series} #${e.data.series_no}`;
    if (seen.has(k)) errors.push(`${e.rel}: ${k} is already used by ${seen.get(k)}`);
    seen.set(k, e.rel);
  });
  [...allPosts, ...allTils].forEach((e) => {
    if (e.data.legacy_html && !existsSync(join(ROOT, e.route, 'index.html'))) errors.push(`${e.rel}: legacy_html is set but ${e.route}/index.html does not exist`);
    if (!e.data.legacy_html && existsSync(join(ROOT, e.route, 'index.html'))) errors.push(`${e.rel}: ${e.route}/index.html already exists as a hand-written page`);
  });

  const simple = (dir, allowed) => readDir(dir).map((f) => parse(dir, f)).map((e) => {
    if (allowed && !allowed[e.slug]) errors.push(`${e.rel}: no such ${dir.replace(/s$/, '')} (allowed: ${Object.keys(allowed).join(', ')})`);
    validateSimple(e, errors);
    return e;
  });
  const topics = simple('topics', TAGS);
  const projects = simple('projects', PROJECTS);
  const cheatsheets = simple('cheatsheets', CHEATSHEETS);
  const pages = simple('pages', { start: 'Start here' });

  if (errors.length) throw new Error('Content check failed:\n- ' + errors.join('\n- '));

  const byPublished = (a, b) => (b.data.date_published || '').localeCompare(a.data.date_published || '') || a.slug.localeCompare(b.slug);
  const posts = allPosts.filter(keep).sort(byPublished);
  const tils = allTils.filter(keep).sort(byPublished);
  const all = [...posts, ...tils].sort(byPublished);

  const tagHubs = Object.keys(TAGS).map((tag) => ({
    tag, label: TAGS[tag], intro: topics.find((t) => t.slug === tag && keep(t)),
    items: all.filter((e) => e.data.tags.includes(tag)),
  })).filter((h) => h.items.length);

  const happened = (e) => e.data.date_happened || e.data.date_published;
  const projectHubs = Object.keys(PROJECTS).map((slug) => ({
    slug, name: PROJECTS[slug], intro: projects.find((p) => p.slug === slug && keep(p)),
    items: all.filter((e) => e.data.project === slug).sort((a, b) => happened(a).localeCompare(happened(b)) || (a.data.series_no || 0) - (b.data.series_no || 0) || a.slug.localeCompare(b.slug)),
  })).filter((h) => h.intro || h.items.length);

  const seriesNames = [...new Set(all.map((e) => e.data.series).filter(Boolean))].sort();
  const seriesHubs = seriesNames.map((name) => ({
    name, slug: slugify(name), items: all.filter((e) => e.data.series === name).sort((a, b) => a.data.series_no - b.data.series_no),
  }));

  const sheets = cheatsheets.filter(keep).map((c) => ({ ...c, tool: CHEATSHEETS[c.slug], route: `cheatsheets/${c.slug}`, lastmod: c.data.updated }));
  const start = pages.find((p) => p.slug === 'start' && keep(p));

  const newest = (items) => items.map((e) => e.lastmod).filter(Boolean).sort().pop();
  /** route -> lastmod (YYYY-MM-DD) for every generated page */
  const lastmod = {};
  /** @type {string[]} */
  const routes = ['blog'];
  lastmod.blog = newest(posts);
  for (const e of all) if (!e.data.legacy_html) { routes.push(e.route); lastmod[e.route] = e.lastmod; }
  for (const e of all) if (e.data.legacy_html) lastmod[e.route] = e.lastmod;
  if (tils.length) { routes.push('til'); lastmod.til = newest(tils); }
  for (const h of tagHubs) { const r = `topics/${h.tag}`; routes.push(r); lastmod[r] = [newest(h.items), h.intro?.data.updated].filter(Boolean).sort().pop(); }
  for (const h of projectHubs) { const r = `projects/${h.slug}`; routes.push(r); lastmod[r] = [newest(h.items), h.intro?.data.updated].filter(Boolean).sort().pop(); }
  for (const s of seriesHubs) { const r = `blog/series/${s.slug}`; routes.push(r); lastmod[r] = newest(s.items); }
  for (const c of sheets) { routes.push(c.route); lastmod[c.route] = c.lastmod; }
  if (start) { routes.push('start'); lastmod.start = start.data.updated; }

  return { drafts, posts, tils, all, tagHubs, projectHubs, seriesHubs, sheets, start, routes, lastmod, legacyRoutes: all.filter((e) => e.data.legacy_html).map((e) => e.route) };
}
