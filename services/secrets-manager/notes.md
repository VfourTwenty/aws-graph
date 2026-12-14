# Secrets Manager

## Features
- Forced **rotation every X days** via Lambda
  - Ready-made for RDS, Redshift, DocumentDB
- **KMS encryption mandatory**
- **Multi-Region replicas** can be promoted

## vs Parameter Store
- Parameter Store: cheaper, no built-in rotation, KMS optional

## Troubleshooting
- Rotation events (`RotationFailed`, `RotationAbandoned`…) in **CloudTrail**
- Debug in the rotation Lambda's **CloudWatch Logs**
