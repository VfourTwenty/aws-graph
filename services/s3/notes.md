# S3

## Buckets & objects
- Buckets live in **one Region**
  - Global namespace, or account regional namespace to reuse a name
  - Names: lowercase, no underscore, not an IP, no `xn--` prefix, no `-s3alias` suffix
- **Key** = full path (prefix + name) – no real folders
- Objects up to **50 TB**
- **Multipart:** recommended > 100 MB, required > 5 GB (max 10,000 parts, retry only failed parts)
- Metadata + up to **10 tags**

## Security
- Access = **IAM policy OR bucket policy allows**, and **no explicit deny**
- **Bucket policies:** public access, forced encryption, cross-account
  - Conditions: public `SourceIp`, `SourceVpce`, `aws:PrincipalOrgID`, MFA
- ACLs can be disabled
- **Block Public Access** – bucket and account level
- **MFA Delete:** root only; needed to delete a version / suspend versioning

## Versioning
- Pre-existing objects = version `null`; suspending keeps old versions
- After enabling, **wait 15 min** or get `404 NoSuchKey`

## Replication (CRR / SRR)
- Versioning on **both** buckets; asynchronous; cross-account OK
- **New objects only** – Batch Replication for existing / failed ones
- Delete markers optional; version deletes **never** replicated
- **No chaining**; owner override for cross-account
- **RTC:** 99.99% replicated within 15 min

## Lifecycle
- **Transition** + **expiration**, by prefix or tag
- Noncurrent versions, incomplete multipart uploads
- **Storage Class Analysis:** Standard / IA only, daily, 24–48 h to start

## Performance
- **3,500 PUT / 5,500 GET** per second **per prefix**, 100–200 ms
- Transfer Acceleration, byte-range fetches

## Bulk operations
- **Batch Operations:** copy, encrypt, ACLs / tags, restore, Lambda per object
- Fed by **S3 Inventory** (daily / weekly CSV, ORC, Parquet)

## Object Lock (needs versioning)
- **Compliance** – nobody can delete, not even root
- **Governance** – users with special permission can
- Retention period; **legal hold** (`s3:PutObjectLegalHold`)
