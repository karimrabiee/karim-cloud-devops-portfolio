# Redesign plan: "The Reviewed Change"

Branch: `redesign/karim-signature`. Nothing merges to `main` until Karim has seen the result and `karimrabie.dev` is active on Cloudflare Pages.

## Why
The previous version copied the layout of another engineer's site: three-part header card, sidebar card, "About Me." with a blue full stop, triangle art, cobalt and Poppins. Recolouring does not fix that. The structure has to change, while the calm, the order and the speed stay.

## Idea
Every project is shown as a reviewed change: **Plan, Approve, Apply, Evidence**. The page is neutral. Copper marks the human approval gate, links, focus and the current page, and nothing else.

## Hard rules
- Static HTML, CSS and vanilla JS with Vite. CSP stays `'self'` only: no inline styles, no inline scripts, no third-party requests.
- `npm run verify` passes. First load stays under 250 KB. WCAG AA in both themes. No horizontal scroll from 320 px up.
- Every existing URL keeps working.
- Copy: plain English, no invented numbers, limits stay visible. Never "production" for INCIVRA or Nimbus. Never list FastAPI, Flask, SQL, PostgreSQL or MySQL as skills. No course hours. No self-diminishing words ("early-career", "small", "just").
- INCIVRA is the lead project, Nimbus Store is second.
- Say "deployed through the pipeline", not "I deployed", for the 17 December 2026 run.

## Tokens
| Token | Light | Dark |
| --- | --- | --- |
| `--bg` | `#F6F7F8` | `#0F1114` |
| `--card` | `#FFFFFF` | `#16191E` |
| `--card-2`, `--tint`, `--rack` | `#ECEEF1` | `#1E2228` |
| `--ink` | `#14171C` | `#F2F4F6` |
| `--text` | `#343A43` | `#CBD0D7` |
| `--muted` | `#59616D` | `#99A1AD` |
| `--line` | `#DDE1E6` | `#2A2F37` |
| `--border-ui` | `#7C8592` | `#6C7683` |
| `--accent` (was `--blue`) | `#96470B` | `#F0A35E` |
| `--accent-soft` | `#FBEEE2` | `#33241A` |
| `--green` | `#1C6B45` | `#6CC797` |

Primary buttons and pressed chips are ink, not copper. Type: Instrument Sans Variable for headings and text, IBM Plex Mono for commands, IDs and dates only (both OFL, self-hosted). Sentence case everywhere. Radius 10 px for panels, 6 px for controls. One-pixel borders, no resting shadow.

## Shell (all pages, one source: `scripts/shell.mjs`)
- One sticky top bar: avatar and name, then Projects, Resume, Blog, Contact, then search, theme and CV. No sidebar and no floating main card.
- Phone: top bar plus bottom navigation (Home, Projects, Resume, Blog, More).
- Footer: email, LinkedIn, GitHub, Credly, and the secondary pages (Journey, Infrastructure, Terminal, Design system).

## Homepage, in order (after the outside review)
1. **Intro.** H1 "I build AWS infrastructure with Terraform, and every change waits for approval." Role, target regions and availability in one line, then CV and project buttons. Beside it, the INCIVRA change record: Plan, Approve (the copper gate), Apply, Verify. The limit (dev run, destroyed the same day, production not deployed) sits under it as one plain line.
2. **INCIVRA case study.** Problem, what was built, what broke on real AWS, result. Three defects appeared in real runs: a missing `secretsmanager:GetRandomPassword` permission, a `for_each` keyed on NAT gateway IDs unknown at plan time, and a KMS denial traced through CloudTrail. The fourth, permissions for the RDS-managed secret, was caught in review before an apply.
3. **More work.** Nimbus Store and the serverless image pipeline: decision, evidence, limit. The change-record form is used for INCIVRA only, where the approval sequence is real.
4. **How a change ships.** The existing animated diagram, restyled.
5. **Certifications.** AWS SAA, Terraform Associate, then MaharaTech Cybersecurity for Beginners, one row each with a verify link.
6. **Client websites.** One paragraph and the six links.
7. **About Karim**, with portrait and his own line, then **latest notes** and **contact**.

The full evidence ledger stays on the Projects page.

## Motion (three effects, all off with reduced motion or the pause control)
1. The change-record line draws to the approval gate, pauses, then continues. The finished state is in the HTML.
2. Sections rise softly once as they enter the view (CSS scroll-driven animation where supported, static elsewhere).
3. The navigation underline and page content move between pages with cross-document view transitions.

## Other work in this branch
- Public CV rebuilt from the approved December master CV (the old file did not mention INCIVRA).
- Project pages for INCIVRA and Nimbus Store get real introductions.
- Credly links use the public `/badges/` form.
- The build stops publishing leftovers: a group photo with other people's names, a tool manifest and two outdated resumes. Old resume URLs redirect to the current CV.
- `deploy.yml`: actions pinned to commit SHAs, write permissions only on the deploy job.
- Site URL becomes `https://karimrabie.dev/`.

## Review gates
1. This plan is reviewed before the build.
2. The built pages are reviewed by UI/UX, hiring, DevOps/security and accessibility reviewers, with screenshots at 390, 820 and 1440 px in both themes.
3. Karim approves, then the domain goes live, then the branch merges.
