// Builds the HTML of every generated page (posts, TIL, blog index, hubs, cheat sheets, start page)
// and the RSS feed. The header, sidebar, footer and dialogs are copied from a hand-written page
// (contact/index.html), so generated pages always match the rest of the site.
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { ROOT, loadContent } from './load.mjs';
import { createMarkdown } from './markdown.mjs';
import { TAGS, PROJECTS, PROJECT_META, slugify } from './taxonomy.mjs';

export const SHELL_SOURCE = 'contact/index.html';
const AUTHOR = 'Karim Rabie Eladl';
const SITE_NAME = 'Karim Rabie';
const DEFAULT_OG = '/og-image.png';
const CSP = "default-src 'self'; script-src 'self'; style-src 'self'; img-src 'self' data:; font-src 'self'; connect-src 'self'; object-src 'none'; base-uri 'self'; form-action 'self'";

export function siteUrl() {
  const env = readFileSync(join(ROOT, '.env'), 'utf8');
  const site = (process.env.VITE_SITE_URL || env.match(/^VITE_SITE_URL=(.+)$/m)?.[1] || '').trim().replace(/\/?$/, '/');
  if (!/^https?:\/\//.test(site)) throw new Error('VITE_SITE_URL must be an absolute URL');
  return site;
}

const esc = (s) => String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const json = (o) => JSON.stringify(o).replace(/</g, '\\u003c');
const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const LONG_MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
const monthYear = (d) => `${MONTHS[+d.slice(5, 7) - 1]} ${d.slice(0, 4)}`;
const longMonthYear = (d) => `${LONG_MONTHS[+d.slice(5, 7) - 1]} ${d.slice(0, 4)}`;
const fullDate = (d) => `${+d.slice(8, 10)} ${MONTHS[+d.slice(5, 7) - 1]} ${d.slice(0, 4)}`;
const withDot = (t) => (/[.?!:]$/.test(t) ? esc(t) : `${esc(t)}<span class="dot">.</span>`);
const depthPrefix = (route) => '../'.repeat(route.split('/').length);
const seriesLabel = (e) => (e.data.series ? `${e.data.series} #${e.data.series_no}` : '');

/** Splits the shared page shell out of a hand-written page once per build. */
function loadShell() {
  const src = readFileSync(join(ROOT, SHELL_SOURCE), 'utf8');
  const bodyStart = src.indexOf('<body>');
  const mainStart = src.indexOf('<main');
  const mainEnd = src.indexOf('</main>') + '</main>'.length;
  if (bodyStart < 0 || mainStart < 0 || mainEnd < 7) throw new Error(`${SHELL_SOURCE}: cannot find <body> and <main> to copy the page shell`);
  const clean = (html) => html.replace(/ aria-current="page"/g, '').replace(/(href|src)="\.\.\//g, '$1="{{R}}');
  return { before: clean(src.slice(bodyStart, mainStart)), after: clean(src.slice(mainEnd)) };
}

/** One full HTML document in the site's shell. */
function page(shell, SITE, { route, title, fullTitle: fixedTitle, description, type = 'website', image, imageAlt, jsonld = [], main, canonical, noindex, interactive, nav = 'blog' }) {
  const R = depthPrefix(route);
  const url = SITE + route + '/';
  const img = SITE + (image || DEFAULT_OG).replace(/^\//, '');
  const markNav = (html) => html.replaceAll(`<a href="{{R}}${nav}/"`, `<a href="{{R}}${nav}/" aria-current="page"`).replaceAll('{{R}}', R);
  const fullTitle = fixedTitle || `${title} | ${SITE_NAME}`;
  return `<!doctype html>
<html lang="en" data-root="${R}">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <title>${esc(fullTitle)}</title>
  <meta name="description" content="${esc(description)}" />
  <meta name="author" content="${AUTHOR}" />
  <meta name="robots" content="${noindex ? 'noindex, follow' : 'index, follow, max-image-preview:large'}" />
  <meta http-equiv="Content-Security-Policy" content="${CSP}" />
  <link rel="canonical" href="${esc(canonical || url)}" />
  <link rel="alternate" type="application/rss+xml" title="Karim Rabie: blog" href="${SITE}feed.xml" />
  <meta name="color-scheme" content="light dark" />
  <meta name="theme-color" content="#f4f6fb" />
  <meta name="mobile-web-app-capable" content="yes" />
  <meta name="apple-mobile-web-app-capable" content="yes" />
  <meta name="apple-mobile-web-app-title" content="Karim Rabie" />
  <meta property="og:type" content="${type}" />
  <meta property="og:site_name" content="${SITE_NAME}" />
  <meta property="og:locale" content="en_US" />
  <meta property="og:title" content="${esc(fullTitle)}" />
  <meta property="og:description" content="${esc(description)}" />
  <meta property="og:url" content="${url}" />
  <meta property="og:image" content="${img}" />
  <meta property="og:image:width" content="1200" />
  <meta property="og:image:height" content="630" />
  <meta property="og:image:alt" content="${esc(imageAlt || 'Karim Rabie, DevOps and Cloud Engineer: AWS, Terraform and CI/CD')}" />
  <meta name="twitter:card" content="summary_large_image" />
  <meta name="twitter:title" content="${esc(fullTitle)}" />
  <meta name="twitter:description" content="${esc(description)}" />
  <meta name="twitter:image" content="${img}" />
  <link rel="icon" href="/favicon.svg" type="image/svg+xml" />
  <link rel="icon" href="/favicon-32.png" sizes="32x32" type="image/png" />
  <link rel="apple-touch-icon" href="/apple-touch-icon.png" />
  <link rel="manifest" href="/site.webmanifest" />
  <link rel="preload" href="/fonts/Poppins-400.woff2" as="font" type="font/woff2" crossorigin />
  <link rel="preload" href="/fonts/SpaceGrotesk-Var.woff2" as="font" type="font/woff2" crossorigin />
  <script src="${R}theme-init.js"></script>
  <script type="module" src="/script.js"></script>
  <link rel="stylesheet" href="/styles.css" />
  <link rel="stylesheet" href="/content.css" />
  <link rel="stylesheet" href="/code-theme.css" />
${interactive ? '  <link rel="stylesheet" href="/blog-interactive.css" />\n  <script type="module" src="/blog-interactive.js"></script>\n' : ''}${jsonld.map((o) => `  <script type="application/ld+json">${json(o)}</script>`).join('\n')}
</head>
${markNav(shell.before)}${main(R)}${markNav(shell.after)}`;
}

function breadcrumbs(SITE, trail) {
  return {
    '@context': 'https://schema.org', '@type': 'BreadcrumbList',
    itemListElement: [['Karim Rabie', ''], ...trail].map(([name, route], i) => ({ '@type': 'ListItem', position: i + 1, name, item: SITE + (route ? route + '/' : '') })),
  };
}

const tagLinks = (tags, R) => `<ul class="tag-list tag-links" aria-label="Topics">${tags.map((t) => `<li><a href="${R}topics/${t}/">${esc(TAGS[t])}</a></li>`).join('')}</ul>`;

function entryMeta(e) {
  const d = e.data;
  const parts = [];
  if (d.date_happened) parts.push(`Worked on: ${longMonthYear(d.date_happened)}`);
  parts.push(`Published <time datetime="${d.date_published}">${fullDate(d.date_published)}</time>`);
  if (d.updated && d.updated !== d.date_published) parts.push(`Updated <time datetime="${d.updated}">${fullDate(d.updated)}</time>`);
  parts.push(`${e.minutes} min read`);
  return parts.join(' · ');
}

/** Card used on the blog index and every hub. Same markup as the original hand-written blog index. */
function card(e, R) {
  const d = e.data;
  const cats = d.tags.map((t) => TAGS[t]).join('|');
  const text = [d.title, d.description, ...d.tags.map((t) => TAGS[t]), d.series || '', e.kind === 'til' ? 'til' : ''].join(' ').toLowerCase();
  const thumb = d.og_image ? d.og_image.replace(/\.(png|jpe?g)$/, '.webp') : null;
  const label = [e.kind === 'til' ? 'TIL' : '', seriesLabel(e), monthYear(d.date_happened || d.date_published), `${e.minutes} min read`].filter(Boolean).join(' · ');
  return `<a class="post${thumb ? '' : ' post-text'}" href="${R}${e.route}/" data-cats="${esc(cats)}" data-text="${esc(text)}">${thumb ? `<img src="${thumb}" width="1200" height="630" alt="" loading="lazy" decoding="async" />` : ''}<div><p class="meta">${esc(label)}</p><h2>${esc(d.title)}</h2><p class="excerpt">${esc(d.description)}</p><ul class="tag-list">${d.tags.map((t) => `<li>${esc(TAGS[t])}</li>`).join('')}</ul></div></a>`;
}

const list = (items, R, id) => `<div class="post-list"${id ? ` id="${id}"` : ''}>${items.map((e) => card(e, R)).join('')}</div>`;

/** prev/next: inside the project story (by date it happened), else inside the series. */
function neighbours(e, c) {
  let seq = null; let label = '';
  if (e.data.project) { seq = c.projectHubs.find((h) => h.slug === e.data.project)?.items; label = `the ${PROJECTS[e.data.project]} story`; }
  else if (e.data.series) { seq = c.seriesHubs.find((s) => s.name === e.data.series)?.items; label = e.data.series; }
  if (!seq) return null;
  const i = seq.indexOf(e);
  return { prev: seq[i - 1], next: seq[i + 1], label };
}

function entryPage(e, c, md, shell, SITE) {
  const d = e.data;
  const isPost = e.kind === 'post';
  const parent = isPost ? ['Blog', 'blog'] : ['TIL', 'til'];
  const url = SITE + e.route + '/';
  const image = d.og_image || DEFAULT_OG;
  const nb = neighbours(e, c);
  const body = md.render(e.body);
  const jsonld = [
    {
      '@context': 'https://schema.org', '@type': 'BlogPosting', headline: d.title, description: d.description,
      datePublished: d.date_published, dateModified: d.updated || d.date_published, image: SITE + image.replace(/^\//, ''),
      author: { '@type': 'Person', name: AUTHOR, url: SITE }, publisher: { '@type': 'Person', name: AUTHOR, url: SITE },
      mainEntityOfPage: url, url, inLanguage: 'en', keywords: d.tags.map((t) => TAGS[t]).join(', '),
      ...(d.series ? { isPartOf: { '@type': 'CreativeWorkSeries', name: d.series, url: `${SITE}blog/series/${slugify(d.series)}/` }, position: d.series_no } : {}),
      wordCount: e.body.split(/\s+/).filter(Boolean).length,
    },
    breadcrumbs(SITE, [parent, [d.title, e.route]]),
  ];
  return page(shell, SITE, {
    route: e.route, title: d.title, description: d.description, type: 'article', image, imageAlt: d.title, jsonld, canonical: d.canonical,
    noindex: d.draft, interactive: d.interactive,
    main: (R) => `<main id="main" class="main">
        <p class="crumbs"><a href="${R}${parent[1]}/">← ${isPost ? 'All posts' : 'All TIL notes'}</a></p>
        <header class="page-head article-head">${d.draft ? '<p class="draft-flag">Draft: not published</p>' : ''}${d.series ? `<p class="series-label"><a href="${R}blog/series/${slugify(d.series)}/">${esc(seriesLabel(e))}</a></p>` : isPost ? '' : '<p class="series-label">TIL</p>'}<p class="meta">${entryMeta(e)}</p><h1>${withDot(d.title)}</h1><span class="bar"></span><p class="lead">${esc(d.description)}</p></header>
        <div class="prose${d.interactive ? ' ix' : ''}">
${body}</div>
        ${d.refs?.length ? `<section class="post-refs" aria-label="Sources"><p class="label">Commits and pull requests</p><ul>${d.refs.map((r) => `<li><a href="${esc(r.url)}" target="_blank" rel="noopener noreferrer">${esc(r.label)}</a></li>`).join('')}</ul></section>` : ''}
        ${tagLinks(d.tags, R)}
        ${d.project ? `<p class="story-link">Part of <a href="${R}projects/${d.project}/">the ${esc(PROJECTS[d.project])} story</a>, in the order the work happened.</p>` : ''}
        ${nb && (nb.prev || nb.next) ? `<nav class="post-nav" aria-label="More in ${esc(nb.label)}">${nb.prev ? `<a class="prev" href="${R}${nb.prev.route}/"><span class="label">← Previous</span>${esc(nb.prev.data.title)}</a>` : '<span></span>'}${nb.next ? `<a class="next" href="${R}${nb.next.route}/"><span class="label">Next →</span>${esc(nb.next.data.title)}</a>` : ''}</nav>` : ''}
        <div class="article-foot"><a class="text-link" href="${R}${parent[1]}/">← Back to ${isPost ? 'all posts' : 'all TIL notes'}</a><button class="chip" type="button" data-copy-url><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 9h10v10H9zM5 15V5h10"/></svg> Copy link</button><a class="text-link" href="${R}portfolio/">See the projects →</a></div>
      </main>`,
  });
}

function blogIndex(c, shell, SITE) {
  const posts = c.posts;
  const tagCounts = Object.keys(TAGS).map((t) => [TAGS[t], posts.filter((p) => p.data.tags.includes(t)).length]).filter(([, n]) => n).sort((a, b) => b[1] - a[1]);
  const years = [...new Set(posts.map((p) => p.data.date_published.slice(0, 4)))];
  const yearCounts = years.map((y) => `${y}<span>${posts.filter((p) => p.data.date_published.startsWith(y)).length}</span>`).join(' ');
  // title and description kept from the original hand-written blog index
  const description = 'Field notes from Karim Rabie on AWS, Terraform, GitHub Actions OIDC, WAF testing and serverless pipelines. Each post explains one decision and its limits.';
  return page(shell, SITE, {
    route: 'blog', title: 'Blog', fullTitle: 'Blog | Karim Rabie, DevOps and Cloud Engineer', description,
    jsonld: [breadcrumbs(SITE, [['Blog', 'blog']])],
    main: (R) => `<main id="main" class="main">
        <header class="page-head"><h1>Blog<span class="dot">.</span></h1><span class="bar"></span><p class="lead">Field notes from my AWS, Terraform and CI/CD projects. Each post explains one decision and its limits.</p></header>
        ${c.start ? `<p class="start-line"><a class="text-link" href="${R}start/">New here? Start here →</a></p>` : ''}
        ${browseNav(c, R)}
        <div class="blog-tools"><span class="blog-meta"><span id="post-count">${posts.length}</span> posts · ${years.join(', ')}</span>
          <label class="search-box"><span class="sr-only">Search posts</span><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="11" cy="11" r="6.500"/><path d="m20 20-4.200-4.200"/></svg><input id="blog-search" type="search" placeholder="Search posts…" autocomplete="off" /></label></div>
        <p class="year-counts">${yearCounts}</p>
        <div class="chips blog-cats" role="group" aria-label="Filter by topic"><button class="chip" type="button" data-cat="all" aria-pressed="true">All<span class="count">${posts.length}</span></button>${tagCounts.map(([label, n]) => `<button class="chip" type="button" data-cat="${esc(label)}" aria-pressed="false">${esc(label)}<span class="count">${n}</span></button>`).join('')}</div>
        ${list(posts, R, 'post-list')}
        <p class="no-results" id="no-posts" hidden>No posts match that search.</p>
        ${c.tils.length ? `<section class="sec"><h2 class="sec-title">Today I learned<span class="count">${c.tils.length}</span></h2><ul class="writing-list">${c.tils.slice(0, 5).map((t) => `<li><time datetime="${t.data.date_published}">${monthYear(t.data.date_published)}</time><a href="${R}${t.route}/">${esc(t.data.title)}</a></li>`).join('')}</ul><p class="cta-line"><a class="text-link" href="${R}til/">All TIL notes →</a></p></section>` : ''}
      </main>`,
  });
}

/** Static links to series, projects, topics and cheat sheets (work without JavaScript). */
function browseNav(c, R) {
  const row = (label, links) => (links.length ? `<div class="browse-row"><span class="label">${label}</span><ul>${links.join('')}</ul></div>` : '');
  return `<nav class="browse" aria-label="Browse the blog">${[
    row('Stories', c.projectHubs.filter((h) => h.items.length).map((h) => `<li><a href="${R}projects/${h.slug}/">${esc(h.name)}</a></li>`)),
    row('Series', c.seriesHubs.map((s) => `<li><a href="${R}blog/series/${s.slug}/">${esc(s.name)}</a></li>`)),
    row('Topics', c.tagHubs.map((h) => `<li><a href="${R}topics/${h.tag}/">${esc(h.label)}</a></li>`)),
    row('Cheat sheets', c.sheets.map((s) => `<li><a href="${R}${s.route}/">${esc(s.tool)}</a></li>`)),
  ].join('')}</nav>`;
}

function hubPage(c, md, shell, SITE, { route, kind, title, description, intro, items, ordered }) {
  return page(shell, SITE, {
    route, title, description,
    jsonld: [
      { '@context': 'https://schema.org', '@type': 'CollectionPage', name: title, description, url: SITE + route + '/', hasPart: items.map((e) => ({ '@type': 'BlogPosting', headline: e.data.title, url: SITE + e.route + '/' })) },
      breadcrumbs(SITE, [['Blog', 'blog'], [title, route]]),
    ],
    main: (R) => `<main id="main" class="main">
        <p class="crumbs"><a href="${R}blog/">← All posts</a></p>
        <header class="page-head"><p class="series-label">${esc(kind)}</p><h1>${withDot(title)}</h1><span class="bar"></span><p class="lead">${esc(description)}</p></header>
        ${intro ? `<div class="prose hub-intro">${md.render(intro.body)}</div>` : ''}
        ${ordered ? `<ol class="story-list">${items.map((e) => `<li>${card(e, R)}</li>`).join('')}</ol>` : list(items, R)}
      </main>`,
  });
}

/** One page per project: cover, what it is, diagrams, results, and the posts written about it. */
function projectPage(c, md, shell, SITE, h) {
  const meta = PROJECT_META[h.slug];
  const route = `projects/${h.slug}`;
  const { title, description } = h.intro.data;
  const file = join(ROOT, 'content/projects/cases', `${h.slug}.html`);
  const study = existsSync(file) ? readFileSync(file, 'utf8') : '';
  const i = c.projectHubs.indexOf(h);
  const next = c.projectHubs[(i + 1) % c.projectHubs.length];
  return page(shell, SITE, {
    route, title, description, nav: 'portfolio',
    jsonld: [
      { '@context': 'https://schema.org', '@type': 'CreativeWork', name: title, description, url: SITE + route + '/', image: `${SITE}images/projects/${h.slug}.webp`, sameAs: meta.repo, author: { '@type': 'Person', name: AUTHOR, url: SITE } },
      breadcrumbs(SITE, [['Portfolio', 'portfolio'], [title, route]]),
    ],
    main: (R) => `<main id="main" class="main project-page">
        <p class="crumbs"><a href="${R}portfolio/">← All projects</a></p>
        <header class="page-head"><p class="series-label">${esc(meta.type)} · ${esc(meta.when)}</p><h1>${withDot(title)}</h1><span class="bar"></span><p class="lead">${esc(description)}</p>
          <div class="btn-row"><a class="btn btn-primary" href="${meta.repo}" target="_blank" rel="noopener noreferrer">View repository</a>${h.items.length ? '<a class="btn" href="#posts">Read the posts</a>' : ''}</div></header>
        <img class="project-cover" src="/images/projects/${h.slug}.webp" srcset="/images/projects/${h.slug}-720.webp 720w, /images/projects/${h.slug}.webp 1280w" sizes="(max-width: 768px) 92vw, 830px" width="1280" height="800" alt="${esc(meta.alt)}" fetchpriority="high" decoding="async" />
        <div class="prose hub-intro">${md.render(h.intro.body)}</div>
        ${study.replaceAll('{{R}}', R)}
        ${h.items.length ? `<section class="sec" id="posts"><h2 class="sec-title">Posts from this project</h2><ol class="story-list">${h.items.map((e) => `<li>${card(e, R)}</li>`).join('')}</ol></section>` : ''}
        <p class="cta-line"><a class="text-link" href="${R}projects/${next.slug}/">Next project: ${esc(next.name)} →</a></p>
      </main>`,
  });
}

function simplePage(md, shell, SITE, { route, title, description, entry, kind, crumb }) {
  const updated = entry.data.updated;
  return page(shell, SITE, {
    route, title, description, noindex: entry.data.draft,
    jsonld: [
      { '@context': 'https://schema.org', '@type': 'WebPage', name: title, description, url: SITE + route + '/', ...(updated ? { dateModified: updated } : {}), author: { '@type': 'Person', name: AUTHOR, url: SITE } },
      breadcrumbs(SITE, crumb ? [['Blog', 'blog'], [title, route]] : [[title, route]]),
    ],
    main: (R) => `<main id="main" class="main">
        ${crumb ? `<p class="crumbs"><a href="${R}blog/">← All posts</a></p>` : ''}
        <header class="page-head article-head">${entry.data.draft ? '<p class="draft-flag">Draft: not published</p>' : ''}${kind ? `<p class="series-label">${esc(kind)}</p>` : ''}${updated ? `<p class="meta">Last updated <time datetime="${updated}">${fullDate(updated)}</time></p>` : ''}<h1>${withDot(title)}</h1><span class="bar"></span><p class="lead">${esc(description)}</p></header>
        <div class="prose">
${md.render(entry.body)}</div>
      </main>`,
  });
}

/**
 * Renders every generated page.
 * @returns {Promise<{ pages: Map<string, string>, css: string, content: ReturnType<typeof loadContent> }>} route -> HTML
 */
export async function renderSite({ drafts } = {}) {
  const c = loadContent(drafts === undefined ? {} : { drafts });
  const SITE = siteUrl();
  const shell = loadShell();
  const md = await createMarkdown();
  const pages = new Map();

  for (const e of c.all) if (!e.data.legacy_html) pages.set(e.route, entryPage(e, c, md, shell, SITE));
  pages.set('blog', blogIndex(c, shell, SITE));
  if (c.tils.length) pages.set('til', hubPage(c, md, shell, SITE, { route: 'til', kind: 'Short notes', title: 'Today I learned', description: 'Short notes from Karim Rabie: one command, flag or error message at a time, from real work on AWS, Terraform and CI/CD.', items: c.tils }));
  for (const h of c.tagHubs) {
    pages.set(`topics/${h.tag}`, hubPage(c, md, shell, SITE, { route: `topics/${h.tag}`, kind: 'Topic', title: h.label, description: h.intro?.data.description || `Posts and short notes by Karim Rabie about ${h.label}: what he built, what broke, and what he tested.`, intro: h.intro, items: h.items }));
  }
  for (const h of c.projectHubs) {
    if (!h.intro) throw new Error(`content/projects/${h.slug}.md is missing or a draft`);
    pages.set(`projects/${h.slug}`, projectPage(c, md, shell, SITE, h));
  }
  for (const s of c.seriesHubs) {
    pages.set(`blog/series/${s.slug}`, hubPage(c, md, shell, SITE, { route: `blog/series/${s.slug}`, kind: 'Series', title: s.name, description: `Every "${s.name}" post by Karim Rabie, in series order.`, items: s.items, ordered: true }));
  }
  for (const s of c.sheets) {
    pages.set(s.route, simplePage(md, shell, SITE, { route: s.route, title: `${s.tool} cheat sheet`, description: s.data.description, entry: s, kind: 'Cheat sheet', crumb: true }));
  }
  if (c.start) pages.set('start', simplePage(md, shell, SITE, { route: 'start', title: c.start.data.title, description: c.start.data.description, entry: c.start }));

  return { pages, css: md.css(), content: c };
}

/** RSS 2.0 feed of published posts and TIL notes, newest first. */
export function renderFeed(c, SITE) {
  const date = (d) => new Date(`${d}T00:00:00Z`).toUTCString();
  const items = c.all.filter((e) => !e.data.draft).slice(0, 50);
  const newest = items.map((e) => e.lastmod).sort().pop();
  return `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">
  <channel>
    <title>Karim Rabie: DevOps and cloud notes</title>
    <link>${SITE}blog/</link>
    <atom:link href="${SITE}feed.xml" rel="self" type="application/rss+xml" />
    <description>Field notes from Karim Rabie on AWS, Terraform, GitHub Actions, Docker and CI/CD.</description>
    <language>en</language>
${newest ? `    <lastBuildDate>${date(newest)}</lastBuildDate>\n` : ''}${items.map((e) => `    <item>
      <title>${esc((e.data.series ? `${seriesLabel(e)}: ` : '') + e.data.title)}</title>
      <link>${SITE}${e.route}/</link>
      <guid isPermaLink="true">${SITE}${e.route}/</guid>
      <pubDate>${date(e.data.date_published)}</pubDate>
      <description>${esc(e.data.description)}</description>
${e.data.tags.map((t) => `      <category>${esc(TAGS[t])}</category>`).join('\n')}
    </item>`).join('\n')}
  </channel>
</rss>
`;
}
