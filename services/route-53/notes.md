# Route 53

## Basics
- Authoritative DNS + domain registrar, **100% SLA**
- Hosted zones: **public** & **private**, $0.50/month each

## Records
- A / AAAA / CNAME / NS
- **CNAME** can't be at the zone apex
- **Alias** works at the apex, is free, has no TTL

## Routing policies
- Simple, weighted, failover, latency, geolocation
- Geoproximity (Traffic Flow), IP-based
- Multi-value (up to **8** healthy records)

## Health checks
- ~15 global checkers; healthy if **> 18%** report healthy; 2xx/3xx
- **Calculated** checks combine up to **255** children
- Private resources → health check on a **CloudWatch alarm**

## Hybrid & security
- Resolver **inbound / outbound endpoints** for hybrid DNS
- **DNS Firewall**, query logging
