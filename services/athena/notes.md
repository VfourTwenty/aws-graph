# Athena

## Basics
- Serverless **SQL (Presto)** over data in S3
- Formats: CSV, JSON, ORC, Avro, Parquet
- **$5 per TB scanned**; dashboards with QuickSight
- Typical data: VPC Flow Logs, ELB logs, CloudTrail, CUR, S3 Inventory

## Performance & cost
- **Columnar** Parquet / ORC (convert with Glue)
- Compression
- **Partitions** – `s3://…/year=1991/month=1/`
- Files **> 128 MB**

## Federated Query
- **Lambda** data-source connectors: DynamoDB, RDS, ElastiCache, CloudWatch Logs, on-prem…
- Results stored in S3

> Exam tip: serverless SQL on S3 → **Athena**
