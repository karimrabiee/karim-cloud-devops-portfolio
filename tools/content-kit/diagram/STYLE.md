# Diagram style guide (SVG)

Hand-written SVG, one file per diagram, kept next to the post that uses it. No icon packs and no 3D. AWS service names are written as text, not shown as logos.

## Rules
- **Colours come from CSS variables with dark fallbacks.** An example is `fill: var(--surface, #15171e)`. Inline the SVG in a carousel slide and it takes the slide theme (dark or light). Opened on its own, it uses the dark fallbacks. `diagram/render.py --theme light` produces the light version.
- **Fonts:** node titles use DM Sans 600. Sub-lines, edge labels and band labels use JetBrains Mono 400/600.
- **Minimum type size**
  - Blog diagrams (1200–1400 viewBox width): 20px, which renders at about 12–14px when the blog column is 800px wide.
  - Carousel diagrams: draw at the slide content width (viewBox 888 wide, scale 1:1) with text of 24px or more. The carousel QA fails any SVG text that renders below 24px.
- **Node kinds**
  | Class | Meaning | Look |
  |---|---|---|
  | `.node` | a process or service we run | surface fill, solid border |
  | `.nodeD` | data store (PostgreSQL, RDS) | accent-soft fill, accent border |
  | `.ext` | outside our control (browser, monitored sites) | no fill, dashed border |
  | `.group` | runtime boundary (ECS Fargate) | dotted border, label in accent mono caps |
- **Status bands:** a solid `.band` means built or tested. A dashed amber `.bandP` means **planned, not deployed**. Anything we have not run must sit inside a `.bandP` with the words "NOT DEPLOYED" in its label.
- **Edges:** use 2.5px `--edge` lines with the single `#ah` arrow marker and right-angle elbows only (no curves). Label an edge only when the label adds a fact, with 1–2 words above or below the line.
- **Grid:** keep 8px steps. Node height is 90 or 110, with 24px inner padding. Place text baselines at y+48 for the title and y+80 for the sub-line.
- **Honesty:** every label must trace to a doc. Put the source in the subtitle (for example `from docs/architecture.md and README.md`), along with name and domain.
- **Accessibility:** `role="img"`, plus a `<title>` and a `<desc>` that describe the whole flow in sentences. Reuse the desc as alt text.

## Contrast
Arrows (`--edge`) reach 7.6:1 on dark and 5.5:1 on light. Node borders (`--line-strong`) are about 1.9:1 and only decorate the box. The text inside each node carries the meaning, so the diagram still reads without them.

## Files
- `incivra-architecture.svg`: the app as tested locally, with the planned AWS target (ALB + WAF, ECS Fargate api/worker, RDS, KMS, CloudWatch) below it.
- `../carousel/samples/trivy-before-after.svg`: a carousel-size example (888 wide).
