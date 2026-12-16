# Content kit: visuals as code

This kit generates LinkedIn carousels (PDF + PNG + alt text), blog OG images and diagrams from plain text files. Everything is a draft until Karim reviews it. Nothing here posts or publishes anything.

```
content-kit/
  BRAND.md                 palette + contrast table, fonts, type scale, grid, lockup, chips, do/don't
  brand/tokens.css         shared colours, fonts, chip + lockup styles
  brand/kit.py             shared helpers + layout QA (safe area, clipping, min 24px, orphan words)
  brand/contrast.py        WCAG contrast check (exit 1 on failure)
  brand/logo-mark.svg      copied from the portfolio site
  fonts/                   DM Sans + JetBrains Mono woff2 (OFL 1.1) + licences
  carousel/build.py        YAML slide file -> carousel.pdf + slide-NN.png + alt.txt
  carousel/slides.css      slide templates (1080x1350)
  carousel/samples/        broke-fixed-trivy.yaml (8 slides) + trivy-before-after.svg
  og/build.py              post frontmatter -> 1200x630 PNG
  og/samples/              trivy-14-high.md
  diagram/STYLE.md         SVG diagram rules
  diagram/incivra-architecture.svg
  diagram/render.py        SVG -> PNG (dark/light)
  out/                     generated files
```

## Setup (once)
```bash
pip install playwright pyyaml --break-system-packages
python -m playwright install chromium
```
The fonts are already in `fonts/`. To refresh them, run `npm i @fontsource/dm-sans @fontsource/jetbrains-mono` and copy the `latin-*-normal.woff2` files.

## Carousel
```bash
python3 carousel/build.py carousel/samples/broke-fixed-trivy.yaml            # -> out/broke-fixed-trivy/
python3 carousel/build.py my-post.yaml --theme light                         # light variant
python3 carousel/build.py my-post.yaml --scale 2                             # 2160x2700 PNGs
```
Upload `carousel.pdf` to LinkedIn as a document post. Paste each slide's alt text from `alt.txt`.

Slide file format:
```yaml
meta:
  series: broke-fixed      # incivra-log | broke-fixed | trick | why-i-chose | field-notes | learning-log
  series_no: 4             # optional
  tool: Docker             # only for series: trick -> "Trick · Docker #4"
  theme: dark
  role: "Cloud & DevOps · AWS SAA · Terraform Associate"
  url: karim-cloud-devops-portfolio.pages.dev/blog/<slug>/
slides:
  - type: cover            # meta (small line), hook, sub
  - type: problem          # kicker, title, text?, terminal: {title, right?, lines[]}, note?
  - type: step             # kicker?, number? | figure + figure_of, title, lines (1-3), code?: {title, lines[]}
  - type: diagram          # kicker?, title, svg (path relative to the yaml), caption?
  - type: takeaway         # kicker?, statement, text?, lines?
  - type: end              # cta (default "Full write-up on my blog"), url?, text?
  # every slide: alt: "..."  (required in practice; the build warns if missing)
```
Inline text: `` `code` ``, `**bold**`, `==accent==`. Straight quotes become curly ones.
Terminal lines: `$ ` gives a prompt and `# ` gives a comment. You can also mark spans as `{ok:..}` `{err:..}` `{wrn:..}` `{c:..}`.
Keep code lines to about 46 characters or fewer; split long commands with ` \`.

**Layout QA.** The build **stops with exit code 1** if any element leaves the safe area or a block clips (horizontal code overflow included). It also stops on text that renders below 24px (SVG text too) and on a headline that ends with one orphan word. Fix it by cutting words. `--force` writes the files anyway, for drafts only.

## OG image
```bash
python3 og/build.py og/samples/trivy-14-high.md          # -> out/og/trivy-14-high.png
python3 og/build.py ../blog/posts/*.md --out out/og      # many at once
```
It reads `title`, `series`, `series_no`, `tool`, `project`, `date_happened` and `tags` (up to 3). The filename comes from `slug`, or from the file name if there is no `slug`. Titles are fitted from 72 down to 52px over at most 3 lines; a longer title fails the build.

## Diagrams
```bash
python3 diagram/render.py diagram/incivra-architecture.svg               # dark PNG
python3 diagram/render.py diagram/incivra-architecture.svg --theme light --scale 2
```
The rules are in `diagram/STYLE.md`. In a carousel, use the `diagram` slide type with an SVG drawn 888 wide.

## Check before posting
1. `python3 brand/contrast.py` passes (after any palette change).
2. The build passes with no `[error]`.
3. Open every PNG at phone size (about 360px wide). The title should read in 1 second.
4. Every number, command and PR in the slides matches the source doc. Draft labels (`series_no`, placeholder URL slug and date) are filled in.
5. Karim approves. Then he posts by hand.

## Demo outputs (generated 2026-12-16)
- `out/broke-fixed-trivy/carousel.pdf`, `slide-01.png` … `slide-08.png`, `alt.txt`. The source is incivra `docs/TROUBLESHOOTING.md` entry 4. Slide 2 is a *summary* of the CI result because the raw Trivy log was not saved; paste the real output if you have it. The blog URL slug is a placeholder.
- `out/og/trivy-14-high.png`
- `out/diagram/incivra-architecture-dark.png`, `-light.png`
