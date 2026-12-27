# Karim Rabie: Cloud and DevOps portfolio

Static, multi-page site (Vite, plain HTML, CSS and JavaScript). No backend, no tracking, no third-party requests: fonts are self-hosted.

## Pages
`/` About · `/portfolio/` · `/resume/` · `/journey/` · `/blog/` · `/contact/` · `/terminal/` · `/infrastructure/` · `/design-system/`

Blog pages (posts, TIL, topic and project hubs, cheat sheets, `/start/`, `/feed.xml`) are built from Markdown in `content/`. How to write and publish: [docs/BLOG.md](docs/BLOG.md).

The shell (profile card, sidebar, bottom navigation, footer) is identical on every page. Light theme by default, dark on the toggle. Motion can be paused, and `prefers-reduced-motion` is respected live.

## Run and build
```bash
npm ci
npm run dev       # http://localhost:3000
npm run verify    # vite build + postbuild + checks
```
`npm run build` also writes `sitemap.xml`, `robots.txt`, `llms.txt` and `404.html` into `dist/` from the URL in `.env`.

## One setting to confirm: the site URL
`.env` holds `VITE_SITE_URL` (default: the GitHub Pages address). Canonical URLs, Open Graph tags, JSON-LD, the sitemap and robots.txt all come from it. If you deploy to Cloudflare Pages or a custom domain, change that one line and rebuild. `public/_headers` only applies on Cloudflare; each page also carries a Content-Security-Policy meta tag, which works everywhere.

## Where things are
| What | Where |
| --- | --- |
| Page content | `index.html` and `<page>/index.html`; blog posts in `content/` (see docs/BLOG.md) |
| Design tokens, layout, motion | `styles.css` |
| Behaviour (every feature checks its elements exist) | `script.js`, `public/theme-init.js` |
| CV (one canonical file, used everywhere) | `public/Karim_Rabie_Junior_DevOps_Engineer_CV.pdf` |
| Logo set (mark, lockups, one-colour, favicon) | `public/logo-*.svg`, `public/favicon.svg` |
| Certificates and badges | `public/images/certs/`, `public/images/badges/` |
| Diagrams | inline SVG in the pages, images in `public/images/` |
| Fonts (Poppins, DM Sans, a mono face) | `public/fonts/` |
| Checks | `scripts/check.mjs` (14 pages: links, anchors, canonical, shell, alt text, no inline styles, 250 KB budget) |

To use Space Grotesk and JetBrains Mono, add the WOFF files to `public/fonts/` and change the `@font-face` rules and `--font-head` / `--font-mono` at the top of `styles.css`.

## Deploy
GitHub Actions: `.github/workflows/ci.yml` runs `npm run verify`; `deploy.yml` publishes to GitHub Pages (Settings, Pages, Source: GitHub Actions). Asset paths are relative, so the sub-path works.
