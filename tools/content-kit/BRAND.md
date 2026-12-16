# Karim Rabie: visual brand for LinkedIn and the blog

The brand should feel calm, technical and credible. It uses one accent colour, one sans font, one mono font and a dark terminal look for code. Every visual shows the **series label, the name and the domain**.
The colours come from the portfolio site's `styles.css` (`--blue`, `--ink`, `--bg`, …), so posts and the blog read as one system.

## Palette

| Token | Dark (default) | Light | Use |
|---|---|---|---|
| `--bg` | `#0d0e12` | `#f4f6fb` | page / slide background |
| `--surface` | `#15171e` | `#ffffff` | cards, URL box, diagram nodes |
| `--ink` | `#f1f3f9` | `#1a202c` | headings |
| `--text` | `#d6dae6` | `#2d3748` | body |
| `--muted` | `#9aa2b8` | `#4a5568` | meta, captions, page numbers |
| `--line` | `#2a2f3c` | `#d5dbe6` | hairlines (decorative) |
| `--accent` | `#7b95ff` | `#1a40d8` | **the one accent**: kicker, chip, highlight, URL |
| `--accent-soft` | `#1c2447` | `#e6ebfc` | chip fill, data-store fill |
| `--term` | `#08090c` | `#08090c` | terminal/code block (dark in both themes) |
| `--good` / `--bad` / `--warn` | `#3ec77c` / `#ff8a80` / `#f0a15f` | `#15803d` / `#b42318` / `#a8431a` | **semantic only**: PASS/FAIL in terminals and diagrams, "planned" band |

Use dark for carousels and OG images, and light for anything printed or embedded in light pages. Generate either theme with `--theme`.

### Contrast (WCAG 2.x AA), checked by `python3 brand/contrast.py`
All kit text is 24px or larger, but every text pair is still held to the 4.5:1 normal-text level.

| Theme | Foreground | Background | Ratio | Needs | Result | Used for |
|---|---|---|---|---|---|---|
| dark | `ink` #f1f3f9 | `bg` #0d0e12 | 17.39:1 | 4.5:1 | AA pass | headings |
| dark | `text` #d6dae6 | `bg` #0d0e12 | 13.81:1 | 4.5:1 | AA pass | body |
| dark | `muted` #9aa2b8 | `bg` #0d0e12 | 7.56:1 | 4.5:1 | AA pass | meta, captions, page no. |
| dark | `accent` #7b95ff | `bg` #0d0e12 | 6.97:1 | 4.5:1 | AA pass | accent text, URL |
| dark | `ink` #f1f3f9 | `accent_soft` #1c2447 | 13.59:1 | 4.5:1 | AA pass | chip label |
| dark | `ink` #f1f3f9 | `surface` #15171e | 16.13:1 | 4.5:1 | AA pass | card text |
| dark | `muted` #9aa2b8 | `surface` #15171e | 7.02:1 | 4.5:1 | AA pass | card meta |
| dark | `t_text` #d6dae6 | `term` #08090c | 14.25:1 | 4.5:1 | AA pass | terminal text |
| dark | `t_muted` #8b93a7 | `term` #08090c | 6.48:1 | 4.5:1 | AA pass | terminal comments |
| dark | `accent` #7b95ff | `term` #08090c | 7.19:1 | 4.5:1 | AA pass | terminal prompt |
| dark | `good` #3ec77c | `term` #08090c | 9.16:1 | 4.5:1 | AA pass | terminal PASS |
| dark | `bad` #ff8a80 | `term` #08090c | 8.72:1 | 4.5:1 | AA pass | terminal FAIL |
| dark | `warn` #f0a15f | `term` #08090c | 9.45:1 | 4.5:1 | AA pass | terminal WARN |
| dark | `good` #3ec77c | `surface` #15171e | 8.24:1 | 3.0:1 | AA pass | diagram pass mark |
| dark | `bad` #ff8a80 | `surface` #15171e | 7.84:1 | 3.0:1 | AA pass | diagram fail mark |
| dark | `accent` #7b95ff | `bg` #0d0e12 | 6.97:1 | 3.0:1 | AA pass | chip border, arrows (non-text) |
| light | `ink` #1a202c | `bg` #f4f6fb | 15.09:1 | 4.5:1 | AA pass | headings |
| light | `text` #2d3748 | `bg` #f4f6fb | 11.09:1 | 4.5:1 | AA pass | body |
| light | `muted` #4a5568 | `bg` #f4f6fb | 6.96:1 | 4.5:1 | AA pass | meta, captions, page no. |
| light | `accent` #1a40d8 | `bg` #f4f6fb | 7.01:1 | 4.5:1 | AA pass | accent text, URL |
| light | `ink` #1a202c | `accent_soft` #e6ebfc | 13.72:1 | 4.5:1 | AA pass | chip label |
| light | `ink` #1a202c | `surface` #ffffff | 16.32:1 | 4.5:1 | AA pass | card text |
| light | `muted` #4a5568 | `surface` #ffffff | 7.53:1 | 4.5:1 | AA pass | card meta |
| light | `good` #15803d | `surface` #ffffff | 5.02:1 | 4.5:1 | AA pass | pass label |
| light | `bad` #b42318 | `surface` #ffffff | 6.57:1 | 4.5:1 | AA pass | fail label |
| light | `warn` #a8431a | `surface` #ffffff | 6.03:1 | 4.5:1 | AA pass | warn label |
| light | `accent` #1a40d8 | `bg` #f4f6fb | 7.01:1 | 3.0:1 | AA pass | chip border, arrows (non-text) |

Non-text: arrows reach 7.6:1 (dark) and 5.5:1 (light). Hairlines and node borders are decorative and are not relied on for meaning.

## Fonts (both SIL Open Font License 1.1, self-hosted in `fonts/`)
- **DM Sans** 400/500/700 for headlines and body. The blog already uses it for headings.
- **JetBrains Mono** 400/600 for code, terminals, kickers, chips and meta. The blog currently uses DejaVu Sans Mono as "Mono". JetBrains Mono was chosen here because it has clearer `0/O` and `1/l` shapes in screenshots of code. If you want an exact match, swap it on the site too; both fonts are free.
- Source: npm `@fontsource/dm-sans` and `@fontsource/jetbrains-mono` (latin subset, woff2). The licence texts are in `fonts/LICENSE-*.txt`. The OFL allows embedding in PDFs and images and self-hosting. Do not sell the fonts on their own.

## Type scale (1080px-wide slides; nothing below 24px)
| Role | Size / line-height | Font |
|---|---|---|
| Cover hook | 96 / 1.04, 700, -0.03em | DM Sans |
| Statement (takeaway, end CTA) | 72 / 1.1, 700 | DM Sans |
| Slide title | 60 / 1.1, 700 | DM Sans |
| Lead | 36 / 1.4 | DM Sans |
| Body line | 32 / 1.45 | DM Sans |
| Code / terminal | 28 / 1.55 (max about 46 characters per line) | JetBrains Mono |
| Kicker, chip, meta, page number, domain | 24 | JetBrains Mono |
| Big figure (e.g. `9/14`) | 224 + 96 | JetBrains Mono |

The OG image (1200×630) fits its title from 72 down to 52px, with at most 3 lines. Its meta is 24px.
Headlines use `text-wrap: balance` and body text uses `text-wrap: pretty`. The build fails if a headline ends in a single orphan word.

## Spacing grid
- Base unit is 8px. The steps are 8 / 16 / 24 / 32 / 48 / 72 / 96.
- **Slide safe area:** 96px left and right, 88px top and bottom. The QA step fails the build if anything crosses it. That leaves an 888px content width.
- **Inner slides** keep a fixed rhythm. The top row (chip + page no.) is 56px, then a 96px gap, then the kicker at y=240 on every slide, then the title. The footer sits under a 2px rule. Only the cover and end slides are centred vertically.
- An 8px accent rule runs along the left edge of every slide and OG image.

## Name lockup
`[logo mark 48px]  Karim Rabie` (DM Sans 700, 26px), with the domain under it in JetBrains Mono 24px, muted:
`karim-cloud-devops-portfolio.pages.dev`. This is a **placeholder until a custom domain exists**. Change `DEFAULT_DOMAIN` in `brand/kit.py` or `meta.domain` per file.
The logo mark is the site's `public/logo-mark.svg`, copied to `brand/`. The end slide uses the 88px version of the lockup with one role line.

## Series chips
The chip is a pill: 56px tall, 2px accent border, accent-soft fill, JetBrains Mono 600 24px, ink text.
The series is told apart by the **shape of the marker**, not by colour, so the one-accent rule holds and the chip still reads in grayscale:

| Series | Label on chip | Marker |
|---|---|---|
| `incivra-log` | INCIVRA Log #N | square |
| `broke-fixed` | Broke & Fixed #N | triangle |
| `trick` | Trick · Git #N (tool from `tool:`) | dot |
| `why-i-chose` | Why I Chose #N | diamond |
| `field-notes` | Field Notes #N | dash |
| `learning-log` | Learning Log #N | ring |

## Do
- Use real terminals, real commands and real numbers from the docs or PRs. Label summaries as summaries ("not the raw Trivy log").
- Give each slide one idea, with 1–3 short lines.
- Put the date the work happened on the cover and in the OG meta.
- Draw diagrams in the kit SVG style. Mark anything not run as **"planned, not deployed"**.
- Write alt text for every slide (it goes to `alt.txt`) and paste it into LinkedIn.

## Don't
- No AI-generated images, stock photos, 3D icons, isometric clip-art or mock "hacker" art.
- No emoji, as bullets or anywhere else. Bullets are the accent dash.
- No second accent colour, gradients on text, drop shadows or glow effects. The faint top-right glow on the OG image is the only exception.
- No text below 24px on slides. Never shrink text to make it fit; cut words instead.
- No account IDs, ARNs, IPs, emails or client names in any visual.
- Never claim deployment, production use or load results beyond what the docs say.
