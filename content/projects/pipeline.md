---
title: "Secure image processing pipeline"
description: "An event-driven serverless pipeline on AWS: presigned uploads, a queue with a dead-letter queue, Lambda processing and private delivery through CloudFront."
updated: "2026-12-27"
draft: false
---

An event-driven serverless pipeline in one region. Users upload images with presigned URLs, a queue buffers the work, and Lambda processes each image before CloudFront serves it.

**What was tested:** uploads, image processing, CloudFront delivery, a WAF block on a test XSS request, and denied direct access to S3.

**What was not:** the multi-region recovery design is documented and feature-flagged, not deployed.
