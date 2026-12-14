# Parameter Store

## Basics
- Part of **Systems Manager** (SSM): stores config values and secrets
- Types: `String`, `StringList`, `SecureString` (encrypted with **KMS**, optional)
- Serverless, versioned, access controlled with **IAM**
- **EventBridge** notifications; **CloudFormation** integration (dynamic references)

## Hierarchy
- Paths like `/my-department/my-app/dev/db-url`
- Read with `GetParameters` or `GetParametersByPath` (e.g. a dev Lambda reads only `dev/`)
- Secrets Manager secrets via `/aws/reference/secretsmanager/<secret_ID>`
- Public parameters, e.g. latest Amazon Linux AMI ID: `/aws/service/ami-amazon-linux-latest/...`

## Tiers
- **Standard** – 10,000 params, **4 KB** values, free, no policies
- **Advanced** – 100,000 params, **8 KB** values, $0.05 per parameter per month, **parameter policies**
- Policies (advanced only):
  - **Expiration** – delete the parameter (TTL)
  - **ExpirationNotification** – EventBridge event before it expires
  - **NoChangeNotification** – EventBridge event if it hasn't changed

> Exam tip: value > 4 KB or need a TTL → **Advanced** tier

## vs Secrets Manager
- Parameter Store ($): **no built-in rotation** (build it with EventBridge + Lambda), **KMS optional**
- Secrets Manager ($$$): automatic rotation with Lambda (provided for RDS, Redshift, DocumentDB), **KMS mandatory**

> Exam tip: rotation required → **Secrets Manager**; cheap config / secrets without rotation → **Parameter Store**
