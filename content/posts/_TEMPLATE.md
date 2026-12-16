---
title: "Short, specific title: what broke or what you decided"
description: "One or two plain sentences (50-170 characters) that say what the reader learns. Used in search results and link previews."
date_happened: 2026-01-31   # when the work really happened (shown as "Worked on: January 2026")
date_published: 2026-12-31  # the day this post goes live
updated: 2026-12-31         # change it when you edit the post later
series: "INCIVRA Log"       # or "Broke & Fixed", "Trick · Git", "Why I Chose", "Field Notes", "Learning Log"; delete if none
series_no: 1
project: incivra            # incivra or nimbus; delete if none
tags: [terraform, ci-cd]    # 1 to 3, from scripts/content/taxonomy.mjs
og_image: /images/blog/site-og.png  # optional, 1200x630 PNG in public/
refs:                       # optional: commits and PRs that prove the work
  - label: "PR #12: add Terraform lock files"
    url: https://github.com/karimrabiee/REPO/pull/12
draft: true                 # set to false in the PR that publishes it
---

Files whose name starts with `_` are ignored by the build. Copy this file to
`content/posts/<slug>.md`, where `<slug>` becomes the URL: `/blog/<slug>/`.

## What I was trying to do

## What happened

```bash
# the exact command and the exact error, copied from the terminal
```

## What I tried

## The fix, and why it works

::: evidence

- **Tested:** what you ran and what you saw.
- **Not tested:** what you did not run, or only read about.

:::

## What I would do differently
