---
title: "The Terraform lock file script that looked frozen (and what h1: and zh: mean)"
description: "My Terraform lock file script looked frozen while it downloaded about 3 GB. What I ran instead, and what h1: and zh: checksums mean."
date_happened: 2026-12-12
date_published: 2026-12-22
updated: 2026-12-22
series: "Trick · Terraform"
series_no: 1
project: incivra
tags: [terraform, ci-cd, linux-bash]
og_image: /images/blog/terraform-lock-files.png
refs:
  - label: "PR #4: commit Terraform provider lock files"
    url: https://github.com/karimrabiee/incivra-cloud-incident-intelligence/pull/4
draft: true
---

**TL;DR:** My script to create Terraform provider lock files sat on one line for a long time, so I thought it was frozen. It was downloading the AWS provider for 5 platforms in 3 stacks, about 3 GB, with no progress bar. For CI, plain `terraform init` was enough: it creates the lock file and downloads the provider for the current platform only. Then I learned what the `h1:` and `zh:` lines in the lock file actually check.

## Context

INCIVRA has three Terraform stacks: `infra/bootstrap`, `infra/environments/dev` and `infra/environments/prod`. CI runs `terraform init -lockfile=readonly`, which fails if a stack has no committed lock file or if the provider doesn't match it. So the three `.terraform.lock.hcl` files had to be committed (issue #3).

The repo has a script, `infra/scripts/update-locks.sh`, that runs `terraform providers lock` for five platforms: `linux_amd64`, `linux_arm64`, `darwin_amd64`, `darwin_arm64` and `windows_amd64`.

## Symptoms

The script stayed on this line for a long time:

```text
- Fetching hashicorp/aws 6.75.0 for linux_amd64...
```

I interrupted it. Afterwards only one of the three lock files existed.

## What I checked

I had pressed `Ctrl+Z`, and I assumed that stopped the script. It doesn't. `Ctrl+Z` suspends a program: it stops running, but the process is still there as a stopped job:

```bash
jobs        # lists paused jobs, e.g. [1]+ Stopped ./infra/scripts/update-locks.sh
kill %1     # ends job number 1
```

`Ctrl+C` is what stops a program.

Then the size: the AWS provider is about 150 to 180 MB per platform. Five platforms in each of three stacks is roughly 3 GB of downloads, and `terraform providers lock` shows no progress while it downloads.

The one lock file that existed also made sense now. Each loop in the script first runs `terraform init -upgrade` (with its output sent to `/dev/null`), and that `init` writes a lock file for the current platform. Only then does `providers lock` start the long download.

## Root cause

The script wasn't frozen. It was slow and silent, and I interrupted it during the first stack.

## Fix

For CI I only need the platform the GitHub runners use (`linux_amd64`). `terraform init` writes a lock file and downloads the provider for the current platform only, about 170 MB per stack:

```bash
for dir in infra/bootstrap infra/environments/dev infra/environments/prod; do
  terraform -chdir="$dir" init -backend=false -input=false
done
```

`-backend=false` matters here: it skips the S3 backend, so no AWS credentials are needed just to create lock files.

## Verification

I ran the same loop again with `-lockfile=readonly`, exactly as CI does, and then `terraform validate` in each folder. All three stacks passed with AWS provider 6.75.0. The three lock files were committed in PR #4.

## What h1: and zh: mean

A provider entry in `.terraform.lock.hcl` has two kinds of checksums:

| Prefix | Checks | Platforms in my lock files |
| --- | --- | --- |
| `zh:` | The provider's downloaded zip file | Every platform the provider is published for (16 lines) |
| `h1:` | The unpacked provider directory | Only the platform where `init` ran (`linux_amd64`, 1 line) |

So on a Mac, Windows or ARM machine, `terraform validate` can fail even though the lock file exists: the unpacked provider matches no recorded `h1:` checksum. I only tested on `linux_amd64`, so this part comes from how the checksums work, not from a failure I saw. The fix there is to run the `init` loop once on that machine and commit the added `h1:` line. Running the full script once instead adds all five platforms in one go.

## What I'd do differently

Make long, silent steps say what they're doing. The script already prints `== $dir`, but it hides the `init` output and gives no hint of the size. A line like `echo "== $dir: AWS provider for 5 platforms, ~170 MB each"` would have saved me the guess.

::: evidence

- **Tested:** `init -lockfile=readonly` and `terraform validate` passed for all three stacks on 12 December (provider 6.75.0); CI enforces `-lockfile=readonly`.
- **Not tested:** no `terraform plan` or `apply` yet. No AWS account is connected to this project.

:::

## References

- PR #4 and commit `8d5220f` in [incivra-cloud-incident-intelligence](https://github.com/karimrabiee/incivra-cloud-incident-intelligence)
- `docs/TROUBLESHOOTING.md`, entry 2
- [Dependency Lock File (.terraform.lock.hcl)](https://developer.hashicorp.com/terraform/language/files/dependency-lock), Terraform documentation
