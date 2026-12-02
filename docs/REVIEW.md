# Review notes

This is the critique of the first version of the site and the CV, seen from the people who will actually judge it: a senior DevOps engineer, a cloud architect, a recruiter, a designer, and someone checking SEO, accessibility and security. Each finding says what was wrong and what changed.

## Senior DevOps and cloud architect

| Finding | What changed |
| --- | --- |
| The site said the Terraform dev environment had RDS Multi-AZ. Your architecture diagram shows dev uses a single-AZ `db.t3.micro` with one NAT gateway, and Multi-AZ RDS plus one NAT per AZ is the prod configuration. A reviewer who opens the diagram would catch this. | Corrected everywhere. Diagrams label the standby database and second NAT gateway as prod only, and the notes have a "Dev and prod" entry. |
| The workflow section showed a generic six-step pipeline with a "Guard" step that does not match your repo. | Rebuilt as the real seven steps: `ci.yml` (ruff, pytest, terraform validate, Checkov advisory, no AWS credentials), then a manual `terraform-deploy.yml` with OIDC, plan, manual approval in a GitHub Environment, apply of the saved plan, smoke test on `/health` and `/ready`. |
| The scoped deploy role (state limited to the dev key, IAM limited to project-prefixed roles, `iam:PassRole` restricted by service, one region) is the strongest security detail in the CV and was missing from the site. | Added to the Nimbus notes. |
| The "engineering signals" strip was four buzzwords with no evidence. | Replaced by a list of measured results, each with where it was measured and its limit. The misleading WAF count (539 of 699 includes probe traffic) is stated next to it. |
| The hero said "LIVE SYSTEM MAP, healthy". It was a fake status indicator. | Removed. The hero diagram is labelled as what it is, a simplified overview. |
| Architecture claims had no diagram. | Every project now has one. Nimbus and the image pipeline have both an animated overview and your full diagram. The multi-region parts of the pipeline diagram are captioned as a documented design, not a running deployment. |

## Recruiter and hiring manager

| Finding | What changed |
| --- | --- |
| Site and CV disagreed on freelance work (the CV said "no professional employment"). | Your final CV settles it: freelance since Dec 2022, six live Arabic WordPress sites. The site now has an Experience section with the six live links, and says plainly that there is no full-time DevOps role yet. |
| No way to download the CV. | Download buttons in the header, hero and contact section, and a command in the quick search and terminal. The file is your final CV, unchanged. |
| Skills were mixed together. | Split into "Built in projects" and "Learned through courses and labs", as in the CV. |
| Marketing lines ("Proof over promises", "From commit to confidence", "The tools behind the outcome") read as generated. | Rewritten in plain first person, close to the wording of the CV. |

## Designer

| Finding | What changed |
| --- | --- |
| Dark navy with a cyan accent, numbered section labels, all-caps eyebrows and one accented word in every headline are the usual template look. | New direction: a light sky with drifting clouds and a blueprint grid, an architecture diagram as the hero, Inter Display for headings and Source Sans 3 for reading, both self-hosted, sentence-case headings, numbers only where the content really is a sequence (the pipeline). The site opens in a night theme (a sticky profile card, sky with stars and clouds) and has a light theme on the toggle. The layout follows the structure of the reference portfolio you sent: profile card, availability, CV button, search shortcut, areas of work, terminal. |
| Motion was decorative and could not be stopped. | One orchestrated entrance, diagrams that only animate while visible, and a pause button next to the moving content. `prefers-reduced-motion` turns it all off, and the pipeline walkthrough then shows its final state. |
| Diagrams were unreadable on phones. | They scroll sideways inside their frame with a hint, instead of shrinking to unreadable text. |

## SEO and performance

| Finding | What changed |
| --- | --- |
| `canonical`, `og:url`, the sitemap and robots.txt pointed at `karimrabiee.github.io/karimcloud/`, a URL that does not exist. Search engines were being told the live site is not canonical. | All point to `karimrabiee.github.io/karim-cloud-devops-portfolio/`. `scripts/check.mjs` fails the build if they drift apart again. |
| No social image, no Twitter card, no structured data, no manifest. | Added `og-image.png` (1200 x 630), Twitter card, JSON-LD `Person` and `WebSite` with certifications and profiles, web manifest and icons. |
| Leftover files from the site generator (`manus-routes.json`, `app.config.ts` with an external logo URL). | Removed. |
| Large PNG diagrams would hurt load time. | Converted to WebP: the 1.6 MB Nimbus diagram is 196 KB, with a 126 KB 1300 px version used on the page. Images are lazy-loaded with width and height set. The first load is about 116 KB of HTML, CSS and JS before compression. |

## Accessibility and security

- Skip link, landmarks, one `<h1>`, visible focus, keyboard-operable tabs, dialogs and palette, alt text on every image, `aria-live` regions for the terminal and notifications.
- Diagram SVGs have a title and description, and the images have long alt text.
- `public/_headers` sets a Content-Security-Policy, `X-Content-Type-Options`, `X-Frame-Options`, `Referrer-Policy`, `Permissions-Policy`, HSTS and long cache lifetimes for images.
- External links use `rel="noopener noreferrer"`.

## Please confirm these facts before publishing

These are in your documents, but a few look unusual or could cost you credibility if wrong.

1. **Education dates.** The CV says Bachelor of Information Technology, 2022 to 2025. A Faculty of Computers and AI degree normally takes four years. If you started in 2021, correct it in the CV, `index.html` and the terminal text.
2. **Phone number.** The CV PDF contains your phone number and it is a public file. That is useful for recruiters but also reaches scrapers. Remove it from the PDF if you prefer email and LinkedIn only.
3. **Email address.** `kareemrabie2020@gmail.com` uses a different spelling from "Karim" and a 2020 suffix. A plain `karim.rabie@...` address looks more professional. If you change it, update `index.html`, `script.js` and the CV.
4. **Credly.** The CV states the exam codes SAA-C03 and Terraform 004 and the validity dates. Check that they match your Credly badges exactly.
5. **Freelance details.** Six live sites, Riyadh and Jeddah, Dec 2022 to present, are taken from your CV. Make sure your clients are comfortable with their sites being listed.
6. **Graduation project.** The CV describes it in one line. Add a short testing and limits note in its repository, as the other projects have.
7. **Arabic version.** Employers in Saudi Arabia may read Arabic first. The pages are structured so an Arabic copy can be added. Say if you want it.
8. **Profile photo.** Portfolios like the reference site you sent usually have one. The supplied portrait is now used consistently in the shared header and profile rail. A neutral professional photo would help.

## What was not tested

The build environment had no network access, so these were not run: `npm ci` and `vite build` (the site was tested as static files with the built `dist/` output served at the root, while the release target is GitHub Pages), Lighthouse, and loading the self-hosted WOFF fonts on the published GitHub Pages path. Run `npm run verify` locally once, and run Lighthouse on the deployed URL.


## Second pass

The site was restructured into eight pages after a closer study of the reference portfolio. The defects found in the earlier implementation (including a hero diagram that rendered as `{{HERO}}` text) and the resulting fixes are recorded in this review.
