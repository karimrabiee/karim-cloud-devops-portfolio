---
title: "Pinning GitHub Actions to commit SHAs to protect my AWS deploy pipeline"
description: "A tag like @v4 can be moved to new code. I pinned 19 actions, found a gap in my own linter config, and made CI enforce it."
date_happened: 2026-12-22
date_published: 2026-12-22
updated: 2026-12-22
series: "Broke & Fixed"
series_no: 3
project: incivra
tags: [github-actions, ci-cd, iam-security]
og_image: /images/blog/pin-actions-by-sha.png
refs:
  - label: "PR #37: pin GitHub Actions to full commit SHAs"
    url: https://github.com/karimrabiee/incivra-cloud-incident-intelligence/pull/37
  - label: "Issue #36: pin third-party GitHub Actions to full commit SHAs"
    url: https://github.com/karimrabiee/incivra-cloud-incident-intelligence/issues/36
draft: false
---

**TL;DR:** The deploy pipeline of INCIVRA, my uptime and incident monitor, signs in to AWS through OIDC. Its four workflow files referenced every action by a tag like `@v4`, and my own zizmor config allowed that. I pinned all 19 references to full commit SHAs, removed the exceptions from the config, broke one line on purpose to watch the check fail, and made the check required on `main`.

## Context

INCIVRA runs on AWS: ECS Fargate, RDS PostgreSQL and an ALB, all in Terraform. Deployments go through GitHub Actions: tests, then `terraform plan`, then a manual approval, then `apply`. The workflows have no AWS keys. A job gets short-lived credentials through GitHub OIDC and `aws-actions/configure-aws-credentials`.

Four workflow files, six external actions from three publishers, 19 `uses:` lines. All of them looked like this:

```yaml
- uses: actions/checkout@v4
```

## What I found

A tag like `v4` is a name that points to a commit. The owner of the repository can move it to another commit with one command, and so can anyone who takes over their account. My workflow file would not change, but the code it runs would.

It has happened. In March 2025, attackers moved the existing version tags of `tj-actions/changed-files` to a malicious commit (CVE-2025-30066). The new code printed CI secrets into the logs of the workflows that used it.

In my case the most sensitive line was `configure-aws-credentials`. It handles the OIDC token, and every action that runs after it in the same job can read the credentials it exports. Those credentials are short-lived and scoped to one role, but they are still real access to AWS.

The second finding was in my own config. INCIVRA already runs zizmor, a security linter for GitHub Actions workflows, and zizmor has an audit for exactly this. My `.github/zizmor.yml` said:

```yaml
policies:
  actions/*: ref-pin
  aws-actions/*: ref-pin
  hashicorp/*: ref-pin
  "*": hash-pin
```

`ref-pin` means "a tag is fine". So the three publishers I actually use were exempt. zizmor's current default (since v1.20) is a hash pin for every action, and my config switched it off for exactly those three.

## Finding the right SHAs

I did not want to copy SHAs from a blog post or from memory, so I asked GitHub directly:

```bash
git ls-remote --tags --sort=-v:refname https://github.com/actions/checkout 'v4*' | head -3
```

`ls-remote` lists where each tag points, without cloning. `--sort=-v:refname` sorts by version number, newest first. Without it, `v4.10` would sort before `v4.2`.

I kept the major version I already used. This change was about pinning, not upgrading. A major upgrade can change behaviour, and if both happened in one pull request I could not tell which one broke something.

One thing I had not expected. For `aws-actions/configure-aws-credentials`, the first line of the output was not a version:

```text
7474bc4690e29a8392af63c5b98e7449536d5c3a  refs/tags/v4^{}
7474bc4690e29a8392af63c5b98e7449536d5c3a  refs/tags/v4.3.1
```

<figure class="shot"><img src="../../images/blog/ls-remote-annotated-tag.webp" width="1200" height="328" alt="Terminal: git ls-remote for configure-aws-credentials. The first line is refs/tags/v4^{} and the second refs/tags/v4.3.1, both with SHA 7474bc4690e29a8392af63c5b98e7449536d5c3a." loading="lazy" decoding="async" /><figcaption>The annotated tag <code>v4</code> and <code>v4.3.1</code> point to the same commit.</figcaption></figure>

`v4` there is an annotated tag. A tag object has its own SHA, which is not the one to pin. The `^{}` line is the commit the tag points to, the same commit as `v4.3.1`. I pinned that commit and wrote the full version `v4.3.1` in the comment, not `v4`, because `v4` will point somewhere else next month.

Every line now has the same shape:

```yaml
- uses: actions/checkout@11d5960a326750d5838078e36cf38b85af677262 # v4.4.0
```

The comment is for people, and for Dependabot. When it updates a SHA, it updates the version comment with it. Updates now arrive as pull requests I review, and a 7-day cooldown in the Dependabot config delays brand-new releases.

## Making it stay fixed

Pinning 19 lines fixes today. The next pull request could add a tag again. So I removed the three exceptions:

```yaml
policies:
  "*": hash-pin
```

Then I tested it. With zizmor 1.33.1, the same version CI installs, the clean run reported no findings. A check that passes on clean code proves very little, because a check that does nothing passes too. So I changed line 28 of `ci.yml` back to `actions/checkout@v4` and ran zizmor again:

```text
error[unpinned-uses]: unpinned action reference
  --> ./.github/workflows/ci.yml:28:15
   |
28 |       - uses: actions/checkout@v4
   |               ^^^^^^^^^^^^^^^^^^^ action is not pinned to a hash (required by blanket policy)
```

Severity high, so CI would fail. I reverted the line.

<figure class="shot"><img src="../../images/blog/zizmor-fails-on-tag.webp" width="1200" height="521" alt="Terminal: zizmor 1.33.1 reports error[unpinned-uses], unpinned action reference, at .github/workflows/ci.yml line 28, actions/checkout@v4, action is not pinned to a hash (required by blanket policy). 1 high finding." loading="lazy" decoding="async" /><figcaption>The guard failing on purpose: one line put back to <code>@v4</code>.</figcaption></figure>

## The trap before "required"

A failing lint job is only a warning while the merge button still works. The fix is to make `lint` a required check on `main`. But the workflow had this trigger:

```yaml
on:
  pull_request:
    paths: [".github/**"]
```

GitHub's docs say that when a workflow is skipped by a path filter, its checks stay "Pending" and block the merge. A docs-only pull request would never run `lint`, and it would wait forever for a result that never comes.

So the order mattered. First I removed the `paths` filter. Then I added `lint` to the ruleset, next to `test` and `image`.

## Verification

- Pull request #37: all five checks passed (test, image, lint, static Terraform checks and a dev plan).
- The ruleset on `main` now requires `test`, `image` and `lint`, checked through the GitHub API.
- After the merge, I started the Deploy workflow on dev. The CI and `plan` jobs succeeded with the pinned `configure-aws-credentials`, so the OIDC sign-in still works. The plan was a first-run plan that only creates the image registry (3 to add). I rejected the apply. Nothing was created on AWS.

<figure class="shot"><img src="../../images/blog/pr-37-checks-passed.webp" width="1200" height="451" alt="Terminal: gh pr checks 37. All checks were successful: CI image, Workflow lint, Infrastructure plan-dev, Infrastructure static and CI test." loading="lazy" decoding="async" /><figcaption>Pull request #37: five checks, all green.</figcaption></figure>

## What is still open

- Two container images in CI are still referenced by tag: the Trivy scanner and `postgres:16`. Same risk, different syntax: they need a digest pin like `image@sha256:...`.
- `pip install` in CI pins versions, not hashes.
- SHA pinning covers the action's own code, not what it downloads at run time (for example the Terraform binary that `setup-terraform` installs).
- Four Dependabot pull requests with major upgrades are waiting. Each gets a dev plan before it is merged. `upload-artifact` and `download-artifact` need compatible major versions, so those two will be merged together.

## What I'd do differently

Read the tool's defaults before writing its config. I assumed my config only added rules. It had switched one off.

::: evidence

- **Tested:** 6 distinct SHAs (19 lines) checked with `git ls-remote` against the upstream repositories.
- **Tested:** zizmor fails on a reverted line (`unpinned-uses`, high).
- **Tested:** `lint` is required on `main` (ruleset read through the GitHub API).
- **Tested:** a dev plan through OIDC with the pinned action; the apply was rejected.
- **Not tested:** container image digests and pip hashes (still open, see above).
- **Not tested:** a real moved-tag attack, obviously.

:::

## References

- [GitHub Docs, Secure use reference, "Pin actions to a full-length commit SHA"](https://docs.github.com/en/actions/reference/security/secure-use)
- [GitHub Advisory GHSA-mrrh-fwg8-r2c3 (tj-actions/changed-files, CVE-2025-30066)](https://github.com/advisories/GHSA-mrrh-fwg8-r2c3)
- [GitHub Docs, Troubleshooting required status checks](https://docs.github.com/en/pull-requests/collaborating-with-pull-requests/collaborating-on-repositories-with-code-quality-features/troubleshooting-required-status-checks)
- [zizmor, `unpinned-uses` audit](https://docs.zizmor.sh/audits/#unpinned-uses)
- [GitHub Changelog, Dependabot updates version comments](https://github.blog/changelog/2022-10-31-dependabot-now-updates-comments-in-github-actions-workflows-referencing-action-versions/)
- [Git, `git ls-remote`](https://git-scm.com/docs/git-ls-remote)
- [INCIVRA pull request #37](https://github.com/karimrabiee/incivra-cloud-incident-intelligence/pull/37)
