---
title: "Nimbus Store"
description: "Nimbus Store is a three-tier web application on AWS, built by hand first and then rebuilt as eight Terraform modules with an approval-gated pipeline."
draft: false
---

Nimbus Store is a three-tier web application across two Availability Zones: an Application Load Balancer with AWS WAF, EC2 Auto Scaling in private subnets, and RDS MySQL. I built it by hand in the AWS Console first, then rebuilt it as eight Terraform modules and deployed it to dev through GitHub Actions with OIDC and a manual approval.

**What was tested:** in the Terraform dev environment, both load balancer targets were healthy, the instances had no public IP or SSH port, and WAF returned 403 for a test XSS request. In the console build, one RDS Multi-AZ failover finished in under 60 seconds.

**What was not:** the production configuration was not deployed, HTTPS was not enabled in dev, and no load test was run on the Terraform stack. The dev stack was torn down after validation.

[Open the repository](https://github.com/karimrabiee/AWS-Secure-Scalable-Web-Application-Architecture) or see the [diagrams on the Projects page](/portfolio/#project-nimbus).
