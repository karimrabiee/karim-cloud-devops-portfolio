---
title: "Git and GitHub on a real project: my tricks and the errors behind them"
description: "The Git, GitHub CLI and GitHub Actions habits I use on INCIVRA, and 7 real errors I hit: the exact message, the cause, the fix and how I avoid it now."
date_happened: 2026-12-12
date_published: 2026-12-17
updated: 2026-12-17
project: incivra
tags: [git, github-actions, ci-cd]
og_image: /images/blog/git-github-tricks.png
interactive: true
refs:
  - label: "PR #4: provider lock files (expected failures listed, then Update branch)"
    url: https://github.com/karimrabiee/incivra-cloud-incident-intelligence/pull/4
  - label: "PR #8: skip the dev plan until AWS is configured (Refs #7)"
    url: https://github.com/karimrabiee/incivra-cloud-incident-intelligence/pull/8
  - label: "PR #11: the pull request that failed with \"Head ref must be a branch\""
    url: https://github.com/karimrabiee/incivra-cloud-incident-intelligence/pull/11
  - label: "PR #12: the troubleshooting entry for that error"
    url: https://github.com/karimrabiee/incivra-cloud-incident-intelligence/pull/12
  - label: "PR #1: release/0.5.1 into main (tagged v0.5.1)"
    url: https://github.com/karimrabiee/incivra-cloud-incident-intelligence/pull/1
  - label: "PR #14: a Dependabot major bump, rebased before merging"
    url: https://github.com/karimrabiee/incivra-cloud-incident-intelligence/pull/14
  - label: "PR #19: POSTGRES_PASSWORD in .env.example (Closes #18)"
    url: https://github.com/karimrabiee/incivra-cloud-incident-intelligence/pull/19
draft: false
---

<!-- markdownlint-disable MD051 -- the #problem-... targets are ids of the ::: problem cards, which markdownlint cannot see -->

This post collects the Git and GitHub habits I use on INCIVRA, my uptime and incident monitoring project, and the errors that taught me most of them. Two problems come from Nimbus Store, my earlier AWS project. Everything here happened between October and December 2026, and each item names the pull request, commit or log entry where it happened.

It is for you if you know `git add`, `commit` and `push`, and you want the next step: a clean branch and pull request flow, files that never reach GitHub, and CI checks you can trust. You can read it top to bottom, or jump straight to [the problem cards](#problems-i-hit).

::: filters

- setup: Setup and sign-in
- git: Everyday Git
- files: Files, secrets and line endings
- prs: Branches, PRs and releases
- actions: GitHub Actions

:::

## Quick reference

| Task | Command | Why |
| --- | --- | --- |
| Check GitHub CLI login | `gh auth status` | Shows which account `gh` uses |
| Short status with upstream | `git status -sb` | No `...origin/<branch>` usually means not pushed yet |
| First push of a branch | `git push -u origin <branch>` | Do this before `gh pr create` |
| Is this file ignored? | `git check-ignore -v .env` | Prints the `.gitignore` line that matches |
| Stop tracking a file | `git rm --cached .env` | Keeps the file on disk, removes it from Git |
| See line endings | `git ls-files --eol` | `i/crlf` in the index means a problem in shell scripts |
| Apply new `.gitattributes` | `git add --renormalize .` | Re-saves tracked files with the new rules |
| Release tag | `git tag -a v0.5.1 -m "..."` | Annotated: has a message, date and author |
| See checks on a PR | `gh pr checks` | Shows passed, failed and skipped jobs |
| Rebase a Dependabot PR | comment `@dependabot rebase` | Dependabot rebuilds its branch on the latest base |

::: topics setup

## 1. Set up and sign in (WSL)

I work in WSL (Linux on Windows). The GitHub CLI signs in with a one-time code in the browser, but WSL has no program that can open the Windows browser.

```bash
gh auth login
gh auth status
```

When `gh auth login` says it failed to open a browser, the login has not failed. It is still waiting. Open `https://github.com/login/device` in Windows, type the code, and go back to the terminal. `gh auth status` then shows the signed-in account. The full story is in [the first problem card](#problem-wsl-login).

Two terminal keys I learned that day: `Ctrl+C` stops the running program, so it cancels the login. To copy text from the terminal, use `Ctrl+Shift+C`.

:::

::: topics git

## 2. Everyday flow

### Read `git status -sb` before you push or open a PR

```bash
git status -sb
```

```text
## docs/test                          no upstream: usually not pushed yet
## docs/test...origin/docs/test       pushed, and tracking origin
## docs/test...origin/docs/test [ahead 1]   one local commit not pushed yet
```

If the first line has no `...origin/` part, the branch has no upstream, and usually that means I have not pushed it. That one line would have saved me [the "Head ref" error](#problem-head-ref).

### Push with `-u` before `gh pr create`

```bash
git push -u origin docs/licence-and-security-policy
gh pr create
```

A pull request is created on GitHub, so GitHub needs the branch first. `-u` also sets the upstream, so later a plain `git push` is enough.

### Small commits with a type, and an issue number in the body

My commit subjects start with a type: `fix:`, `docs:`, `ci:`, `infra:`, `build:`, `chore:`. The body points to the issue:

```text
ci: skip the dev plan until AWS is configured

Refs #7
```

One issue, one branch, one small pull request. Section 5 explains why I write `Refs` here and `Closes` somewhere else.

### Say which checks you expect to fail

In PR #4 I knew two checks would be red for reasons outside that PR, so the description said so:

```text
## Expected failures
- image: the fix is in a separate commit that is not pushed yet.
- plan-dev: needs an AWS role that does not exist yet.
```

A reviewer (or me, a week later) does not have to guess whether red is new.

:::

::: topics files

## 3. Keep secrets and junk out of Git

### The ignore rules I use for a Terraform and Python project

```text
# secrets
.env
.env.*
!.env.example

# terraform (commit .terraform.lock.hcl, never state or plans)
.terraform/
*.tfstate
*.tfstate.*
*.tfplan
tfplan
plan.json
plan.txt
backend.hcl
```

`!.env.example` brings the example file back after `.env.*` ignored it. `backend.hcl` is ignored because it holds the name of the state bucket. The provider lock file, `.terraform.lock.hcl`, is not ignored: it pins the provider version and checksums, so CI uses the same provider as my machine.

### Prove a file is ignored

```bash
git check-ignore -v .env
```

```text
.gitignore:2:.env    .env
```

It prints the file, the line number and the rule. No output (exit code 1) means the file is not ignored.

Two things I found when I tested this on a scratch repo:

- `-v` also prints a matching `!` rule. `git check-ignore -v .env.example` shows `.gitignore:4:!.env.example`, which means "not ignored". Without `-v` there is no output.
- A file that Git already tracks is never reported as ignored. `.gitignore` does not apply to it. Stop tracking it with `git rm --cached .env` (the file stays on disk), commit, and if it ever held a real secret, change that secret.

### The example file must list every setting

`.env` is ignored, so the only file a new clone gets is `.env.example`. If a required variable is missing there, the first run fails. That happened to me with `POSTGRES_PASSWORD`, see [the Compose card](#problem-compose-password).

:::

::: topics files setup

## 4. Line endings and file encodings

### `.gitattributes` decides line endings, not each laptop

```text
* text=auto eol=lf
*.ps1 text eol=crlf
*.png binary
*.jpg binary
```

Every text file is stored and checked out with LF, except PowerShell scripts, which get CRLF. On Windows this keeps CRLF out of shell scripts. A script with CRLF breaks in a way that is hard to read. I created one on purpose to see the error:

```text
/usr/bin/env: 'bash\r': No such file or directory
```

The `\r` is the CR of the Windows line ending, glued to the interpreter name.

### Check and fix files that are already committed

```bash
git ls-files --eol
git add --renormalize .
git status
```

`git ls-files --eol` shows `i/crlf` (in the index) and `w/crlf` (in your folder). After adding `.gitattributes`, `git add --renormalize .` re-saves tracked files with the new rules. In my test the index changed to `i/lf` at once, but the file on disk kept CRLF until Git checked it out again.

### Logs in UTF-16 are "binary" to Git

On Nimbus Store I saved test output with PowerShell's `Tee-Object`. In Windows PowerShell 5.1 it writes UTF-16. Git treats those files as binary, and on GitHub the logs could not be read. Details in [the UTF-16 card](#problem-utf16-logs).

:::

::: topics prs

## 5. Branches, pull requests and releases

### A release branch, and small PRs into it

For release 0.5.1 of INCIVRA I used one branch, `release/0.5.1`. Most fixes had their own issue, and each had a short branch named `type/short-name`: `fix/image-vulnerabilities`, `infra/provider-lock-files`, `ci/skip-plan-without-aws`, `docs/licence-and-security-policy`. Each went into `release/0.5.1` as its own PR. When the release was ready, PR #1 merged `release/0.5.1` into `main`.

### `Refs #N` or `Closes #N`: it depends on the target branch

GitHub only acts on closing words (`Closes`, `Fixes`, `Resolves`) when the PR targets the default branch, `main`. PRs into `release/0.5.1` would not close anything. So those commits say `Refs #7`, and I closed each issue by hand right after the merge. PR #19 went straight into `main`, so its commit says `Closes #18` and GitHub closed the issue on merge.

### "Update branch" when the fix you need is in another PR

PR #4 was red on the `image` check because the fix was in PR #6. After PR #6 was merged into `release/0.5.1`, I pressed **Update branch** on PR #4. GitHub merged `release/0.5.1` into my branch (commit `821f003`), and the `image` check passed.

### An annotated tag for the release

```bash
git switch main
git pull
git tag -a v0.5.1 -m "Release 0.5.1: application, container, CI and Terraform"
git push origin v0.5.1
git cat-file -t v0.5.1
```

`git cat-file -t` prints `tag` for an annotated tag and `commit` for a lightweight one. An annotated tag stores who tagged it, when, and a message, and `git describe` uses it by default.

:::

::: topics actions

## 6. GitHub Actions tricks

### Reuse the CI workflow inside the deploy workflow

```yaml
# ci.yml
on:
  pull_request:
  workflow_call:   # the deploy workflow runs the same checks before it deploys

# deploy.yml
jobs:
  ci:
    uses: ./.github/workflows/ci.yml
```

One list of checks, used in two places: a deploy runs the same checks as a pull request. (Only a rollback to an image that was already tested skips them.)

### Write results where people read them

```bash
echo "sha256=$(sha256sum tfplan | cut -d' ' -f1)" >> "$GITHUB_OUTPUT"
echo "STACK=$stack" >> "$GITHUB_ENV"
cat report.md >> "$GITHUB_STEP_SUMMARY"
```

`$GITHUB_OUTPUT` saves a step output (other jobs read it through the job's `outputs`), `$GITHUB_ENV` sets a variable for the next steps, and `$GITHUB_STEP_SUMMARY` adds Markdown to the run's summary page. My deploy workflow writes the plan check report to the summary, so the reviewer reads it before approving. It has not run against AWS yet.

### Skip a job until it can run, and remember that skipped is not passed

```yaml
plan-dev:
  if: github.event.pull_request.head.repo.full_name == github.repository && vars.AWS_PLAN_ROLE_ARN_DEV != ''
```

The dev plan needs AWS, and INCIVRA has no AWS account yet. Now the job is skipped until the variable exists, and it starts again by itself after that. `gh pr checks` shows it as skipped, and I read that as "not tested", never as green. The [plan-dev card](#problem-plan-dev) has the error that started this.

### Never paste `${{ inputs }}` into a `run:` script

```yaml
env:
  ROLLBACK_TAG: ${{ inputs.image_tag }}
run: |
  [[ "$ROLLBACK_TAG" =~ ^[0-9a-f]{40}$ ]] \
    || { echo "::error::image_tag must be a full 40-character lower-case commit SHA"; exit 1; }
```

Text that someone can type (a workflow input) or set (a repository variable) only reaches my scripts through `env:`. With `${{ }}` inside `run:`, the value becomes part of the script before it runs, and that is how script injection happens. As a variable, it is only data. Then I check its format before I use it.

### Dependabot: wait a week, then take major updates one at a time

```yaml
- package-ecosystem: github-actions
  directories: ["/", "/.github/actions/*"]
  schedule: {interval: weekly}
  cooldown: {default-days: 7}
```

The cooldown makes Dependabot wait 7 days after a new release before it opens an update PR, so I don't take a release in its first hour. (The cooldown does not apply to security updates.) On 13 December it opened five major updates for my actions. On 16 December, after CI passed on each, I merged `setup-terraform` 3 to 4 first (PR #13), then `setup-python` 5 to 7 (PR #14). The other three were still open on 17 December. Before merging PR #14 I commented `@dependabot rebase`, so its branch included PR #13 and CI tested the two changes together.

:::

## Problems I hit

Each card is one real error: the symptom, the cause, the fix and what I do now. Pick what you see, or open any card.

::: finder

- [`gh auth login`: "Failed opening a web browser" in WSL](#problem-wsl-login)
- [`gh pr create`: "Head ref must be a branch"](#problem-head-ref)
- [A check fails because the fix is in another PR](#problem-update-branch)
- [`Input required and not supplied: aws-region`](#problem-plan-dev)
- [Compose: `POSTGRES_PASSWORD` is not set after copying `.env.example`](#problem-compose-password)
- [CI: `ModuleNotFoundError` after a merge](#problem-duplicate-merge)
- [Log files show as binary on GitHub](#problem-utf16-logs)

:::

::: problem wsl-login setup | `gh auth login` cannot open a browser in WSL (INCIVRA, 12 Dec 2026)

**Symptom:** the command printed this and kept waiting.

```text
! Failed opening a web browser at https://github.com/login/device
  exec: "xdg-open,x-www-browser,www-browser,wslview": executable file not found in $PATH
```

**Cause:** `gh` runs in Linux inside WSL, and no program there can open the Windows browser. The login is still waiting.

**Fix:** leave the terminal open, open the URL in the Windows browser, type the one-time code, and return to the terminal.

**Now:** `gh auth status` to confirm the account. I don't press `Ctrl+C` at that screen, and I never share the code.

:::

::: problem head-ref prs git | `gh pr create`: "Head ref must be a branch" (INCIVRA, 13 Dec 2026)

**Symptom:** `gh pr create` failed, and running it again gave the same error.

```text
pull request create failed: GraphQL: Head sha can't be blank, Base sha can't be blank,
No commits between release/0.5.1 and docs/licence-and-security-policy, Head ref must be a branch
```

**Cause:** the branch had commits on my machine but was never pushed. GitHub had no branch to open a PR from.

**Fix:** `git push -u origin docs/licence-and-security-policy`, then `gh pr create`. That became PR #11.

**Now:** `git status -sb` first. If there is no `...origin/<branch>`, I push. And I read an error before I run the same command again: the same input gives the same error.

:::

::: problem update-branch prs | A check fails because the fix is in another PR (INCIVRA, 12 Dec 2026)

**Symptom:** on PR #4 the `image` check was red. Trivy found HIGH vulnerabilities in the container image, which PR #4 did not touch.

**Cause:** the fix was in PR #6, a separate branch. PR #4's branch did not contain it.

**Fix:** I merged PR #6 into `release/0.5.1` first, then pressed **Update branch** on PR #4. GitHub merged the release branch into my branch (commit `821f003`) and the `image` check passed.

**Now:** when a fix lands in the base branch, I update the waiting PRs before I judge their checks.

:::

::: problem plan-dev actions | `plan-dev` fails on every PR: "Input required and not supplied: aws-region" (INCIVRA, 12 Dec 2026)

**Symptom:** the job failed at the AWS sign-in step.

```text
Input required and not supplied: aws-region
```

**Cause:** the job signs in to AWS to run `terraform plan`, but there is no AWS account and no repository variables yet.

**Fix (PR #8):** the job runs only when `vars.AWS_PLAN_ROLE_ARN_DEV` is set. `gh pr checks` now shows `plan-dev` as skipped and `static` as passed.

**Now:** a check that is always red teaches you to ignore red, so I don't leave one like that. And skipped means "not tested": no plan has run yet.

:::

::: problem compose-password files | Compose stops: `POSTGRES_PASSWORD` is not set (INCIVRA, 12 Dec 2026)

**Symptom:** after copying `.env.example` to `.env`, as the setup says, Docker Compose refused to start because `POSTGRES_PASSWORD` was not set.

**Cause:** `docker-compose.yml` requires it, but `.env.example` did not list it. `.env` is ignored by Git, so the example is all a new clone gets.

**Fix:** I created `.env` with a random password, then added the variable to `.env.example` (issue #18, PR #19).

**Now:** `docker compose config -q && echo OK` before the first start, and `git check-ignore .env` prints `.env`, so the real file stays out of Git.

:::

::: problem duplicate-merge git prs | CI fails with `ModuleNotFoundError` after a merge (Nimbus Store)

**Symptom:** CI failed with a `ModuleNotFoundError` for `render_user_data`.

**Cause:** a second, duplicate implementation of the tests and scripts had been merged next to the first one.

**Fix:** removed the duplicate (Nimbus PR #1).

**Lesson:** read the "Files changed" list of a PR before merging, and look for a second copy of something that already exists.

:::

::: problem utf16-logs files setup | Log files show as "binary" on GitHub (Nimbus Store, October 2026)

**Symptom:** test logs I committed from Windows could not be read on GitHub. Git treated them as binary files.

**Cause:** Windows PowerShell 5.1 `Tee-Object` writes UTF-16. UTF-16 text is full of zero bytes, so Git sees it as binary.

**Fix:** convert the logs to UTF-8 before committing. In Windows PowerShell (`$EV` is my evidence folder):

```powershell
Get-ChildItem "$EV\logs\*.txt" | ForEach-Object { (Get-Content $_) | Set-Content -Encoding utf8 $_ }
```

In WSL, `file log.txt` shows the encoding, and `iconv -f UTF-16 -t UTF-8 log.txt > log-utf8.txt` converts one file.

**Now:** `git diff --cached --stat` before the commit. `Bin` next to a `.txt` file is my warning sign.

:::

<p class="ix-empty" data-ix-empty hidden>No problem cards for this topic. Choose "All" to see every card.</p>

## My checklist before I open a pull request

You can tick these. They are saved in your browser only.

::: checklist before-pr

- `git status -sb` shows the right branch and nothing I didn't mean to change.
- One issue, one small change. The commit body says `Refs #N`, or `Closes #N` if the PR goes to `main`.
- No `.env`, state, plan or log in UTF-16: `git diff --cached --stat` looks right.
- `git check-ignore -v` confirms any new secret file is ignored.
- The branch is pushed with `git push -u origin <branch>`.
- The PR description says what changed, how I checked it, and which checks I expect to fail.
- After CI: every red check has a reason, and every skipped check is read as "not tested".

:::

## What I'd do differently

- Write `.gitattributes` and `.gitignore` before the first commit, then check with `git ls-files --eol` and `git check-ignore -v`. Fixing them later means a renormalize commit, or a secret to rotate.
- Read the full error once before running anything again. Both GitHub CLI errors in this post told me the answer.
- Decide the Dependabot major updates on a schedule, one PR at a time, instead of letting them wait. Three are still open.

::: evidence

- **Where it happened:** every INCIVRA item above is in the repository history: PRs #1, #4, #6, #8, #11, #12, #13, #14 and #19, commit `821f003`, tag `v0.5.1`, and `docs/TROUBLESHOOTING.md` entries 1, 3, 5 and 6. The two Nimbus Store problems are in its `docs/FINDINGS-AND-FIXES.md`.
- **Tested again for this post:** `git status -sb`, `git push -u`, `git check-ignore -v` (with `!` rules and tracked files), `git rm --cached`, the CRLF error, `git ls-files --eol`, `git add --renormalize`, UTF-16 shown as binary, and annotated tags, in a scratch repository with Git 2.43.
- **Not tested:** the PowerShell conversion was not run again for this post. INCIVRA's deploy workflow has never run against AWS: there is no AWS account yet.

:::

## References

- INCIVRA repository: [incivra-cloud-incident-intelligence](https://github.com/karimrabiee/incivra-cloud-incident-intelligence) (`docs/TROUBLESHOOTING.md`, `.gitignore`, `.gitattributes`, `.github/`)
- GitHub Docs: [Linking a pull request to an issue](https://docs.github.com/en/issues/tracking-your-work-with-issues/using-issues/linking-a-pull-request-to-an-issue) (closing words only work on the default branch)
- GitHub Docs: [Reuse workflows](https://docs.github.com/en/actions/how-tos/reuse-automations/reuse-workflows)
- GitHub Docs: [Workflow commands](https://docs.github.com/en/actions/reference/workflows-and-actions/workflow-commands) (`GITHUB_OUTPUT`, `GITHUB_ENV`, `GITHUB_STEP_SUMMARY`)
- GitHub Docs: [Secure use reference](https://docs.github.com/en/actions/reference/security/secure-use) (script injection, intermediate environment variables)
- GitHub Docs: [Dependabot options reference](https://docs.github.com/en/code-security/dependabot/working-with-dependabot/dependabot-options-reference) (`cooldown`)
- GitHub Docs: [Dependabot pull request comment commands](https://docs.github.com/en/code-security/reference/supply-chain-security/dependabot-pull-request-comment-commands)
- Git: [gitattributes](https://git-scm.com/docs/gitattributes) and [git check-ignore](https://git-scm.com/docs/git-check-ignore)
- Microsoft Learn: [Tee-Object (PowerShell 5.1)](https://learn.microsoft.com/en-us/powershell/module/microsoft.powershell.utility/tee-object?view=powershell-5.1)
