# RDS Proxy

## Basics
- Fully managed **connection pooling** for RDS and Aurora
- Fewer open connections → less CPU / RAM stress and fewer timeouts
- Serverless, autoscaling, **Multi-AZ**
- Cuts RDS / Aurora **failover time by up to 66%**
- Supports RDS MySQL, PostgreSQL, MariaDB, SQL Server and Aurora MySQL / PostgreSQL
- No code changes for most apps

## Security
- Can enforce **IAM authentication**; DB credentials stored in **Secrets Manager**
- **Never publicly accessible** – only reachable from inside the VPC

> Exam tip: many Lambda functions exhausting DB connections → **RDS Proxy**
