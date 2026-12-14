# CloudFront

## Caching
- Content cached at hundreds of **edge locations** (PoPs)
- **Cache key + cache policy:** headers / cookies / query strings
- TTL **0 s – 1 year**
- **Invalidations:** `/*` or `/images/*`
- **Origin Shield:** extra cache layer in front of the origin
- Also caches **4xx / 5xx** from the origin

## Origins
- **S3** – locked down with **OAC** + bucket policy
- **VPC origin** – private ALB / NLB / EC2
- Custom HTTP origin

## Security
- **Geo restriction:** allowlist / blocklist
