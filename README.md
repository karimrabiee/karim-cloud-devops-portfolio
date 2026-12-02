# Karim Rabie: Cloud and DevOps portfolio

Source for [Karim Rabie’s GitHub Pages portfolio](https://karimrabiee.github.io/karim-cloud-devops-portfolio/), the portfolio of Karim Rabie, a junior DevOps engineer focused on AWS, Terraform and CI/CD.

It is a static, multi-page site with no backend, no database, no tracking, no runtime secrets and no third-party requests. Fonts are self-hosted.

## Pages

| URL | What it is |
| --- | --- |
| `/` | Hero with the animated architecture scene, About Me, track record, areas of work, websites I run |
| `/portfolio/` | Measured results, filterable cards (projects, certifications, courses), full case studies with diagrams |
| `/resume/` | Summary, experience, tools and technologies, certifications, education, CV download |
| `/journey/` | Timeline with year and type filters |
| `/contact/` | Contact options and a form that opens your email app |
| `/terminal/` | An interactive terminal that answers with facts from the CV |
| `/infrastructure/` | How this site is delivered (selectable diagram) and how the Terraform project deploys (animated walkthrough) |
| `/design-system/` | Colors, type, components, diagram language and motion rules |

Shared on every page: night theme by default (light on the toggle), a sticky profile card on wide screens, a bottom navigation bar on phones, quick search on `Ctrl+K` / `Cmd+K`, a motion pause button and `prefers-reduced-motion` support.

## Run locally

Requires Node.js 20 or newer.

```bash
npm ci
npm run dev        # http://localhost:3000
```

## Build and check

```bash
npm run verify     # vite build, then scripts/check.mjs
npm run preview    # serve dist/ on http://localhost:3000
```

`scripts/check.mjs` checks all eight pages and fails if the output is missing files, a link or anchor points nowhere, the canonical / `og:url` / sitemap / robots URLs disagree, an image has no alt text, a page does not have exactly one `<h1>`, ids are duplicated, a template placeholder is left in, an external font or stylesheet appears, or the first-load HTML + CSS + JS is over 250 KB. The same check runs in `.github/workflows/ci.yml`.

## Where to change things

| What | File |
| --- | --- |
| Page content | `index.html` and `<page>/index.html` (`portfolio/`, `resume/`, `journey/`, `contact/`, `terminal/`, `infrastructure/`, `design-system/`) |
| Colors, type, layout, motion | `styles.css` (tokens are at the top; fonts are declared right after them) |
| Theme, menu, diagrams, search, terminal | `script.js` |
| CV (the file people download) | `public/Karim_Rabie_Junior_DevOps_Engineer_CV.pdf`. Replace the file and keep the name. |
| Architecture images | `public/images/`. Each has a full-size file and a 1300 px version (`-1300.webp`). Keep the same names, or update the `data-full` and `src` attributes in `index.html`. |
| Fonts (Latin subset, self-hosted) | `public/fonts/` |
| Security headers and caching | `public/_headers` (Cloudflare Pages) |
| Text for AI and search tools | `public/llms.txt` |
| Social image | `public/og-image.png` (1200 x 630) |

The terminal answers and the quick-search entries are written in `script.js`. If a project, certification or link changes, update them there too.

## Deploy

### GitHub Pages (current)

- Workflow: `.github/workflows/deploy.yml`
- Build command: `npm run build`
- Output directory: `dist`
- Node.js version: `22`
- Environment variables: none

GitHub Pages serves the static `dist` output through the included Actions workflow. `public/_headers` is retained as Cloudflare-specific source documentation and is not treated as proof of headers on GitHub Pages.

### Cloudflare Pages (alternative)

`.github/workflows/deploy.yml` builds and deploys to GitHub Pages on every push to `main`. In **Settings, Pages**, set **Source** to **GitHub Actions**. Asset paths are relative (`base: "./"` in `vite.config.js`), so a project-site sub-path works. Cloudflare Pages and GitHub Pages can run side by side, but only one should be the canonical URL; the current canonical URL is the GitHub Pages URL above.

### If the domain changes

Update the URL in these places, then run `npm run verify`:

- Every page's `canonical`, `og:url`, `og:image`, `twitter:image` and the JSON-LD block (all eight HTML files)
- `public/sitemap.xml`, `public/robots.txt` and `public/llms.txt`
- `SITE` and the route list in `scripts/check.mjs`

## Repository structure

```text
.
├── .github/workflows/   ci.yml (build and check), deploy.yml (GitHub Pages)
├── docs/REVIEW.md       Expert review notes and the list of facts to confirm
├── docs/REVIEW.md       Review findings, evidence boundaries and follow-up notes
├── public/              CV, images, icons, manifest, sitemap, robots, headers, 404
├── scripts/check.mjs    Post-build checks
├── index.html           Home page (the other pages are in their own folders)
├── portfolio/ resume/ journey/ contact/ terminal/ infrastructure/ design-system/   one index.html each
├── styles.css           Design system, layout, motion
├── script.js            Behavior (every feature checks that its elements exist)
└── vite.config.js       Multi-page build with relative asset paths
```

## Content integrity

Everything on the site comes from Karim's CV, certifications and public repositories. It does not claim employment, customer testimonials, production uptime or traffic that the projects do not have. Test results are shown with their limits (a single failover test, a dev environment, a WAF count that includes probe traffic).

## License

The code and design are personal portfolio material. Please do not reuse the personal content, certification links or branding as your own.
