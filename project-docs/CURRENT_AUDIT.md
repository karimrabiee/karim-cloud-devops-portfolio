# Current architecture audit

Read-only inspection of the repository as of 30 November 2026. No pages, styles, scripts, or configuration were changed. `npm run build`, `npm run verify`, Lighthouse, and a browser pass were not run. Findings below come from the source files.

`project-docs/PROJECT_BRIEF.md` does not exist. The brief used for this audit is the repository-root file `PROJECT_BRIEF.md`.

## Executive assessment

The site is a static, dependency-free multi-page portfolio: Vite 6 builds eight HTML entry points, one shared stylesheet, and one shared script. There is no React, Vue, router library, CMS, backend, analytics, or runtime secret. That delivery model matches GitHub Pages and should be kept.

The engineering content is the asset worth protecting: case studies with limits, Credly links, repository links, a skills split between project use and coursework, and a post-build checker that fails on SEO drift, missing alt text, duplicate ids, and a 250 KB first-load budget.

The presentation layer is not one design system. `styles.css` starts as a documented token file and then stacks several later “fidelity” passes that override tokens, hide the hero copy, hide the primary header links, and reorder the homepage with flexbox. `README.md` and `docs/REVIEW.md` still describe an earlier night-theme site. A redesign that edits the top of `styles.css` and ignores the bottom will appear to do nothing.

The largest deployment risk is path strategy. `vite.config.js` sets `base: "./"`, and in-site navigation is mostly relative, but styles, scripts, fonts, icons, and many images use root-absolute URLs (`/styles.css`, `/script.js`, `/fonts/...`). Those URLs work on a host whose site root is `/`. They break on a GitHub project site such as `https://karimrabiee.github.io/karim-cloud-devops-portfolio/` because the browser requests `https://karimrabiee.github.io/styles.css`. Vite does not rewrite URLs that already start with `/`, and `styles.css` / `script.js` live in the repo root rather than `public/`, so a production build may also omit them from `dist/` while the HTML still points at them. `scripts/check.mjs` is written to catch a missing local reference. This audit did not execute that check.

## 1. Framework and technology stack

| Piece | What the repo actually uses |
| --- | --- |
| Site type | Static multi-page HTML. Content is in the documents, not injected by a client framework. |
| Bundler | Vite `^6.4.6` only (`package.json`). No other runtime or dev dependency. |
| Language | HTML, CSS, and browser JavaScript. `app.config.ts` is unused by the Vite build. |
| Package name | `karim-rabie-portfolio` `2.0.0`, `"type": "module"`, `"private": true`. |
| Scripts | `dev` and `preview` on `0.0.0.0:3000`. `build` is `vite build`. `verify` is build plus `node scripts/check.mjs`. |
| Node in CI | 22 (`ci.yml`, `deploy.yml`). README asks for Node 20 or newer locally. |
| Fonts | Self-hosted WOFF: Source Sans 3 (body) and Inter Display (headings). |
| Resume source | `resume/main.typ` (Typst, `basic-resume`). Not part of the Vite graph. The site links a prebuilt PDF. |
| Hosts described in docs | Cloudflare Pages as the canonical host (`karim-cloud-devops-portfolio.pages.dev`). GitHub Actions deploy to GitHub Pages. `PROJECT_BRIEF.md` lists the current site as `https://karimrabiee.github.io/karim-cloud-devops-portfolio/`. |

Preserve: Vite, zero application dependencies, static output, self-hosted fonts, no third-party scripts.

Do not introduce a SPA, a CSS framework, or a component runtime unless the GitHub Pages constraint is explicitly dropped. The current architecture does not need one.

## 2. Directory structure

```text
.
├── index.html                      Home
├── portfolio/ resume/ journey/     One index.html each
├── contact/ terminal/
├── infrastructure/ design-system/
├── styles.css                      All visual rules (~908 lines)
├── script.js                       All behaviour (~570 lines)
├── vite.config.js                  Eight-page input map, base "./"
├── app.config.ts                   Unused leftover (external logo URL)
├── package.json / package-lock.json
├── scripts/check.mjs               Post-build invariants
├── scripts/normalize-shell.mjs     One-off HTML rewriter, not an npm script
├── public/                         Files copied to dist root
├── resume/main.typ                 CV source, separate from the PDF
├── .github/workflows/ci.yml
├── .github/workflows/deploy.yml
├── docs/REVIEW.md
├── docs/REVIEW-PLAN.md
├── TODO.md                         Outcome checklist, not all of it matches the HTML
├── PROJECT_BRIEF.md                Professional source of truth (repo root)
├── README.md
└── .cursor/rules/                  Governance, content, engineering, design
```

There is no `src/`, no shared partials directory, and no component folder. The “design system” is a public page plus CSS tokens, not a package.

`public/` holds icons, fonts, diagrams, three PDFs, a portrait, SEO files, `theme-init.js`, `404.html`, `404.css`, `_headers`, `.nojekyll`, `llms.txt`, `og-card.svg`, and `manus-routes.json`.

## 3. Routing and pages

Routing is the file system. `vite.config.js` registers:

| Entry | Public path | Role |
| --- | --- | --- |
| `index.html` | `/` | About, track record, areas, signals, diagram, notes, client sites, hiring CTA |
| `portfolio/index.html` | `/portfolio/` | Filterable cards, measured evidence, four case studies |
| `resume/index.html` | `/resume/` | Summary, experience, skills split, certifications, education filter |
| `journey/index.html` | `/journey/` | Timeline with year and type filters |
| `contact/index.html` | `/contact/` | Mailto form and direct contact actions |
| `terminal/index.html` | `/terminal/` | Fact terminal backed by `script.js` |
| `infrastructure/index.html` | `/infrastructure/` | How this site is delivered, plus the Terraform deploy walkthrough |
| `design-system/index.html` | `/design-system/` | Tokens, type, components, diagram language, motion rules |
| `public/404.html` | host 404 | Not a Vite entry. Copy still says the portfolio is a single page. |

Each real page has exactly one `<h1>` in source, which `scripts/check.mjs` enforces. On the home page the `<h1>` sits inside `.hero-copy`, and a later rule sets `.shell > main > .hero .hero-copy { display: none }`. The visible home page therefore has no visible level-1 heading. Crawlers that read raw HTML still see the `h1`. Assistive tech that skips `display: none` does not.

Home section order in the DOM is hero, about, track, areas, signals, notes, clients, CTA. A later flex rule reorders the visible home page to about, track, areas, signals, hero diagram, notes, clients, CTA. Deep links and “what is above the fold” will not match the source order.

In-page ids that other pages and `script.js` depend on:

- Home: `#about`, `#track`, `#areas`, `#signals`, `#notes`, `#clients`, `#cta`, `#hero-title`
- Portfolio: `#index`, `#evidence`, `#projects`, `#project-nimbus`, `#project-pipeline`, `#project-network`, `#project-health`
- Resume: `#summary`, `#experience`, `#skills`, `#credentials`
- Journey: `#timeline`, `#timeline-list`
- Contact: `#message`, `#contact`, `#mail-form`
- Infrastructure: `#site-delivery`, `#workflow`, `#pipeline`
- Design system: `#ds-colors`, `#ds-type`, `#ds-components`, `#ds-diagrams`, `#ds-motion`

Portfolio filters write the hash `#projects`, `#certifications`, or `#courses`. There is no element with `id="certifications"` or `id="courses"`. Those hashes work only when `script.js` runs. The home stat link `portfolio/#certifications` is a JavaScript filter, not an anchor.

`html` carries `data-root=""` on the home page and `data-root="../"` on the others. Quick search uses that prefix. Removing it makes palette navigation resolve against the wrong folder.

## 4. Shared components

There are no framework components. The shell is copied into all eight HTML files. `scripts/normalize-shell.mjs` can rewrite that shell, but it is not wired to `package.json` and it is unsafe to run casually: it writes every `index.html` it finds.

Repeated shell, in order:

1. Skip link to `#main`
2. Hidden SVG sprite (`#cloud`, arrow markers)
3. `header.site-header` with brand, availability, menu button, primary nav, CV download, email, socials, search, theme toggle
4. `aside.profile` with mark, portrait, availability, CV button, facts, dashboard nav, search button
5. `main#main`
6. `nav.bottom-nav` (About, Portfolio, Resume, Contact, More)
7. `footer.site-footer`
8. `dialog#lightbox`
9. `dialog#palette`
10. `#toast`
11. `theme-init.js`, then `/styles.css`, then `/script.js`

`scripts/check.mjs` treats part of this copy as a contract. Every route must contain `aria-label="Availability"`, `class="profile-brand"`, the visible labels About, Portfolio, Resume, Journey, Notes, Contact, Terminal, Infrastructure, and Design system, exactly one `.dashboard-nav` item with `class="active"`, and exactly one CV PDF href string across the shell.

UI patterns reused by class name rather than by include:

- `.btn`, `.btn-primary`, `.btn-small`, `.icon-btn`
- `.chip-btn` with `aria-pressed`
- `.tags`, `.cred-pill`, `.section` / `.section-head`
- `.diagram-frame`, `.diagram-scroll`, `svg.anim`
- `.availability` and `.pulse`
- Tabs (`role="tablist"`) on the image-pipeline diagrams
- Filter chips on portfolio, resume education, and journey

Preserve the behaviour contracts. Refactor the duplication with a build-time include if the shell must change often. A hand edit to one page’s header will fail `npm run check` or, worse, pass the label check while the other seven pages stay stale.

## 5. CSS and styling architecture

`styles.css` is one file with two eras.

**Era A, roughly lines 1–777.** Commented sections: tokens, fonts, base, header, hero, sections, ledger, projects, diagrams, skills, timeline, terminal, palette, lightbox, contact form, footer, bottom nav. Tokens live on `:root` as a dark palette. `:root[data-theme="light"]` switches to light. The file header says light is the default and dark follows the system. The theme script does not read `prefers-color-scheme` for color. It only reads it for motion.

**Era B, roughly lines 778–908.** Minified override blocks labeled as screenshot matching, a fidelity pass, cross-route polish, editorial notes, and a “2026-11 shell consolidation.” These rules win the cascade. They:

- Replace `:root` with a light editorial palette (`#f3f4fb`, accent `#2758d8`) and move the dark palette to `:root[data-theme="dark"]`.
- Add decorative `body::before` gradients. A later rule disables `body::after`.
- Turn `.site-header` into a rounded card and hide direct header links with `.site-nav > a { display: none }`.
- Build a sticky profile rail and hide the rail’s name, role, facts, and links on wide screens (`.profile .p-name, ... { display: none }`), then show some of them again under 900px.
- Set `.hero { display: none }` and later `.shell > main > .hero { display: block }` while keeping `.hero-copy` hidden, so the diagram remains and the introduction does not.
- Reorder home sections with `order`.
- Repeat the same breakpoints (1100, 900, 800, 760, 700, 640, 600, 420) so many times that the winner is “whichever block is last,” not the first media query a reader finds.

Design tokens that still matter, because Era B redefines the core set and leaves diagram tokens from Era A in place unless overridden:

- Color: `--bg`, `--surface`, `--surface-2`, `--ink`, `--muted`, `--line`, `--line-strong`, `--blue`, `--blue-ink`, `--blue-soft`, `--amber`, `--amber-text`, `--green`, plus diagram tokens `--node`, `--node-line`, `--node-data`, `--edge`, `--cloud`
- Type: `--font-head` (Inter Display), `--font-body` (Source Sans 3)
- Layout: `--wrap` (1160px), `--header-h` (64px, now a poor fit because the header is a tall card, not a 64px bar)

`public/404.css` is a separate, older palette and asks for Bricolage Grotesque, which is not loaded.

Preserve the token names that diagrams and `script.js` color swatches read (`data-var="--bg"` and the rest on the design-system page). Refactor by deleting superseded rules after the intended screen is known, not by appending another pass. Redesign the shell (header card, rail, decorative bands, hidden hero) if the goal is a distinct engineering identity. The reference site named in the brief is inspiration only. The current shell comments describe a “reference-like” dashboard. That is the part most likely to look like a template, and it is the part the later CSS is optimizing for.

## 6. JavaScript and interactions

`public/theme-init.js` runs synchronously in `<head>` before CSS. It adds class `js`, then sets:

- `data-theme="dark"` only when `localStorage.theme === "dark"`. Every other case, including a first visit, becomes `light`.
- `data-motion="off"` when the user stored `off`, or when the system asks for reduced motion and the user has not stored `on`.

`script.js` is a single module. Each feature exits early when its elements are missing, so one file can load on every page. Features:

| Feature | Hook | Notes |
| --- | --- | --- |
| Theme toggle | `.theme-toggle` | Writes `localStorage.theme`. Updates `theme-color`. |
| Header menu | `.menu-toggle`, `#site-nav.open` | Escape closes it. The later CSS hides `.site-nav > a`, so opening the menu does not reveal page links. |
| Bottom “More” | `.bn-more` | Toggles the same nav. Same hidden-link problem. |
| Diagram motion | `svg.anim` | Pauses off-screen. `.is-in` marks first entry. |
| Motion button | `.motion-toggle` | Only the home hero has one. Palette action “Pause or play motion” calls this button and no-ops on other pages. |
| Nimbus layers | `figure[data-layers]` | Chip `data-focus` toggles diagram emphasis. |
| Typed line | `#typed-words` | Runs even though `.hero-copy` is hidden. |
| Reveal | `.reveal` | Adds `.visible` once. |
| Counters | `[data-count]` inside `.ledger` or `.stats` | |
| Deploy walkthrough | `#pipeline` | Seven hard-coded notes. Must stay aligned with the real GitHub Actions flow. |
| Toast | `#toast` | |
| Copy email | `#copy-email` | Falls back to the brief’s Gmail address. |
| Lightbox | `#lightbox`, `.img-open` | Zoom, fit, keyboard, drag-pan. |
| Quick search | `#palette`, first `.search-btn` only | `Ctrl/Cmd+K`. The rail button `.dashboard-search.search-btn` is the second match and has no listener. |
| Terminal | `#term-out` | Commands and facts are a second copy of the CV. |
| Portfolio filter | `.pf-filters` | Hides cards and can hide `#projects`. |
| Education filter | `.edu-filter` | |
| Timeline | `#timeline-list` | Scroll progress variable `--tl`, year and type filters. |
| Site topology | `.site-svg` | Click or Enter/Space. |
| Contact form | `#mail-form` | `preventDefault`, then `location.href = mailto:`. Nothing is stored. |
| Swatches | `.swatch[data-var]` | Reads computed tokens. |
| Year | `#year` | Footer copyright year. |

`localStorage` keys are `theme` and `motion`. Keep those names or existing visitors lose their choice.

Search commands, terminal answers, and HTML copy can drift apart. Any content change has to touch the page and `script.js`.

## 7. Existing design system

The public design-system page documents five ideas: color, type, components, diagram language, and motion. Treat the diagram language as worth keeping:

- Public edge, data store, pipeline step, prod-only (dashed)
- Amber dot for user traffic, blue dot for a change leaving CI
- Solid lines for traffic, dashed lines for optional or prod-only paths
- SVG titles and descriptions on animated diagrams
- Sideways scroll inside `.diagram-scroll` instead of shrinking labels to unreadability
- Motion pauses off-screen, and `prefers-reduced-motion` is honored

The page is stale relative to the CSS that actually ships:

- Type section says headings are Bricolage Grotesque and “the same pair as my CV.” Computed headings are Inter Display. `resume/main.typ` uses New Computer Modern, not Bricolage. `docs/REVIEW-PLAN.md` already records the font change. The design-system page was not updated.
- Color section says every text pair meets WCAG AA. This audit did not measure contrast. Era B also changed `--blue`, `--muted`, and the page background, so an older AA note does not automatically cover the winning tokens. Amber-on-light `--amber-text: #9a5200` and the later light palette need a fresh check before that sentence stays.
- “A small set, reused everywhere” is true of class names and false of navigation: header links, dashboard rail, bottom bar, and footer all exist, and the header links are hidden.

Motion rules in CSS (line 891) zero out animation and transition duration under `prefers-reduced-motion` and disable `.cloud`, `.stars`, `.reveal`, `.typed`, and `.caret`. Keep that guard. The sky drift in Era A is the decorative motion the design-system page already calls out. Era B’s gradient bands are additional decoration with no reduced-motion story of their own because they are not animated.

## 8. Asset management

| Asset | Where it is referenced | Risk |
| --- | --- | --- |
| `styles.css`, `script.js` | Root-absolute from every page. Files live in the repo root, not `public/`. | Production path and GitHub project-site path. |
| `theme-init.js` | Relative (`theme-init.js` or `../theme-init.js`). File is in `public/`. | Works if the built HTML stays one folder deep. |
| Fonts | `@font-face` and preload use `/fonts/...`. Files are in `public/fonts/` with OFL notices. | Root-absolute. Latin subset only, which is correct for the English pages. |
| Icons | `/favicon.svg`, `/favicon-32.png`, `/apple-touch-icon.png`, `/favicon.ico`, `icon-192.png`, `icon-512.png`, `/karim-mark.svg` | Manifest icons are relative (`icon-192.png`) and `start_url` is `./`. HTML icon links are absolute. |
| Portrait | Home uses `/666.jpg`. Other pages use `../666.jpg`. `public/images/karim-rabie.jpg` is not referenced. | Filename `666.jpg` will survive a redesign by accident and is a poor public URL. Home vs subpage path style is inconsistent. |
| Diagrams | `public/images/*.webp` with full, `-1300`, and `-thumb` variants for Nimbus, the pipeline, and the network topology. | `check.mjs` requires the full-size names. Renames must update HTML `src` / `data-full` and the checker. Several card thumbs use `alt=""`. |
| Social image | `public/og-image.png`. `public/og-card.svg` is not the meta image. | Meta tags assume PNG at the canonical origin. |
| CV PDF | Linked name: `Karim_Rabie_Junior_DevOps_Engineer_CV.pdf`. Also in `public/`: `karim-rabie-eladl-resume.pdf`, `Karim-Rabie-Eladl-Cloud-DevOps-Engineer-Resume.pdf`. | `TODO.md` describes the second filename. The site and checker use the first. Three public PDFs can ship different facts. |
| `resume/main.typ` | Not linked from the HTML. Contains the phone number from the brief. | Editing the Typst file does not change the downloadable PDF. |

`check.mjs` required files include the CV name above, `og-image.png`, the three full-size diagram WebPs, favicon, manifest, sitemap, robots, `_headers`, `404.html`, `llms.txt`, and the three font files. It does not require `styles.css` by name. It does fail if an HTML reference does not exist in `dist/`.

## 9. Responsive implementation

Breakpoints in active use, often more than once: 1500, 1200, 1100, 1000, 960, 900, 800, 760, 700, 640, 600, 480, 420.

Intended behaviour that is still visible in the source:

- Wide layout: header card plus a 190–210px sticky rail and a main column, wrap about 1160px.
- Under 900px: rail becomes a static block, avatar returns, dashboard links become a 4-column icon grid, availability in the header hides, search in the rail hides.
- Under 700px: fixed 5-item bottom bar, body padding for it, hamburger forced off.
- Under 600px: header email, socials, header search, and theme toggle are `display: none`. Dashboard link text (`span`) is already `display: none` from the 900px rule, so those controls lose their visible names.
- Diagrams: `.diagram-scroll > svg` has `min-width: 700px` and horizontal scroll. That is the right tradeoff for architecture drawings. Do not “fix” it by scaling text to 8px.
- Touch targets: a late rule sets `min-height: 44px` on icon buttons, chips, tabs, rail links, bottom nav, and the motion toggle.
- `env(safe-area-inset-bottom)` is applied on the bottom bar.
- `overflow-x: hidden` on `html, body` hides accidental overflow. It can also hide a clipped control instead of showing the bug.

What a redesign will trip over:

- Header primary links are hidden at every width, so “add a nav item” in the header HTML will not show up.
- Theme and search disappear on small screens. `Ctrl+K` remains, which does not help a phone.
- Home hero copy is hidden at every width. Restoring a hero is a CSS change in Era B, not a change to `index.html` alone.
- Several blocks set `.profile { top: ... }` and `.site-header { position: ... }` differently. Sticky behaviour is whichever rule comes last at that width.
- `.dashboard-nav a span { display: none }` removes the accessible name’s text if the remaining glyphs are the only content. Give those links an `aria-label` before hiding the span, or stop hiding the span.

## 10. Accessibility

Present and worth keeping:

- `lang="en"` on every page
- Skip link
- Landmarks: `header`, `nav` with names (Primary, Dashboard navigation, Quick, Footer), `main#main`, `aside` named Profile, `footer`
- One `h1` per built page in source
- Section headings tied with `aria-labelledby`
- Visible `:focus-visible` outlines, including a later reinforcement and a white outline on the dark contact band
- Form labels wired with `for` / `id` on the contact form
- `aria-expanded` on the menu and More button
- `aria-pressed` on filters, motion, and topology nodes
- `aria-current="page"` on the current header, bottom-nav, and some footer-adjacent links
- Dialogs for lightbox and search, with keyboard handling in the palette and lightbox
- `role="status"` on toast, copy status, and the form note
- External links generally use `rel="noopener noreferrer"`
- Animated SVGs use `role="img"` plus `title` and `desc`
- Reduced motion is initialized before paint and reinforced in CSS
- `check.mjs` rejects an `img` with no `alt` attribute. Empty `alt=""` still passes.

Defects to fix during a refactor, without inventing a new interaction model:

- Home `h1` and the introductory copy are `display: none`. The first visible heading is an `h2`.
- Header page links are `display: none`, including inside the opened menu.
- Only the first `.search-btn` is bound.
- Rail link labels are hidden from 900px down.
- Header search and theme toggle are hidden from 600px down.
- Palette `aria-expanded` is hard-coded `true` in HTML even when the dialog is closed.
- Contact band uses hard-coded hex (`#10203f`, `#e8edf5`) outside the token set. Focus color there is `#fff`.
- `404.html` has no skip link and points at `/` with copy that calls the site a single page.
- Design-system AA sentence is an unverified claim in content.
- Duplicate navigation of the same destinations increases the tab order on desktop (rail plus footer, and the hidden header links may still be tabbable). `display: none` removes header links from the tab order. The rail and footer remain.

This audit did not run a screen reader or an automated accessibility scanner.

## 11. SEO implementation

Each of the eight pages has a unique title, a meta description over the checker’s 50-character floor, `robots` index/follow, canonical, Open Graph, Twitter card, and JSON-LD.

Canonical origin hard-coded as `https://karim-cloud-devops-portfolio.pages.dev/`:

- All eight HTML files (`canonical`, `og:url`, `og:image`, `twitter:image`, JSON-LD)
- `public/sitemap.xml` (lastmod 2026-11-28, all eight routes)
- `public/robots.txt`
- `public/llms.txt`
- `SITE` in `scripts/check.mjs`
- `resume/main.typ` personal site

`PROJECT_BRIEF.md` section 13 names the GitHub Pages URL as the current website. README says Cloudflare is current and GitHub Pages is optional, and that only one host should be canonical. Those two documents disagree. Publishing both hosts without a single canonical will split signals. Changing the canonical means every file in the list above, then `npm run verify`.

JSON-LD on the home page is `WebSite` plus `Person` (name, alternate name, job title, email, Mansoura, Damietta University, `knowsAbout`, languages, GitHub, LinkedIn, Credly, both credentials). Inner pages carry the same head pattern. This audit did not diff every inner JSON-LD graph line by line.

Other SEO facts:

- `public/site.webmanifest` exists. Its `theme_color` is the older light blue `#1f55c4`, while HTML `theme-color` starts at `#0b0d12` and is rewritten by the theme script.
- `llms.txt` is a short factual index. Keep it aligned with the brief. It does not list the terminal or design-system pages.
- Images that are content use width and height. Thumbs are lazy. The hero SVG is inline and heavy in the HTML byte size.
- No analytics. Keep it that way unless Karim asks, and then the CSP in `_headers` has to change on purpose.
- `check.mjs` rejects `manus`, `localhost`, `lorem ipsum`, and `TODO` inside built HTML. `public/manus-routes.json` is not HTML, so it does not trip that rule. It is still a generator leftover. `docs/REVIEW.md` says it was removed.

Title positioning: the brief’s title line is “Junior Cloud Engineer | AWS | Terraform | CI/CD”. The site, manifest, resume Typst, and terminal say “Junior DevOps Engineer”. Both strings are inside the brief’s target-role list. They should be reconciled in the brief before a redesign rewrites titles. This audit does not pick a new title.

Phone `+20 106 654 7894` is in the brief and in `resume/main.typ`. It was not found in the HTML. `docs/REVIEW.md` already flags the PDF as a place the number may still be public. The PDF bytes were not opened in this audit.

## 12. Build and deployment

Vite config:

```js
base: "./"
pages: home, portfolio, resume, journey, contact, terminal, infrastructure, design-system
build.rollupOptions.input = those HTML files
```

`public/` is copied to the root of `dist/` by Vite. `.nojekyll` is in `public/`, which is what GitHub Pages needs so Jekyll does not touch the output.

CI (`.github/workflows/ci.yml`): pull requests and pushes to `main`, Node 22, `npm ci`, `npm run verify`, contents read-only, concurrency cancel.

Deploy (`.github/workflows/deploy.yml`): push to `main` and `workflow_dispatch`, `npm run build` only (the checker does not run in this workflow), upload `dist/`, `actions/deploy-pages@v4`, permissions `contents: read`, `pages: write`, `id-token: write`.

Cloudflare, as documented in the README and not as a config file in the repo: Vite preset, `npm run build`, output `dist`, Node 22, no environment variables. `public/_headers` is a Cloudflare Pages feature. It sets:

- CSP: `default-src 'self'` and the same for script, style, font; `img-src 'self' data:`; `connect-src 'self'`; `object-src 'none'`; `base-uri 'self'`; `form-action 'self'`; `frame-ancestors 'none'`
- `nosniff`, `X-Frame-Options: DENY`, referrer policy, locked-down permissions, COOP, HSTS one year
- Long cache on `/assets/*`, `/images/*`, `/fonts/*`
- PDF cache one hour

The contact form never performs a document form POST. It assigns a `mailto:` URL in script, so `form-action 'self'` does not block the intended path. Adding a hosted form later will violate this CSP until the policy is edited.

GitHub Pages does not apply `_headers`. The Pages deploy has no CSP, HSTS, or cache rules unless they are added another way.

`check.mjs` also fails the build when:

- canonical, `og:url`, sitemap, and robots disagree
- a local href/src/`data-full` or same-page `#anchor` is broken
- a page lacks one `h1`, a long enough title, or a long enough description
- an image has no alt attribute, or ids repeat
- an external stylesheet or Google Fonts host appears
- uncompressed HTML + CSS + JS for a page exceeds 250 KB

Preserve this script. Update its route list and `SITE` in the same change as any new page or domain. Do not weaken it to make a redesign pass.

## 13. GitHub Pages compatibility

Compatible already:

- Static files, no server, no history-API router
- Directory `index.html` URLs (`/portfolio/` and `portfolio/index.html`)
- Relative links between pages (`portfolio/`, `../resume/`)
- Relative CV links
- `data-root` so the palette can prefix `../`
- `base: "./"` for any relative URL Vite actually rewrites
- `public/.nojekyll`
- Actions workflow with the official Pages deploy actions

Not compatible with a project-site subpath:

| URL shape | Example | Result on `...github.io/karim-cloud-devops-portfolio/` |
| --- | --- | --- |
| Root-absolute asset | `/styles.css`, `/script.js`, `/fonts/...`, `/favicon.svg`, `/karim-mark.svg`, `/images/...` | Request goes to `https://karimrabiee.github.io/...`, outside the project. |
| Root-absolute home link | `aside` brand `href="/"` and `404.html` `href="/"` | Leaves the project site. |
| Canonical and sitemap | `pages.dev` | Tells Google the GitHub URL is not the canonical. Fine if Cloudflare is the only public URL. Wrong if the brief’s GitHub URL is the one being shared. |
| Security headers | `_headers` | Ignored on GitHub Pages. |

A safe rule for the redesign: every asset and in-site link should be relative to the HTML file, or Vite should be given a real base such as `/karim-cloud-devops-portfolio/` and every `/...` reference must be something Vite rewrites. Mixing `base: "./"` with hand-written `/styles.css` does neither.

`theme-init.js` and subpage portraits already use relative paths. The home portrait and the shared CSS/JS do not. Any “small path cleanup” has to cover preloads, `@font-face`, icons, the manifest if it is ever linked absolutely, the 404 page, and the checker’s resolution rules (`/` is resolved from `dist/`, which is correct only when the host root is the site root).

## 14. Existing technical debt

Ordered by how likely it is to waste a redesign.

1. **Cascade debt in `styles.css`.** Two token systems, repeated breakpoints, minified override blocks, `!important` on availability and reduced motion. The file’s top comment describes a site the bottom of the file has already replaced.
2. **Documentation drift.** README and `docs/REVIEW.md` say the site opens in a night theme. `theme-init.js` and Era B both produce light on a first visit. REVIEW says `manus-routes.json` and `app.config.ts` were removed. Both are still in the tree. The design-system page names the wrong heading font. `404.html` calls the site a single page. `TODO.md` points at a different PDF filename than the one the site downloads.
3. **Copied shell.** Eight HTML files plus a normalizer script that is not part of the build. Header, rail, footer, dialogs, and JSON-LD heads can diverge. The checker catches some of that and misses visual divergence.
4. **Root-absolute assets versus `base: "./"`.** See section 13. This can blank the production site or only the GitHub project URL, depending on whether the built `dist/` contains the CSS file at the path the HTML requests.
5. **Hidden primary navigation and hidden hero.** `.site-nav > a { display: none }` and `.hero-copy { display: none }` are product bugs, not reserved hooks.
6. **One search listener.** `.dashboard-search` does not open the palette.
7. **Three public PDFs and a Typst source that is not the published file.** Facts can diverge, including the phone number.
8. **Portrait URL `666.jpg` and an unused `images/karim-rabie.jpg`.**
9. **Content duplicated in `script.js`.** Terminal strings and palette links repeat the pages. Docker and Kubernetes are correctly described there as course knowledge. Keep that wording if the terminal stays.
10. **Canonical host is a manual list,** not one constant shared by HTML. `check.mjs` only notices after a build.
11. **Deploy workflow does not run `npm run check`.** CI does. A `workflow_dispatch` build can publish what CI would reject if someone bypasses the pull request.
12. **`normalize-shell.mjs` imports `globSync` from `node:fs`.** It is easy to run by mistake and rewrite every page.
13. **Generator leftovers.** `app.config.ts` points at a `pages.dev` favicon. `public/manus-routes.json` duplicates the route list.
14. **Checker gaps.** Empty alt text passes. `display: none` on the only `h1` passes. Cross-page hashes such as `#certifications` are not checked. Contrast is not checked. The 250 KB budget ignores images, which is correct for “first HTML/CSS/JS” and insufficient as a page-weight budget. The home page’s inline SVG is inside the HTML budget and will punish a heavier diagram.
15. **No automated browser test.** Responsive and accessibility regressions in Era B were not caught by `check.mjs`.

## What should be preserved

- Static multi-page architecture, Vite, relative folder routes, no backend, no analytics, no new runtime secrets.
- Professional facts as written in `PROJECT_BRIEF.md`, including the limits already on the site: dev versus prod, single failover test, WAF counts that include probe traffic, Docker and Kubernetes as fundamentals, freelance web work described as website operations.
- Repository URLs, Credly badge URLs, the six client domains, the certification names and the dates already published, and the email address, until Karim changes them.
- Case-study structure on `/portfolio/`: problem, architecture, what was tested, what was not production.
- Diagram language (node classes, dashed prod-only, traffic versus delivery dots, text alternatives, horizontal scroll).
- `scripts/check.mjs` invariants, CI `npm run verify`, and the GitHub Pages workflow shape.
- Self-hosted fonts and the OFL files beside them.
- Skip link, landmarks, labeled controls, dialogs, `prefers-reduced-motion`, and the early `theme-init.js` pattern (the default theme value is a separate decision).
- `data-root`, the CV filename the checker already requires, and ids listed in section 3, unless every caller is updated in the same change.
- Cloudflare `_headers` intent: self-hosted CSP, no third-party script. Re-apply an equivalent if the canonical host stops being Cloudflare.
- `public/.nojekyll`.

## What should be refactored

- Collapse `styles.css` to one token block and one responsive ladder. Delete rules that Era B already overrides so the file matches the screen.
- Make the shell a single source (build-time include or a small generator that `check.mjs` still understands). Keep the checker’s label and “one active rail item” rules.
- Pick one URL style for assets. Prefer paths that survive both a domain root and a GitHub project subpath, and make `theme-init.js`, CSS, JS, fonts, icons, and images follow it.
- Bind every `.search-btn`, or use one search button.
- Point canonical, sitemap, robots, `llms.txt`, JSON-LD, and `SITE` at one origin. Update `PROJECT_BRIEF.md` section 13 when that choice is made.
- Keep one public CV PDF. Generate or replace it from `resume/main.typ` only when the facts are confirmed. Remove or clearly archive the extra PDFs so a redesign does not link the wrong one.
- Rename the portrait in the same change as every `src`, and do not leave `666.jpg` as a public path.
- Update or drop stale copy: design-system type section, 404 page, REVIEW leftover claim, TODO PDF path, README “night theme by default.”
- Remove `app.config.ts` and `public/manus-routes.json` only as an explicit cleanup, after confirming nothing outside the repo fetches them.
- Run `npm run check` in the Pages workflow as well as CI, once the build is known to emit the assets the HTML references.
- Split terminal and palette fact tables into one data object inside `script.js` so a certification or repo URL is edited once. Do not invent a CMS.

## What should be redesigned

- The homepage shell that imitates a dashboard template: gradient bands, hidden introduction, header that shows contact chrome instead of navigation, and a profile rail that hides the person’s name on desktop.
- Information hierarchy for a recruiter: who Karim is, the two credentials, the two cloud projects, the honest limits, then the freelance sites. The current flex order puts About first and hides the hero sentence that already says the right thing.
- Navigation down to one primary set of destinations. Journey, terminal, infrastructure, and the design system can stay as pages without occupying the same visual weight as Portfolio and Resume.
- The design-system page so it documents the tokens and type that the redesigned site will actually ship. Until that rewrite, do not treat the page as the specification. `styles.css` Era B is the specification, and it is an unstable one.
- Decorative motion that does not explain a system. Keep diagram packets and the deploy walkthrough.

A visual redesign can stay inside the current tokens and page list. It does not need a new framework.

## What should not be changed

- Do not invent employment, production scale, client metrics, testimonials, or seniority.
- Do not describe Docker or Kubernetes as production project experience.
- Do not retitle the Nimbus work as a production deployment. The copy that says the design was validated in a development environment is load-bearing.
- Do not change credential ids, client URLs, or project repository URLs as part of a visual pass.
- Do not add analytics, a contact backend, or remote fonts to make the redesign easier.
- Do not replace the multi-page static output with a client-side router.
- Do not weaken `scripts/check.mjs` to silence path, heading, or SEO failures.
- Do not publish the phone number on the HTML pages unless Karim explicitly wants it there. It is already in the brief and the Typst source.
- Do not copy layout, markup, or assets from `https://adityacprtm.dev/`. The brief allows principles only.

## What could break during a redesign

**Build and hosting**

- Leaving `/styles.css` or `/script.js` in place while switching `base`, or moving those files without updating eight HTML heads and the font `url()`.
- Assuming `npm run dev` proves production. The dev server serves the repo root. The production server serves only `dist/`.
- Forgetting `public/.nojekyll`, or turning on Jekyll.
- Editing `_headers` CSP while adding a font host, an image CDN, or a form endpoint.
- Shipping from the deploy workflow without the checker.

**Checker contracts**

- Renaming a nav label, dropping `profile-brand`, adding a second `.active` rail item, or emitting two CV href strings.
- A second `h1`, a short description, a duplicate `id`, or an `img` without an alt attribute.
- A placeholder token such as `{{HERO}}`, or the substrings the checker treats as leftovers.
- Pushing the inline SVG plus CSS and JS over 250 KB uncompressed.
- Changing the canonical host in HTML and not in `sitemap.xml`, `robots.txt`, and `SITE`.

**Behaviour hooks**

- Removing or renaming: `#palette`, `#pal-input`, `#lightbox`, `#mail-form`, `#copy-email`, `#pipeline`, `#timeline-list`, `#term-out`, `#term-form`, `.pf-filters`, `.theme-toggle`, `.motion-toggle`, `svg.anim`, `.site-svg`, `.swatch[data-var]`, `#year`.
- Changing `data-root`.
- Changing `localStorage` keys `theme` and `motion`.
- Replacing the pipeline’s seven steps with a generic diagram. The notes are specific to the Nimbus workflow (OIDC, manual approval, saved plan, `/health` and `/ready`).
- Filtering with hashes that collide with real ids (`#projects` is both a filter and a section id). The script special-cases `projects`, `certifications`, and `courses`.

**Layout**

- Editing Era A hero, header, or color rules and not seeing a change, because Era B overrides them.
- Restoring `.hero-copy` without checking overlap, the 250 KB budget, and the single-`h1` rule.
- Making `.site-nav > a` visible again without defining the small-screen menu. Those links are still in the tab order once `display` is no longer `none`, and they duplicate the rail.
- Removing `min-width: 700px` on diagram SVGs and making the architecture drawings illegible on a phone.
- Breaking `overflow-wrap` rules on the terminal, credential pills, and long emails.

**Content**

- Rewriting titles to “Cloud Engineer” or “DevOps Engineer” without updating the brief, JSON-LD `jobTitle`, the PDF, the terminal `whoami`, and the manifest together.
- Linking `karim-rabie-eladl-resume.pdf` because `TODO.md` names it, while the checker still requires one shell href to `Karim_Rabie_Junior_DevOps_Engineer_CV.pdf`.
- Losing the dev-versus-prod labels on the Nimbus diagram (standby and second NAT are prod-only). `docs/REVIEW.md` records that this mistake was already made once.

## Suggested redesign sequence

Do this only when implementation is requested. It is not part of this audit.

1. Decide the single public origin and record it in `PROJECT_BRIEF.md`.
2. Make a production build and read `dist/` to confirm where `styles.css`, `script.js`, and the fonts actually land. Fix paths before any visual work.
3. Delete dead CSS until the cascade matches the intended screen, and keep the diagram and motion rules.
4. Put the shell in one place and keep `npm run verify` green on all eight routes.
5. Redesign hierarchy and navigation on top of that stable shell.
6. Re-check contrast, keyboard access, a phone width, a laptop width, and both hosts if both remain.

## Inspection limit

This document is a source audit. It does not claim that `npm run verify` currently passes or fails, and it does not claim measured Lighthouse, contrast, or screen-reader results.
