# IAM Access Analyzer

## What it does
- Finds resources **shared outside your zone of trust** – an AWS account or an Organization
- Covers **S3 buckets, IAM roles, KMS keys, Lambda functions & layers, SQS queues, Secrets Manager secrets**
- Any access from outside the zone of trust → a **finding**
- **For S3:** evaluates bucket policies, S3 ACLs and S3 Access Point policies

## Integrations
- Its findings show up in **Security Hub**

> Exam tip: "which resources are shared outside the account / org?" → **Access Analyzer**
