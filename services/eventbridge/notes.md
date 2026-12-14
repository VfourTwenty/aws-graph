# EventBridge

## Basics
- Formerly CloudWatch Events
- **Schedule** rules (cron / rate) or **event pattern** rules (e.g. root user sign-in → SNS)
- Targets: Lambda, Batch, ECS tasks, SQS, SNS, Kinesis Data Streams, Step Functions, CodePipeline, CodeBuild, SSM, EC2 actions

## Event buses
- **Default** (AWS services), **partner** (SaaS), **custom** (your apps)
- **Resource-based policies** let other accounts / Regions send events – central bus for an Organization
- **Archive** events and **replay** them
- **Schema Registry** infers event schemas and generates code
- **Pipes**: source → filter → enrichment (Lambda, Step Functions, API Gateway) → target, no code

## Delivery
- Retry policy: default **24 h** and **185** attempts
- Undelivered events → **DLQ (SQS)**
- Cross-account targets: another bus, SQS, SNS, Lambda, API Gateway, Kinesis Data Streams

## With CloudTrail
- React to **any API call** (e.g. `DeleteTable`, `AuthorizeSecurityGroupIngress`, `AssumeRole`) → SNS alert
- CloudTrail delivers events within ~15 min – not real-time

> Exam tip: alert when someone changes a security group → CloudTrail → **EventBridge rule** → SNS
