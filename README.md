# terraform-resume-site

[![Deploy](https://github.com/cweit-dev/terraform-resume-site/actions/workflows/deploy.yml/badge.svg)](https://github.com/cweit-dev/terraform-resume-site/actions/workflows/deploy.yml)

Source and infrastructure for my résumé site, **https://weitdev.com**, a personal learning project: a static site on AWS (S3, CloudFront, Terraform, GitHub Actions with OIDC, Cloudflare DNS, plus a Lambda/DynamoDB visitor counter) defined in Terraform and deployed by GitHub Actions **without long-lived AWS keys**.

## Architecture
```mermaid
flowchart LR
  U[Visitor] --> CF_DNS[Cloudflare DNS]
  CF_DNS --> CDN[Amazon CloudFront<br/>ACM TLS cert · HTTPS only]
  CDN -->|Origin Access Identity| S3[(Private S3 bucket<br/>weitdev.com)]
  U -.visitor count.-> API[API Gateway] --> L[Lambda] --> DB[(DynamoDB)]
  GH[GitHub Actions] -->|OIDC token| IAM[IAM role<br/>github-weitdev-deploy<br/>scoped to this repo + main]
  IAM -->|s3 sync · invalidate /*| S3
  IAM --> CDN
```

## How it works
- **Hosting:** the S3 bucket blocks all public access. Only CloudFront can read it, through an origin access identity. TLS comes from an ACM certificate, and HTTP redirects to HTTPS.
- **Deploys:** every push to `main` that changes `resume-site/**` runs `deploy.yml`. GitHub's OIDC token is exchanged for a short-lived role session that can only sync this bucket and create invalidations on this distribution. There's one `/*` invalidation per deploy.
- **Infrastructure:** the `*.tf` files in this repo are the **original v1 stack** (public S3 website bucket + CloudFront default certificate). The live weitdev.com stack (private bucket, OAI, ACM certificate, custom domain) was built from a separate Terraform configuration with an encrypted S3 state backend. Bringing that configuration into this repo, with `terraform plan` showing no changes and CI checks on pull requests, is the next planned step.
- **Cost:** stays within the AWS free tier ($0/month in practice).

## What I changed and why
- **Long-lived keys → OIDC.** The original pipeline used IAM access keys stored as repo secrets. I replaced them with a GitHub OIDC role restricted to `repo:cweit-dev/terraform-resume-site:ref:refs/heads/main` and deleted the old secrets.
- **Public bucket → private bucket + CloudFront.** The first version used an S3 website endpoint with a public-read policy. The live site now keeps the bucket private.

## Repo layout
```
resume-site/          static site (HTML, Tailwind, JS, résumé PDF)
*.tf                  Terraform (v1 stack; alignment with live stack in progress)
.github/workflows/    deploy via OIDC
screenshots/          v1 Terraform output and live page
EXPLANATION.md        notes on the original v1 build
```

— Carl Weitzel · IT Support | NOC | Cloud Operations · [weitdev.com](https://weitdev.com)
