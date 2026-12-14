# CloudTrail

## Basics
- Governance, compliance and audit: API calls from the console, SDK, CLI and AWS services
- **Enabled by default**; trails apply to **all Regions** (default) or one
- Send to **CloudWatch Logs** or **S3**
- Resource deleted? **Check CloudTrail first**

## Event types
- **Management events** – on by default; read vs write can be split
- **Data events** – **off by default**: S3 object-level (Get / Put / Delete), Lambda Invoke
- **Insights events** – baseline of management events, flags unusual **write** activity → console, S3, EventBridge

## Retention & timing
- **90 days** in CloudTrail → longer: S3 + **Athena**
- Events within **~15 min**; log files to S3 every **5 min** – **not real-time**

## Integrity & organizations
- **Log file integrity validation**: hourly **digest files** with SHA-256 hashes, in the same bucket
- Protect the bucket: policy, versioning, MFA Delete, encryption, Object Lock
- **Organization trail** – one trail for all accounts; members can't change or delete it

> Exam tip: S3 object-level activity isn't in the trail → enable **data events**
