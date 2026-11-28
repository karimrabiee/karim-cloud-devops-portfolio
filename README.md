# Karim Rabie: Cloud and DevOps portfolio

Source for [karim-cloud-devops-portfolio.pages.dev](https://karim-cloud-devops-portfolio.pages.dev/), the portfolio of Karim Rabie, a junior DevOps engineer focused on AWS, Terraform and CI/CD.

It is a static site with no backend, no database, no tracking and no runtime secrets. The only third-party request is Google Fonts.

## What is on the page

- Night theme by default (light theme on the toggle), with a sticky profile card on wide screens: availability, CV download, contact and links.
- Hero with a starry sky, drifting clouds, a typed tool line and an animated diagram of how a change reaches AWS and how user traffic flows. A pause button and `prefers-reduced-motion` stop all motion.
- "What I work on": four areas, each tied to something done in a project.
- A list of what the projects have measured, each with its limit stated next to it.
- Four projects. Each has an architecture diagram: an animated overview plus the full diagram (zoomable viewer) where one exists.
- A step-by-step walkthrough of the Terraform deploy pipeline (`ci.yml` and `terraform-deploy.yml`).
- Skills (built in projects vs learned in courses), experience, certifications with Credly links, education.
- Quick search on `Ctrl+K` / `Cmd+K`, and a small terminal that answers with facts from the CV.
- CV download (PDF), light and dark themes, schema.org `Person` data, Open Graph and Twitter cards, sitemap, robots, web manifest.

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

`scripts/check.mjs` fails if the output is missing files, links to a file that does not exist, the canonical / `og:url` / sitemap / robots URLs disagree, an image has no alt text, there is not exactly one `<h1>`, ids are duplicated, or the first-load HTML + CSS + JS is over 250 KB. The same check runs in `.github/workflows/ci.yml`.

## Where to change things

| What | File |
| --- | --- |
| All text, project details, links | `index.html` |
| Colors, type, layout, motion | `styles.css` (tokens are at the top) |
| Theme, menu, diagrams, search, terminal | `script.js` |
| CV (the file people download) | `public/Karim_Rabie_Junior_DevOps_Engineer_CV.pdf`. Replace the file and keep the name. |
| Architecture images | `public/images/`. Each has a full-size file and a 1300 px version (`-1300.webp`). Keep the same names, or update the `data-full` and `src` attributes in `index.html`. |
| Security headers and caching | `public/_headers` (Cloudflare Pages) |
| Social image | `public/og-image.png` (1200 x 630) |

The terminal answers and the quick-search entries are written in `script.js`. If a project, certification or link changes, update them there too.

## Deploy

### Cloudflare Pages (current)

- Framework preset: **Vite**
- Build command: `npm run build`
- Output directory: `dist`
- Node.js version: `22`
- Environment variables: none

`public/_headers` sets a Content-Security-Policy that allows only this site, Google Fonts and inline-free scripts. If you turn on Cloudflare Web Analytics, add `https://static.cloudflareinsights.com` to `script-src` and `https://cloudflareinsights.com` to `connect-src`, otherwise the beacon is blocked.

### GitHub Pages (optional)

`.github/workflows/deploy.yml` builds and deploys to GitHub Pages on every push to `main`. In **Settings, Pages**, set **Source** to **GitHub Actions**. Asset paths are relative (`base: "./"` in `vite.config.js`), so a project-site sub-path works. Cloudflare Pages and GitHub Pages can run side by side, but only one should be the canonical URL.

### If the domain changes

Update the URL in these places, then run `npm run verify`:

- `index.html`: `canonical`, `og:url`, `og:image`, `twitter:image`, and the JSON-LD block
- `public/sitemap.xml` and `public/robots.txt`

## Repository structure

```text
.
├── .github/workflows/   ci.yml (build and check), deploy.yml (GitHub Pages)
├── docs/REVIEW.md       Expert review notes and the list of facts to confirm
├── public/              CV, images, icons, manifest, sitemap, robots, headers, 404
├── scripts/check.mjs    Post-build checks
├── index.html           Content and SEO metadata
├── styles.css           Design system, layout, motion
├── script.js            Behavior
└── vite.config.js       Relative asset paths
```

## Content integrity

Everything on the site comes from Karim's CV, certifications and public repositories. It does not claim employment, customer testimonials, production uptime or traffic that the projects do not have. Test results are shown with their limits (a single failover test, a dev environment, a WAF count that includes probe traffic).

## License

The code and design are personal portfolio material. Please do not reuse the personal content, certification links or branding as your own.
