# KMS

## Key types
- **Symmetric** (AES-256) – never leaves KMS
- **Asymmetric** (RSA / ECC) – public key downloadable

## Ownership
- **AWS owned** / **AWS managed** – free, rotated yearly
- **Customer managed** – $1/month
  - Automatic rotation every **90–2560 days** (same key ID), or on demand
  - Manual rotation = new key ID → use an **alias**

## Policies & deletion
- **Key policy** required (default = whole account)
- Deletion waits **7–30 days** – disable if unsure
- Every use is audited in **CloudTrail**

## Multi-Region & gotchas
- **Multi-Region keys:** primary + replicas
- Can't change an EBS volume's key → snapshot → new volume with the new key
