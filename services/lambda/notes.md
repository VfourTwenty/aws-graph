# Lambda

## Basics
- **Serverless functions** – no servers, run on demand, **scaling is automatic**
- vs EC2: limited by **time** (short runs, max 15 min), not always running
- Up to **10 GB RAM** – **more RAM also gives more CPU and network**
- Monitoring through **CloudWatch** (logs + metrics)
- Languages: Node.js, Python, Java, C# / PowerShell, Ruby; **Custom Runtime API** (Rust, Go)
- **Container images** must implement the Lambda Runtime API – arbitrary Docker images → **ECS / Fargate**

## Pricing
- **Requests**: first 1M free, then **$0.20 per 1M**
- **Duration** (1 ms steps): 400,000 **GB-seconds** free per month, then $1.00 per 600,000 GB-s
  - 400,000 GB-s = 400,000 s at 1 GB, or 3,200,000 s at 128 MB

## Triggers & patterns
- Integrations: API Gateway, Kinesis, DynamoDB, S3, CloudFront, EventBridge, CloudWatch Logs, SNS, SQS, Cognito
- **Serverless cron**: EventBridge rule (cron / rate) → Lambda
- **EventBridge event pattern**, e.g. CodePipeline state change → Lambda
- **S3 event notifications** → Lambda (async)
  - Add a **DLQ (SQS)** for failed async invocations
  - Delivery: seconds, sometimes a minute or more
  - Two writes to one **non-versioned** object at once may fire only **one** event → enable **versioning** for an event per write
- Thumbnail example: S3 upload → Lambda → thumbnail back to S3 + metadata to DynamoDB

> Exam tip: scheduled task without servers → **EventBridge rule + Lambda**
