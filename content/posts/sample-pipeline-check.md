---
title: "Sample draft: checks every part of the blog pipeline"
description: "A draft that never ships. It exercises frontmatter, code highlighting, heading anchors, the evidence box, tags, series and the project story."
date_happened: 2026-12-01
date_published: 2026-12-16
updated: 2026-12-16
series: "INCIVRA Log"
series_no: 1
project: incivra
tags: [terraform, ci-cd, linux-bash]
draft: true
---

This page is a **pipeline test**, not an article. It is marked `draft: true`,
so the production build leaves it out. Run `npm run dev` and open
`/blog/sample-pipeline-check/` to see it. Delete it before the first real
INCIVRA post, or keep it as a visual test.

## Code blocks

```bash
npm ci
npm run build
```

```hcl
terraform {
  required_version = ">= 1.6"
}
```

```yaml
on:
  pull_request:
permissions:
  contents: read
```

Inline code looks like `terraform plan`.

## Evidence box

::: evidence

- **Tested:** the commands above ran in this repository.
- **Not tested:** nothing here was deployed anywhere.

:::

::: note
A note uses the same style as the notes in the older hand-written posts.
:::

## A table

| Field          | Shown as                |
| -------------- | ----------------------- |
| date_happened  | Worked on: Month YYYY   |
| date_published | Published date          |
