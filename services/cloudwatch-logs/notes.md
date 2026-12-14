# CloudWatch Logs

## Basics
- **Log groups** (usually one per app) contain **log streams** (instances, files, containers)
- Retention: never expire, or 1 day – 10 years
- Encrypted by default; your own **KMS** key optional
- Sources: SDK, CloudWatch agent, Elastic Beanstalk, ECS, Lambda, VPC Flow Logs, API Gateway, CloudTrail, Route 53 query logs

## Querying & export
- **Logs Insights** – query language (filter, aggregate, sort); save to dashboards; across accounts; **not real-time**
- **S3 export** – `CreateExportTask`, data can take **up to 12 h** – not real-time

## Subscriptions (real-time)
- **Subscription filter** → **Kinesis Data Streams**, **Kinesis Data Firehose**, or **Lambda**
- Multi-account / multi-Region aggregation: subscriptions → one Kinesis Data Stream → Firehose → S3
- **Cross-account**: a destination (with access policy) in the recipient account + a role the sender can assume

## Data protection
- **Data protection policy** masks sensitive data (100+ identifiers: email, card numbers…, or custom)
- Masked in Logs Insights, metric filters and subscription filters
- Only `logs:Unmask` can see the raw data; metric **LogEventsWithFindings** → alarm

> Exam tip: real-time log processing → **subscription filter**; batch to S3 → export (≤ 12 h)
