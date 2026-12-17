---
title: "GitHub Actions cheat sheet"
description: "GitHub Actions and Dependabot patterns Karim Rabie has used in his own workflows, each with one line on when to use it and a link to where it came from."
updated: 2026-12-17
draft: false
---

<!-- Add only patterns you have used yourself. One line each: the pattern, then when to use it, then a link to the post. -->

Only patterns from my own workflows. Each line links to the post section where it is explained.

## Triggers and reuse

- `on: workflow_call` in `ci.yml`, then `uses: ./.github/workflows/ci.yml` as a job in `deploy.yml`: one list of checks for pull requests and deploys. ([Reuse the CI workflow](../../blog/git-github-tricks/#reuse-the-ci-workflow-inside-the-deploy-workflow))

## Conditions and skipped jobs

- `if: ... && vars.AWS_PLAN_ROLE_ARN_DEV != ''`: skip a job until its repository variable exists; it runs again by itself once the variable is set. ([Skipped is not passed](../../blog/git-github-tricks/#skip-a-job-until-it-can-run-and-remember-that-skipped-is-not-passed))
- `gh pr checks`: a skipped job is not a passed job. Read it as "not tested". ([Skipped is not passed](../../blog/git-github-tricks/#skip-a-job-until-it-can-run-and-remember-that-skipped-is-not-passed))

## Security

- Pass `${{ inputs.* }}` and `${{ vars.* }}` to scripts through `env:`, never inside `run:`, then check the format (`[[ "$TAG" =~ ^[0-9a-f]{40}$ ]]`). ([Never paste inputs into run](../../blog/git-github-tricks/#never-paste-inputs-into-a-run-script))

## Outputs and summaries

- `echo "name=value" >> "$GITHUB_OUTPUT"`: a step output; other jobs read it through the job's `outputs`. ([Write results](../../blog/git-github-tricks/#write-results-where-people-read-them))
- `echo "NAME=value" >> "$GITHUB_ENV"`: a variable for the next steps of the same job. ([Write results](../../blog/git-github-tricks/#write-results-where-people-read-them))
- `cat report.md >> "$GITHUB_STEP_SUMMARY"`: Markdown on the run's summary page, where reviewers look. ([Write results](../../blog/git-github-tricks/#write-results-where-people-read-them))

## Dependabot

- `cooldown: {default-days: 7}`: wait 7 days after a release before opening a version update PR. The cooldown does not apply to security updates. ([Dependabot](../../blog/git-github-tricks/#dependabot-wait-a-week-then-take-major-updates-one-at-a-time))
- Major updates one PR at a time, each after its own green CI. ([Dependabot](../../blog/git-github-tricks/#dependabot-wait-a-week-then-take-major-updates-one-at-a-time))
- Comment `@dependabot rebase` on an older Dependabot PR so CI tests it on top of the latest base branch. ([Dependabot](../../blog/git-github-tricks/#dependabot-wait-a-week-then-take-major-updates-one-at-a-time))
