#import "@preview/basic-resume:0.2.9": *

#let name = "Karim Rabie Eladl"
#let location = "Mansoura, Egypt · Open to relocate"
#let email = "kareemrabie2020@gmail.com"
#let github = "github.com/karimrabiee"
#let linkedin = "linkedin.com/in/karim-rabiee"
#let phone = "+20 106 654 7894"
#let personal-site = "karim-cloud-devops-portfolio.pages.dev"

#show: resume.with(
  author: name,
  location: location,
  email: email,
  github: github,
  linkedin: linkedin,
  phone: phone,
  personal-site: personal-site,
  accent-color: "#0b6bb5",
  font: "New Computer Modern",
  font-size: 9pt,
  author-font-size: 18pt,
  paper: "a4",
  author-position: left,
  personal-info-position: left,
)

== Professional Summary
AWS Certified Solutions Architect – Associate and HashiCorp Certified Terraform Associate focused on repeatable infrastructure delivery. Built and validated a two-AZ three-tier AWS application and a secure event-driven serverless pipeline using Terraform, GitHub Actions, IAM OIDC, and AWS security and observability services. Also maintains live client websites, with hands-on DNS, SSL, backups, responsive UX, and Cloudflare operations.

== Technical Skills
- *Infrastructure and delivery*: Terraform modules, remote state and locking, GitHub Actions, IAM OIDC, Git/GitHub, CI/CD
- *AWS*: VPC, EC2, Auto Scaling, ALB, RDS Multi-AZ, S3, Lambda, API Gateway, SQS, DynamoDB, CloudFront, SNS
- *Security and operations*: IAM, KMS, WAF, Secrets Manager, Systems Manager, CloudWatch, CloudTrail, VPC Flow Logs, Linux
- *Programming and networking*: Python, Bash, JavaScript, HTML/CSS, Docker, Kubernetes concepts, TCP/IP, DNS, SSL/TLS, NAT, security groups, Cloudflare

== Certifications
#certificates(name: "AWS Certified Solutions Architect – Associate (SAA-C03)", issuer: "Amazon Web Services", date: "Issued Sep 2026 · Valid to Sep 2029", url: "credly.com/earner/earned/badge/1cdb1e21-054e-4958-8b5a-5cb115b66817")
#certificates(name: "HashiCorp Certified: Terraform Associate (004)", issuer: "HashiCorp", date: "Issued Sep 2026 · Valid to Sep 2028", url: "credly.com/earner/earned/badge/8a81ca74-819c-4c95-953c-4701a9d97988")

== Selected Projects
#project(name: "AWS Secure and Highly Available Three-Tier Web Application", role: "AWS · Terraform · GitHub Actions", dates: "Jul – Oct 2026", url: "github.com/karimrabiee/AWS-Secure-Scalable-Web-Application-Architecture")
- Re-created a two-AZ architecture as eight reusable Terraform modules with dev/prod configurations, S3 remote state with locking, and GitHub Actions using IAM OIDC instead of stored access keys.
- Applied private subnets, chained security groups, IMDSv2, Session Manager-only access, scoped IAM deploy permissions, WAF, Secrets Manager, CloudTrail, and VPC Flow Logs.
- Deployed the dev environment through the pipeline; confirmed 2/2 healthy ALB targets, ran 60 Python tests across Python 3.11 and 3.12, tested RDS failover, and validated an XSS block with HTTP 403 from WAF.

#project(name: "Global Secure Image Processing Pipeline", role: "AWS Serverless · Security", dates: "Jul 2026", url: "github.com/karimrabiee/global-secure-image-processing-pipeline")
- Built an event-driven flow using presigned S3 uploads, SQS buffering with a dead-letter queue, Lambda image processing, DynamoDB metadata, and CloudFront delivery.
- Used Origin Access Control, customer-managed KMS keys, scoped IAM roles, TLS in transit, WAF managed rules, CloudWatch alarms, SNS, CloudTrail, GuardDuty, and Security Hub.
- Tested uploads, processing, delivery, WAF blocking, and denied direct S3 access; documented multi-region DR as a feature-flagged design rather than a running deployment.

#project(name: "Secure Enterprise Network", role: "Cisco Packet Tracer · CCNA project", dates: "Jan 2026", url: "github.com/karimrabiee/Secure-Enterprise-Network-CCNA")
- Built a multi-site HQ, branch, and cloud topology with seven VLANs, inter-VLAN routing, OSPF with MD5 authentication, 15+ extended ACL rules, PAT/static NAT, SSH-only management, and port security.

== Experience and Education
#work(title: "Freelance Web Developer", company: "Self-employed · Saudi Arabia clients", location: "Dec 2022 – Present", dates: "")
- Built and maintain six live business websites using WordPress, custom HTML/CSS/JavaScript, and responsive Arabic RTL layouts; resolved plugin conflicts, DNS connection issues, and SSL certificate failures.
- Manage backups and rollback points and moved DNS to Cloudflare for CDN caching and operational control.

#edu(institution: "Damietta University, Faculty of Computers and Artificial Intelligence", location: "Egypt", dates: "2022 – 2025", degree: "Bachelor of Information Technology · Very Good")

== Training
KodeKloud training in GitHub Actions, Kubernetes, and Docker · Sep–Oct 2026. AWS Cloud Quest: Cloud Practitioner training badge · Amazon Web Services · Feb 2025.
