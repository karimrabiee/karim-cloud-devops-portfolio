---
title: "Trivy failed my container image: 14 HIGH vulnerabilities, and 5 came with pip"
description: "Trivy found 14 fixable HIGH vulnerabilities in my container image: 9 from the base OS, 5 that came with pip. How I traced and fixed them."
date_happened: 2026-12-12
date_published: 2026-12-16
updated: 2026-12-16
series: "Broke & Fixed"
series_no: 1
project: incivra
tags: [docker, ci-cd, iam-security]
og_image: /images/blog/trivy-14-high.png
refs:
  - label: "PR #6: patch OS packages and remove pip from the runtime image"
    url: https://github.com/karimrabiee/incivra-cloud-incident-intelligence/pull/6
draft: false
---

**TL;DR:** On 12 December the `image` check in my CI failed. Trivy found 14 HIGH vulnerabilities in the INCIVRA container image, and every one already had a fixed version. Nine were OS packages from the base image. Five were in Python packages that came with pip. I patched the OS packages in the runtime stage and removed pip, setuptools and wheel from the final image.

## Context

INCIVRA is a website and API monitoring app I'm building: a FastAPI API, a background worker and PostgreSQL. It runs from one container image with two commands (API and worker).

- Base image: `python:3.13-slim`, multi-stage Dockerfile (a `builder` stage creates a virtual environment, a `runtime` stage copies it)
- The runtime image runs as a non-root user (UID 10001)
- CI job `image`: builds the image, then scans it with Trivy and fails on HIGH or CRITICAL findings that have a fix

## Symptoms

The `image` job went red. The Trivy report listed 14 HIGH vulnerabilities, all with a fixed version available.

```text
incivra:ci (debian 13.8)
Total: 9 (HIGH: 9, CRITICAL: 0)
  libc-bin, libc6                  CVE-2026-136270  2.41-12+deb13u5  -> 2.41-12+deb13u6
  libssl3t64, openssl,             CVE-2026-107494  3.5.9-1~deb13u1  -> 3.5.10-1~deb13u1
    openssl-provider-legacy        CVE-2026-124709
  libzstd1                         CVE-2026-124851  1.5.7+dfsg-1     -> 1.5.7+dfsg-1+deb13u1

Python (python-pkg)
Total: 5 (HIGH: 5, CRITICAL: 0)
  msgpack     CVE-2026-114613, GHSA-6v7p-g79w-8964  1.1.2   -> 1.2.3
  setuptools  CVE-2025-47273                        70.3.0  -> 78.1.1
  urllib3     CVE-2026-97687, CVE-2026-97689        2.7.0   -> 2.8.0
```

Condensed from the CI log of the failed `image` job (Trivy 0.58.1, [run 48884543774](https://github.com/karimrabiee/incivra-cloud-incident-intelligence/actions/runs/48884543774)).

## What I checked

First I wanted to know where each finding came from, so I grouped the 14 by source:

| Source | Count | Do I need it at run time? |
| --- | --- | --- |
| OS packages in the `python:3.13-slim` base image | 9 | Yes, the OS is part of the image |
| Python packages that came with the packaging tools (pip, setuptools) | 5 | No |

The second group was the interesting part. pip is needed in the `builder` stage, to install dependencies into the virtual environment. The `runtime` stage only runs the app. Nothing is installed there at run time. But the base image ships pip in the system Python, and `python -m venv` puts a second copy of pip into the virtual environment I copy over.

One detail in the Python table settled it for me. My app's lock file already pins `msgpack==1.2.4` and `urllib3==2.8.0`, both newer than the fixed versions. The vulnerable `msgpack 1.1.2` and `urllib3 2.7.0` were not my app's copies. They were older copies that came with the packaging tools themselves.

## Root cause

- The Debian packages in the base image had fixed versions published, and nothing in my build installed them.
- The final image carried build tools (pip and its bundled libraries) that the application never uses.

## Fix

In the runtime stage of the `Dockerfile` (PR #6):

```dockerfile
# Security: apply fixed OS packages, and remove the package installer (pip) and its bundled
# libraries from the final image. Nothing is installed at run time.
RUN apt-get update \
 && apt-get upgrade -y --no-install-recommends \
 && rm -rf /var/lib/apt/lists/* \
 && /usr/local/bin/python -m pip uninstall -y pip setuptools wheel \
 && /opt/venv/bin/python -m pip uninstall -y pip setuptools wheel
```

Two details matter:

- pip is removed twice: once from the system Python and once from the virtual environment. Removing it from only one leaves the other copy in the image.
- `rm -rf /var/lib/apt/lists/*` in the same `RUN` keeps the package index out of the layer.

## Verification

```bash
trivy image --severity HIGH,CRITICAL --ignore-unfixed --exit-code 1 incivra:0.5.1
echo $?   # 0
```

The `image` job in CI passed after the change.

`--ignore-unfixed` is a deliberate choice: the gate fails only on vulnerabilities that have a fix I can apply. The trade-off is that unfixed ones don't appear in the output at all. Without the flag they would block every build and give me nothing to act on. To see them, run the same scan without `--ignore-unfixed`.

## Prevention

- The scan runs on every pull request, so a new finding shows up before a merge.
- This check can fail again without any code change. New vulnerabilities are published every day, and the same image can be clean today and red next week. That is expected, not a broken pipeline.

## What I'd do differently

`apt-get upgrade` inside a Dockerfile makes the build depend on the day it runs: two builds of the same commit can get different package versions. The alternative I want to try next is pinning the base image by digest and letting a scheduled rebuild move to a newer, patched base image. That gives reproducible builds and still picks up fixes.

::: evidence

- **Tested:** the local Trivy command above returned exit code 0; the CI `image` job passed after PR #6.
- **Not tested:** the image has not run on AWS yet. INCIVRA is not deployed.

:::

## References

- Pull request #6 and commit `447bfe3` in [incivra-cloud-incident-intelligence](https://github.com/karimrabiee/incivra-cloud-incident-intelligence)
- `docs/TROUBLESHOOTING.md`, entry 4, in the same repo
- The CI run with the full Trivy table: [run 48884543774](https://github.com/karimrabiee/incivra-cloud-incident-intelligence/actions/runs/48884543774)
