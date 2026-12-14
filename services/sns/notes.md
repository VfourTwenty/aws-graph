# SNS

## Pub/sub
- A producer publishes to **one topic**; every subscriber gets every message
- **Filter Policy** (JSON on the subscription) drops unwanted messages
- Up to **12.5M subscriptions** per topic, **100k topics**

## Subscribers
- SQS, Lambda, Firehose, HTTP(S), SMS / mobile push, email
- **Cross-Region** delivery only to SQS and Lambda

## Publishers
- Many services publish to it: CloudWatch Alarms, Budgets, ASG, S3, CloudFormation, RDS, DMS, DynamoDB
- **Direct publish** to mobile platform endpoints (APNS, GCM, ADM)

## Security
- Encryption: HTTPS in flight, **KMS** at rest, client-side
- **Access policies** for cross-account and S3 writes
