# AWS Config

## Basics
- Records **resource configurations and changes** over time + **compliance**
- **Per Region**; aggregate across Regions and accounts
- Answers: open SSH in security groups? public buckets? how did my ALB change?
- History to **S3** (query with Athena); changes to **SNS**

## Rules
- 75+ **managed** rules, or **custom** rules in **Lambda**
- Evaluated on each change and / or periodically
- **Never prevent actions** – they only report
- Pricing: no free tier; $0.003 per configuration item, $0.001 per rule evaluation
- Resource view: compliance, configuration and **CloudTrail API calls** over time

## Remediation & notifications
- Auto-remediation with **SSM Automation** documents (managed or custom, can call Lambda), with **retries**
  - e.g. `AWS-DisableIncomingSSHOnPort22`, `AWS-ConfigureS3BucketLogging`, revoke unused IAM keys
- Non-compliance events → **EventBridge**; all changes → **SNS**

## Aggregators
- A central account collects rules and resources from many accounts / Regions
- With Organizations no per-account authorization; deploy rules with **CloudFormation StackSets**

> Exam tip: CloudWatch = performance; CloudTrail = who called what; **Config** = configuration and compliance over time
