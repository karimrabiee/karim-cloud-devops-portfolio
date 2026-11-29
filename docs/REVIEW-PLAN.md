# Review plan and results

The plan has six phases. Each one says what was checked, how, and what came out. The last column is honest about what was verified here and what still needs a check on your machine.

## Phase 1: study the reference

I read adityacprtm.dev (About, Portfolio, Resume, Journey, Infrastructure). The Design System, Terminal and Contact pages could not be fetched (the site blocks automated access to some paths), so those were built from their navigation labels and my own judgement.

What I took from it, and how it appears here:

| Reference pattern | Here |
| --- | --- |
| Sticky profile card with availability, CV button, email and socials | `aside.profile` on every page at 1200 px and wider |
| Top navigation with nine pages, `Ctrl+K` search, theme switch | Eight pages (no Blog, see below), quick search, theme switch |
| Phone bottom navigation with a "More" entry | `.bottom-nav` at 700 px and narrower |
| Home: About Me, Profile table, Track Record, Areas of Work, Clients | The same order, with my own content |
| Portfolio: category chips with counts, cards with images | `/portfolio/`: chips with counts, cards with diagram thumbnails, then the full case studies |
| Resume: experience, education filter, tools grouped by area | `/resume/`: same structure, tools marked "used" or "learned" |
| Journey as a log with year chips and a milestone count | `/journey/`: count, year chips and type filters |
| Infrastructure: a topology you can select, plus a Runtime / Build / External stack | `/infrastructure/`: a selectable delivery diagram and the same three-column stack |
| Terminal page | `/terminal/`, with `neofetch`, `ls`, `date` and a `sudo` joke |
| Design System page | `/design-system/`: live colors, type, components, diagram language, motion rules |
| Self-hosted fonts, strict CSP, `llms.txt`, SEO per page | All done. Google Fonts is gone. |

Left out on purpose:

- **Blog.** There are no posts, and an empty blog page looks worse than no page.
- **EN/ID language switch.** It would need a full Arabic translation. I can add one if you want it.
- **"Replies within 24h", "All systems operational".** Claims your documents do not support. The site says "Open to work" and nothing more.
- **Adv / Int skill levels.** Nothing in your CV measures them. Tools are marked "used in a project or on client sites" or "learned in courses and labs", which your CV does support.
- **Server-side contact form.** The site has no backend. The form opens your email app.

## Phase 2: audit by the people who will read it

| Viewer | Question they ask | Verdict |
| --- | --- | --- |
| Senior DevOps / cloud engineer | Do the diagrams match the code? Are claims honest? | Dev vs prod corrected (single-AZ RDS in dev, Multi-AZ in prod). Pipeline matches `ci.yml` and `terraform-deploy.yml`. Limits are next to each result. |
| Recruiter | Can I see the level in 30 seconds? Can I download the CV? | Role, certifications and availability are above the fold. CV button in three places. |
| Hiring manager | Is there proof of delivery? | Public repositories, diagrams, a measured results list, certificates verifiable on Credly. |
| Full-stack / front-end engineer | Is the code clean, accessible and fast? | No framework runtime, about 130 KB of HTML + CSS + JS before compression, WebP images, self-hosted fonts, keyboard-operable widgets. |
| Designer | Does it feel designed? | One accent, one signal color, a neutral ladder, consistent diagram language, motion that explains something. |
| Security reviewer | What is the attack surface? | Static files. CSP that allows only this origin, nosniff, frame denial, strict referrer policy, HSTS. No third-party requests. |
| SEO / accessibility reviewer | Is each page indexable and usable? | Unique title, description, canonical, Open Graph and JSON-LD per page. Skip link, landmarks, one h1 per page, alt text, reduced-motion support. |

## Phase 3: defects found in my own work

These were found while reviewing the screenshots and the test results, and all are fixed.

| Defect | Fix |
| --- | --- |
| The hero diagram showed the text `{{HERO}}` instead of the diagram. | Placeholder is replaced. `scripts/check.mjs` and the UI tests now fail if any `{{...}}` reaches the output. |
| The contact band turned white in the night theme. | It keeps its own deep-blue palette in both themes. |
| Edge labels on the delivery diagram overlapped a node. | Shortened. |
| Pipeline-step nodes were stark white in the night theme. | Soft blue in the night theme, solid dark in the light theme. |
| The lightbox `<img>` had no `src`, which is invalid HTML. | It has a placeholder source. |
| Google Fonts was a third-party request and the layout depended on a font I could not load while testing. | Fonts are subset and self-hosted, so what was tested is what ships. |
| Heading font changed. | Headings use Inter Display (the font all my screenshots used) instead of Bricolage Grotesque. |

## Phase 4: test matrix

Run with Playwright against the built pages, with `public/` served at the web root the way Vite and Cloudflare Pages do.

| Check | Result |
| --- | --- |
| 8 pages x 7 viewports (360, 390, 768, 1024, 1280, 1440, 1920 px): no horizontal scroll, no console errors, no failed requests, no broken images, exactly one `<h1>`, correct navigation mode (desktop bar, menu button, bottom bar), no tiny tap targets | Pass |
| Portfolio filters and counts, `#courses` deep link, journey filters, education filter, topology select and deselect, terminal commands, live design tokens, theme persistence across pages, quick search across pages, skip link as first Tab stop, mobile "More" menu | Pass |
| `prefers-reduced-motion`: clouds, stars, packets and typing stop, and content stays visible | Pass |
| `scripts/check.mjs` on a flattened copy of the site: links, canonical, `og:url`, sitemap, robots, alt text, ids, anchors, self-hosted fonts, 250 KB first-load budget | Pass (about 130 KB uncompressed) |

## Phase 5: not verified here

- `npm ci` and `vite build` (no network in the build environment). Run `npm run verify` once.
- Lighthouse and WebPageTest on the deployed URL.
- Screen-reader testing (NVDA, VoiceOver). The markup follows the ARIA patterns, but it has not been listened to.
- Safari and Firefox. Testing used Chromium only.
- The WOFF fonts can be recompressed to WOFF2 for about 30 percent less transfer: `pyftsubset ... --flavor=woff2` (needs the `brotli` Python package).

## Phase 6: your decisions

See the list at the end of `docs/REVIEW.md`: education dates, the phone number in the CV, the email address, the Credly details, client consent, a profile photo, and whether you want an Arabic version.
