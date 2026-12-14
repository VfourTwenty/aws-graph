# ECS

## Launch types
- **EC2:** you manage the instances; each runs the **ECS Agent** to join the cluster
- **Fargate:** serverless – just task definitions + CPU / RAM; scale by adding tasks

## IAM
- **EC2 instance profile** (EC2 launch type) – used by the agent:
  - ECS API calls, logs to CloudWatch, pulls from ECR
  - Secrets Manager / Parameter Store references
- **Task role** – one per task, defined in the task definition

## Load balancers
- **ALB** – most use cases
- **NLB** – high throughput or PrivateLink
- **CLB** – not recommended (no Fargate)

## Volumes
- **EFS** – EC2 + Fargate, shared multi-AZ storage
- **S3 Files** – Fargate / Managed Instances (not EC2 launch type)
- Fargate ephemeral storage **20–200 GB**, AES-256

## Scaling
- **Service Auto Scaling** (tasks) via Application Auto Scaling
  - Metrics: CPU, RAM, ALB requests per target
  - Target tracking / step / scheduled
- ≠ **EC2 Auto Scaling** (instances)
- **Capacity provider** + ASG adds instances when capacity is missing

## Rolling updates
- **Minimum healthy %** (0–100) and **maximum %** (100–200)

## Logs
- `awslogs` driver, or a **FireLens** sidecar (Fluent Bit / Fluentd)
