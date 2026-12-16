---
title: "Git cheat sheet"
description: "Git and GitHub CLI commands Karim Rabie has used in his own projects, each with one line on when to use it and a link to where it came from."
updated: 2026-12-17
draft: false
---

<!-- Add only commands you have used yourself. One line each: the command, then when to use it, then a link to the post. -->

Only commands I have used on my own projects. Each line links to the post section where it happened.

## Branches and status

- `git status -sb`: one-line status. No `...origin/<branch>` usually means the branch is not pushed yet; `[ahead 1]` means one commit is not pushed. ([Everyday flow](../../blog/git-github-tricks/#read-git-status-sb-before-you-push-or-open-a-pr))
- `git push -u origin <branch>`: first push of a new branch; also sets the upstream. Run it before `gh pr create`. ([Push before the PR](../../blog/git-github-tricks/#push-with-u-before-gh-pr-create))

## Commits and history

- Commit subject `type: summary` (`fix:`, `docs:`, `ci:`, `infra:`, `build:`, `chore:`) and `Refs #N` in the body. ([Small commits](../../blog/git-github-tricks/#small-commits-with-a-type-and-an-issue-number-in-the-body))
- `Closes #N` closes the issue only when the change is merged into the default branch. Into any other branch, write `Refs #N`. ([Refs or Closes](../../blog/git-github-tricks/#refs-n-or-closes-n-it-depends-on-the-target-branch))
- `git tag -a v0.5.1 -m "Release 0.5.1: ..."` then `git push origin v0.5.1`: annotated release tag with author, date and message. ([Release tag](../../blog/git-github-tricks/#an-annotated-tag-for-the-release))
- `git cat-file -t v0.5.1`: prints `tag` for an annotated tag, `commit` for a lightweight one. ([Release tag](../../blog/git-github-tricks/#an-annotated-tag-for-the-release))

## Ignore files and secrets

- `git check-ignore -v .env`: prints the `.gitignore` file, line and rule that match. No output means not ignored. ([Prove a file is ignored](../../blog/git-github-tricks/#prove-a-file-is-ignored))
- `git rm --cached .env`: stop tracking a file but keep it on disk. `.gitignore` never applies to a tracked file. ([Prove a file is ignored](../../blog/git-github-tricks/#prove-a-file-is-ignored))
- Terraform: ignore `.terraform/`, `*.tfstate`, `*.tfstate.*`, `tfplan`, `backend.hcl`; commit `.terraform.lock.hcl`. ([Ignore rules](../../blog/git-github-tricks/#the-ignore-rules-i-use-for-a-terraform-and-python-project))
- `.env.*` then `!.env.example`: ignore every env file except the example. ([Ignore rules](../../blog/git-github-tricks/#the-ignore-rules-i-use-for-a-terraform-and-python-project))

## Line endings and encodings

- `.gitattributes` with `* text=auto eol=lf` and `*.ps1 text eol=crlf`: LF everywhere, CRLF only for PowerShell. ([Line endings](../../blog/git-github-tricks/#gitattributes-decides-line-endings-not-each-laptop))
- `git ls-files --eol`: shows the line endings in the index (`i/`) and in your folder (`w/`). ([Check committed files](../../blog/git-github-tricks/#check-and-fix-files-that-are-already-committed))
- `git add --renormalize .`: re-save tracked files after changing `.gitattributes`. ([Check committed files](../../blog/git-github-tricks/#check-and-fix-files-that-are-already-committed))
- `git diff --cached --stat`: `Bin` next to a `.txt` file usually means UTF-16. ([UTF-16 logs](../../blog/git-github-tricks/#logs-in-utf-16-are-binary-to-git))

## GitHub CLI and pull requests

- `gh auth login` in WSL: when it cannot open a browser, keep it waiting, open `https://github.com/login/device` in Windows and type the code. ([Set up and sign in](../../blog/git-github-tricks/#1-set-up-and-sign-in-wsl))
- `gh auth status`: which account `gh` is signed in with. ([Set up and sign in](../../blog/git-github-tricks/#1-set-up-and-sign-in-wsl))
- `gh pr checks`: passed, failed and skipped checks of the current PR. Skipped means not tested. ([Skipped is not passed](../../blog/git-github-tricks/#skip-a-job-until-it-can-run-and-remember-that-skipped-is-not-passed))
- **Update branch** button on a PR: merges the base branch into the PR branch, for example to pick up a fix from another PR. ([Update branch](../../blog/git-github-tricks/#update-branch-when-the-fix-you-need-is-in-another-pr))
