# GuardDuty

## Basics
- ML threat detection, one click (30-day trial)

## Inputs
- CloudTrail management + S3 data events
- VPC Flow Logs, DNS logs
- Optional: EKS, RDS / Aurora logins, EBS, Lambda network activity, S3

## Findings
- Sent to **EventBridge** → Lambda / SNS
- Dedicated **crypto-mining** finding
