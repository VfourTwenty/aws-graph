# WAF

## Rules (Web ACL)
- **IP sets** (up to 10,000 IPs per set)
- Headers / body / URI against **SQL injection & XSS**
- Size constraints, **geo-match**
- **Rate-based rules** – layer-7 DDoS protection
- Rule groups are reusable

## Where to deploy
- ALB, API Gateway, CloudFront, AppSync, Cognito User Pools
- **Not NLB** → for a fixed IP use Global Accelerator + WAF on the ALB
- Web ACLs are **Regional**, except CloudFront (global)

## Logging
- WAF logs record every request analyzed
