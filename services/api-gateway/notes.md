# API Gateway

## Endpoint types
- **Edge-optimized** (default)
  - For global clients: requests go through CloudFront edge locations
  - The API itself still lives in **one Region**
- **Regional**
  - For clients in the same Region
  - You can put your own CloudFront distribution in front of it
- **Private**
  - Reachable only from your VPC, through an **interface VPC endpoint** (ENI)
  - A **resource policy** defines who can access it

## TLS certificates (ACM)
- **Edge-optimized:** the certificate must be in **us-east-1**
- **Regional:** the certificate must be in the **same Region** as the API stage
- Then point your domain at it with a CNAME or, better, a Route 53 **A-Alias** record

## Security
- **WAF** web ACLs can protect API Gateway
- **Firewall Manager** can push WAF rules to every API in the Organization

> Exam tip: custom domain on an edge-optimized API → ACM certificate in **us-east-1**
