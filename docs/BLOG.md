# Writing and publishing on the blog

Posts are Markdown files in `content/`. The build turns them into pages with the same header,
sidebar, footer and styles as the rest of the site. Nothing is published until a pull request
is merged into `main`.

## Where things go

| You write | File | Page |
| --- | --- | --- |
| A post | `content/posts/<slug>.md` | `/blog/<slug>/` |
| A short TIL note | `content/til/<slug>.md` | `/til/<slug>/` (and `/til/` once there is one) |
| A topic intro | `content/topics/<tag>.md` | `/topics/<tag>/` |
| A project story intro | `content/projects/<project>.md` | `/projects/<project>/` |
| A cheat sheet | `content/cheatsheets/<tool>.md` | `/cheatsheets/<tool>/` |
| The "Start here" page | `content/pages/start.md` | `/start/` |

Generated automatically: the blog index `/blog/` (newest first, search and topic filter),
one page per series `/blog/series/<series>/`, the RSS feed `/feed.xml`, and the sitemap with a
`lastmod` per page. You never edit `vite.config.js` for a post.

Hubs only appear once they have at least one published post. Topic and project intros, the cheat
sheets and `/start/` are placeholders with `draft: true` until you write them.

`<slug>` is the URL: lowercase words with dashes, for example `terraform-lock-file-fix`. Never
rename a published slug: the old URL would break.

## Write a post

1. Copy `content/posts/_TEMPLATE.md` (files starting with `_` are ignored) to `content/posts/<slug>.md`.
2. Fill the frontmatter (below). Keep `draft: true` while writing.
3. Write. Use the sections of the template as a guide: what you tried to do, what happened, what
   you tried, the fix and why it works, the evidence, what you would do differently.
4. Preview with `npm run dev` and open `http://localhost:3000/blog/<slug>/`. Drafts show an orange
   "Draft: not published" label.

### Frontmatter

```yaml
---
title: "Terraform lock files: why CI failed on a new provider"   # required
description: "50 to 170 characters. Used in Google results and link previews."  # required
date_happened: 2026-10-14     # required for posts: when the work really happened
date_published: 2026-12-20    # required: the day it goes live
updated: 2026-12-20           # optional: change it when you edit later (sitemap and JSON-LD use it)
series: "Broke & Fixed"       # optional, see the list below
series_no: 1                  # required when series is set; unique inside the series
project: incivra              # optional: incivra or nimbus
tags: [terraform, ci-cd]      # required: 1 to 3 tags from the list below
og_image: /images/blog/<slug>.png  # optional: 1200x630 in public/; default is the site card
interactive: true             # optional: topic chips, problem cards, copy buttons (see below)
canonical: https://...        # optional: only if the post was first published elsewhere
refs:                         # optional: commits / PRs that prove the work
  - label: "PR #7: commit .terraform.lock.hcl"
    url: https://github.com/karimrabiee/<repo>/pull/7
draft: true                   # false = published when the PR is merged
---
```

The build fails, with a list of every problem, if a field is missing or wrong: an unknown tag,
a description that is too short, `date_happened` after `date_published`, two posts with the same
series number, an `og_image` that is not in `public/`.

How dates show on the page: `Worked on: October 2026 · Published 20 Dec 2026 · Updated ... · 4 min read`.
Never present old work as new: `date_happened` is what makes that visible.

### Series

| `series:` | Use for |
| --- | --- |
| `INCIVRA Log` | the INCIVRA project story, in order |
| `Broke & Fixed` | one real error and its fix |
| `Trick · Git` (also `GitHub Actions`, `Terraform`, `Docker`, `Bash`, `Linux`, `AWS`, `Python`) | one useful command or pattern |
| `Why I Chose` | a decision record (ADR) |
| `Field Notes` | freelance work, anonymised |
| `Learning Log` | something learned from a course or the docs |

The label shown on the page and in the feed is `<series> #<series_no>`, the same words that start
the LinkedIn post.

### Tags

`terraform`, `aws`, `iam-security`, `github-actions`, `git`, `ci-cd`, `docker`, `testing`,
`observability`, `linux-bash`, `python-fastapi`, `automation`.

Tags, series, projects and cheat sheets are defined in `scripts/content/taxonomy.mjs`. Add one
there before using it.

### Markdown extras

Code blocks are highlighted at build time (no JavaScript in the browser). Always name the language:

````markdown
```bash
terraform init -upgrade
```
````

Languages: `bash`, `shell`, `console`, `hcl`/`terraform`, `yaml`, `json`, `dockerfile`, `python`,
`javascript`, `typescript`, `sql`, `ini`, `toml`, `diff`, `markdown`, `html`, `css`, `powershell`, `text`.

Evidence box (every post should have one):

```markdown
::: evidence

- **Tested:** ran `terraform plan` in dev; the error was gone.
- **Not tested:** `apply` in AWS; nothing was deployed.

:::
```

Highlighted note: `::: note` ... `:::`. Images: put them in `public/images/blog/` and write
`![Clear alt text](/images/blog/file.webp)`. Headings `##` and `###` get a `#` link automatically.

### Interactive posts

Add `interactive: true` to the frontmatter of a long guide. Only those pages load
`/blog-interactive.js` and `/blog-interactive.css` (same origin, so the CSP still holds), and every
code block gets a **Copy** button. Each block below is plain HTML that reads fine without JavaScript.

````markdown
::: filters
- git: Everyday Git
- actions: GitHub Actions
:::

::: topics git
## A section the "Everyday Git" chip keeps visible
:::

::: problem head-ref git | `gh pr create`: "Head ref must be a branch"
**Symptom** ... **Cause** ... **Fix** ... **Now** ...
:::

::: finder
- [`gh pr create`: "Head ref must be a branch"](#problem-head-ref)
:::

::: checklist before-pr
- `git status -sb` shows the right branch.
:::
````

| Block | Without JavaScript | With JavaScript |
| --- | --- | --- |
| `filters` (list of `key: Label`) | hidden | topic chips that show only matching `topics` blocks and `problem` cards |
| `topics <keys>` | a normal section | shown or hidden by the chips |
| `problem <id> <keys> \| Title` | a native `<details>` card, id `problem-<id>` | same, opened by the finder or a `#problem-<id>` link |
| `finder` (list of links to cards) | a list of links | a "What do you see?" select that opens the card |
| `checklist <key>` (a list) | a list | checkboxes saved in `localStorage` for this page |

Keys are lowercase words with dashes. Keep the chips to 4-6 topics.

Not allowed (the build check fails): inline `style="..."`, external fonts or scripts, the word
TODO in published text, a second `# h1`.

## TIL notes

Same frontmatter, shorter body. Copy `content/til/_TEMPLATE.md`. `date_happened` is optional.

## Check before you open a pull request

```bash
npm run dev               # preview, drafts included, reloads on save
npm run lint:md           # markdownlint on content/
npm run check:sensitive   # account IDs, ARNs, keys, IPs, amazonaws.com hosts, private e-mails
npm run verify            # production build (no drafts) + site checks
npm run build:drafts      # build including drafts, output in dist/
```

The sensitive-data check allows only documentation IP ranges (`203.0.113.x`, `198.51.100.x`,
`192.0.2.x`) and `127.0.0.1`. Replace real values: `123456789012` becomes `<ACCOUNT_ID>`, a real
IP becomes `203.0.113.10`. A private CIDR such as `10.0.0.0/16` in a Terraform example is also
flagged: write it as `<VPC_CIDR>`, or, if it really is harmless, end the line with
`<!-- sensitive-ok: example CIDR -->` and say why in the PR.

## Publish flow

1. `git switch -c post/<slug>`
2. Write the post with `draft: true`, commit, preview.
3. When it is ready: set `draft: false`, set `date_published` (and `updated`) to the publish day.
4. Push the branch and open a pull request. The template has a truth and sensitive-data checklist.
5. CI runs: production build + checks, build with drafts, markdownlint, sensitive-data check, gitleaks.
6. Review the PR yourself (and the Cloudflare preview link if the Cloudflare Pages integration
   builds previews for branches).
7. Merge into `main`. That is the publish step: the site deploys from `main`.
8. Share the LinkedIn post that points to the new URL.

To fix a typo after publishing: edit, set `updated`, same flow.

## How it works (for maintenance)

| Part | File |
| --- | --- |
| Allowed tags, series, projects, cheat sheets | `scripts/content/taxonomy.mjs` |
| Read and validate `content/`, work out routes and `lastmod` | `scripts/content/load.mjs` |
| Markdown, Shiki highlighting (as CSS classes, CSP-safe), anchors, evidence box | `scripts/content/markdown.mjs` |
| Page templates, JSON-LD (`BlogPosting`, `BreadcrumbList`, `CollectionPage`), RSS | `scripts/content/site.mjs` |
| Serves generated pages to Vite (build and dev) without writing files | `scripts/content/vite-plugin.mjs` |
| Styles for blog parts only (evidence box, series label, previous/next...) | `content.css` |
| Interactive posts only (chips, cards, finder, copy, checklist) | `blog-interactive.js`, `blog-interactive.css` |
| Sitemap with per-URL `lastmod`, `feed.xml` | `scripts/postbuild.mjs` |

The page shell (header, sidebar, footer, dialogs) is copied at build time from
`contact/index.html`, so a shell change on the hand-written pages reaches the blog automatically.

The five posts from November 2026 (`blog/<slug>/index.html`) are still hand-written HTML. Their
`content/posts/<slug>.md` files only carry metadata (`legacy_html: true`) so they appear in the
index, hubs, sitemap and feed. Their text and URLs did not change. They can be converted to
Markdown later, one at a time: move the article into the `.md` body, remove `legacy_html`, and
delete the HTML file in the same commit.

## Open decisions for Karim

> **One deploy path.** Today the site is deployed twice: `.github/workflows/deploy.yml` publishes
> to GitHub Pages, and Cloudflare Pages builds the same repository through its Git integration.
> Choose one and switch the other off, otherwise the two can serve different versions and the
> canonical URL (`VITE_SITE_URL` in `.env`, now the `pages.dev` address) only matches one of them.

> **Custom domain (pending).** When the domain is ready: change `VITE_SITE_URL` in `.env` (and
> `app.config.ts`), rebuild, add the domain in Cloudflare Pages, and add a 301 redirect from
> `karim-cloud-devops-portfolio.pages.dev` to the new domain so links and search rankings move
> with it. The canonical URLs, sitemap, feed and Open Graph tags all follow `VITE_SITE_URL`.

> **Real dates for the five existing posts.** They all say `2026-11-29`; git first saw them on
> 2026-12-07. Add the real `date_published` and `date_happened` in `content/posts/*.md` (and in
> the JSON-LD of each HTML page if they change).
