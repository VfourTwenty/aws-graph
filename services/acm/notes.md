# ACM

## Certificates
- Free **public** TLS certificates (also private)
- **Auto-renewed** 60 days before expiry
- **DNS validation** (CNAME) preferred over email

## Imported certificates
- Not renewed automatically
- Daily expiry events from **45 days** → EventBridge
- Config rule `acm-certificate-expiration-check`

## Where it's used
- ELB
- CloudFront – certificate must be in **us-east-1**
- API Gateway – edge-optimized → us-east-1; regional → same Region
