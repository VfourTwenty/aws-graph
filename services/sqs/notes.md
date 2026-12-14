# SQS

## Standard queue
- Unlimited throughput and messages, **< 10 ms**
- **At-least-once** delivery (duplicates possible), best-effort ordering
- Messages up to **1,024 KB** (older slides: 256 KB)
- **FIFO** queues also exist

## Producing & consuming
- Retention **1 min – 14 days** (default 4 days)
- Consumers poll up to **10 messages**, process, then `DeleteMessage`
- **Visibility timeout** – default 30 s
- **DLQ** after `MaximumReceives` failed attempts

## Security
- Encryption: HTTPS, **KMS**, client-side
- **Access policy** for cross-account and SNS / S3 writes

## Patterns
- Scale an ASG on `ApproximateNumberOfMessages`
- **Priority:** poll a high-priority queue first
