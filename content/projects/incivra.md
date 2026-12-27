---
title: "INCIVRA"
description: "INCIVRA checks websites and APIs on a schedule and opens an incident when they fail. Containers, Terraform, ECS Fargate and an approval-gated pipeline."
draft: false
---

INCIVRA checks a website or an HTTP API on a schedule, stores every result, opens an incident after repeated failures and closes it when the service recovers. It is my lead project.

I containerized a Python web app and its background worker, wrote nine Terraform modules for ECS Fargate, RDS and the services around them, and built the GitHub Actions pipeline. CI scans the image with Trivy and the Terraform with Checkov. A deploy signs in with OIDC, plans with a read-only role, waits for an approval, and applies exactly the saved plan.

**What was tested:** the dev environment was deployed to AWS through the pipeline on 17 December 2026. Health checks passed, a broken host opened an incident by itself, and the environment was destroyed the same day with a saved destroy plan. The run exposed defects that validation, Checkov and 358 automated tests had missed. All of them are fixed, and the [evidence page](https://github.com/karimrabiee/incivra-cloud-incident-intelligence/blob/main/docs/evidence/2026-12-17-first-dev-deploy.md) records each one.

**What was not:** the production configuration has not been deployed, and there has been no load test or penetration test.

[Open the repository](https://github.com/karimrabiee/incivra-cloud-incident-intelligence)
