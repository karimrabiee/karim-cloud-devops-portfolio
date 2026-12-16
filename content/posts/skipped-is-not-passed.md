---
title: "Skipped is not passed: a Terraform plan job with no AWS account behind it"
description: "A plan job failed on every PR because no AWS account existed yet. How I made it skip, and why skipped must never read as passed."
date_happened: 2026-12-12
date_published: 2026-12-24
updated: 2026-12-24
series: "Broke & Fixed"
series_no: 2
project: incivra
tags: [github-actions, terraform, ci-cd]
og_image: /images/blog/skipped-is-not-passed.png
refs:
  - label: "PR #8: skip the dev plan until AWS is configured"
    url: https://github.com/karimrabiee/incivra-cloud-incident-intelligence/pull/8
draft: true
---

**TL;DR:** The `plan-dev` job in my infrastructure workflow failed on every infrastructure pull request with `Input required and not supplied: aws-region`. The job signs in to AWS to run `terraform plan`, and no AWS account was set up yet. I made the job run only when its AWS role variable exists. Now it shows as skipped, which is the truth: nothing was tested.

## Context

INCIVRA's `infra.yml` workflow has two jobs on pull requests that touch infrastructure:

- `static`: `terraform fmt`, lock-file checks, `terraform validate` for three stacks, and Checkov. No AWS needed.
- `plan-dev`: signs in to AWS with OIDC and runs `terraform plan` for the dev environment, so a reviewer can see what would change.

The AWS account and the repository variables for this project didn't exist yet.

## Symptoms

`plan-dev` failed on every pull request that touched `infra/`:

```text
Input required and not supplied: aws-region
```

## Root cause

The AWS sign-in step reads the region and the role from repository variables. With no variables set, the input was empty, and the step stopped before Terraform even started. Nothing was wrong with the Terraform code.

## Why "just leave it red" is wrong

A check that is always red teaches everyone (including me) to ignore red. The day a real failure shows up in that job, nobody would look.

## Fix

The job already had one condition: don't run for pull requests from forks. PR #8 added a second one: run only when the plan role variable is set.

```yaml
plan-dev:
  if: github.event.pull_request.head.repo.full_name == github.repository && vars.AWS_PLAN_ROLE_ARN_DEV != ''
```

The two conditions do different work:

- `vars.AWS_PLAN_ROLE_ARN_DEV != ''` turns the job on by itself once AWS is configured. No workflow change needed later.
- The `head.repo.full_name` check (already there before PR #8) keeps the job off for pull requests from forks. They don't get the OIDC token the job needs, and code from a fork should never get a path to the AWS role.

## Verification

```bash
gh pr checks
```

`plan-dev` shows as **skipped** and `static` as **passed**.

## The important part: skipped is not passed

Skipped means "this was not tested". GitHub doesn't make that clear: a skipped job counts as successful for a required status check, and the pull request page still says all checks passed. So the honesty has to be in the docs. Until AWS is ready, no Terraform plan for INCIVRA has ever run. The status docs say exactly that, and I won't write "the pipeline works" anywhere until a real plan has run against a real account.

## What I'd do differently

I'd add the skip condition when writing the job, not after it fails. Any job that depends on an external account should have an explicit "not configured yet" path from day one.

::: evidence

- **Tested:** on PR #8, `plan-dev` was skipped and `static` passed.
- **Not tested:** `terraform plan` against AWS. No AWS account is connected yet.

:::

## References

- PR #8 and commit `5cc16d6` in [incivra-cloud-incident-intelligence](https://github.com/karimrabiee/incivra-cloud-incident-intelligence)
- `docs/TROUBLESHOOTING.md`, entry 5
- [Workflow syntax: `jobs.<job_id>.if`](https://docs.github.com/en/actions/writing-workflows/workflow-syntax-for-github-actions), GitHub Docs
