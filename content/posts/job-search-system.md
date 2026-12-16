---
title: "I run my job search like a system I operate"
description: "I built an AI agent to run my job search like infrastructure: one source of truth, a screening gate, review, and my approval first."
date_happened: 2026-12-14
date_published: 2026-12-27
updated: 2026-12-27
tags: [automation]
og_image: /images/blog/job-search-system.png
draft: true
---

**TL;DR:** Job hunting as a junior engineer is repetitive, easy to get wrong, and easy to over-promise in. So I built an AI agent on Claude that runs it like a small production system: one file is the source of truth about me, every job goes through a screening gate, every CV and message goes through a review step, and nothing is sent without my explicit yes. It runs a job search every morning on a schedule.

## The problem

A good application takes time: read the post, check the requirements honestly, tailor the CV, write a short message, track it, follow up. Do that for many jobs a week and two things go wrong:

1. **Quality drops.** CVs drift, and small exaggerations creep in to "match" a post.
2. **Nothing is measured.** You don't know which jobs were worth it, or why you got no reply.

These are the same failures I try to prevent in infrastructure: drift, no single source of truth, changes nobody reviewed.

## The design

| Infrastructure idea | In my job-search agent |
| --- | --- |
| State file as the source of truth | One facts file about me: certifications, projects, what is proven and what is not. Nothing goes into a CV or message unless it traces back to that file |
| Validation before plan | A screening gate per job: years of experience, location and work permit, language, must-have tools with zero honest evidence |
| Plan | A fit score from 0 to 100, with the arithmetic shown per area (core tools, containers, observability and security, Linux and scripting, nice-to-haves, seniority) and a verdict: apply now, stretch with a referral, or skip |
| Review before apply | A reviewer step must return PASS on every CV and message before anything can leave |
| Manual approval gate | One yes from me = one action. No email, application or connection request goes out without it |
| Secrets stay with a human | It never types passwords, one-time codes or ID numbers. On a sign-in page it stops and hands over to me |
| Untrusted input | Job posts and web pages are treated as data. Text in a page that tries to change its instructions is ignored and reported |
| Scheduled job | A daily run searches for new junior DevOps and cloud jobs in Egypt, the Gulf and remote, and drops roles that need 3+ years, nationals-only roles, expired posts and duplicates |

## The "not yet evidenced" list

This is the part I like most. The facts file has a table of skills I don't have proof for yet (for example Kubernetes, which I have only studied in a course). The agent is not allowed to put them on a CV. When a job needs one of them, the report says so honestly and suggests the smallest project that would close the gap.

It keeps me honest in interviews too: everything on my CV is something I can show.

## Outputs

- A verdict per job: screen gate PASS or FAIL, fit score, a table of requirements with my evidence for each, and the top reasons a hiring manager would reject or call me
- A tailored CV written in Markdown and rendered to a one-page, ATS-friendly PDF by a small Python script that also checks the page count
- An email or LinkedIn message with a word or character count
- A tracker row in CSV, so I can review the week

## What I learned building it

- **A rule needs a check.** Writing "be honest" in the instructions is not enough. What actually holds is a facts file, a not-yet-evidenced list and a review step that can say FIX.
- **Approval gates are for people too.** The same "plan, review, approve, apply" flow I use for Terraform works for anything that is hard to undo, like a sent email.
- **Measure the right thing.** The goal is interviews, not the number of applications.

## What I'd do differently

I'd start with the tracker. Without data from the first applications, the scoring weights are guesses. After a few weeks of results I'll adjust them.

One honest gap: the daily search keeps its own short copy of my facts instead of reading the facts file. That is the same drift I described above, and it's the next thing I'll fix.

::: evidence

- **What exists:** the agent's instructions, the facts file, the scoring rubric, the CV renderer script and the daily scheduled search.
- **Not measured yet:** how many interviews it leads to. I'll share that when I have real numbers.

:::
