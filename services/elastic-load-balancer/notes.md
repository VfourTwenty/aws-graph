# Elastic Load Balancer

## Types
- **ALB** – layer 7 (HTTP / HTTPS / WebSocket, HTTP/2)
  - Routes by path, host, query string, header; redirects (HTTP → HTTPS)
  - Targets: EC2, ECS (dynamic port mapping), Lambda, **private** IPs; health checks per target group
  - Client IP in `X-Forwarded-For` (+ `-Port`, `-Proto`)
- **NLB** – layer 4 (TCP / UDP / TLS), millions of req/s, ultra-low latency
  - **One static IP per AZ**, supports Elastic IPs; can target an **ALB**
- **GWLB** – layer 3, **GENEVE port 6081**, fleets of 3rd-party appliances (firewalls, IDS/IPS)
- **CLB** – legacy, one certificate only

## Security groups
- LB SG: HTTP / HTTPS from `0.0.0.0/0`
- EC2 SG: allow traffic **only from the LB's security group**

## Features
- **Cross-zone:** ALB on & free; NLB / GWLB off & paid; CLB off & free
- **Sticky sessions** (CLB, ALB, NLB): duration cookie `AWSALB` / `AWSELB`, app cookie `AWSALBAPP` or a custom one
- **SNI** – several certificates on one listener (ALB, NLB, CloudFront – **not CLB**); certs from **ACM**
- **Deregistration delay** 1–3600 s (default 300), 0 disables
- **Slow start** – linearly ramps traffic to a new target
- Algorithms: **Least Outstanding Requests** (ALB, CLB HTTP), **Round Robin** (ALB, CLB TCP), **Flow Hash** (NLB)
- **Listener rules** (ALB): ordered, conditions (host, path, method, source IP, header, query) → forward / redirect / fixed-response; **weighted target groups** for blue/green

## Health checks
- Defaults: HTTP, port 80, `/`, timeout 5 s, interval 30 s, healthy 3, unhealthy 5
- If **all** targets are unhealthy, the ELB still routes to them

## Troubleshooting
- **400** malformed request; **460** client closed the connection; **463** `X-Forwarded-For` with > 30 IPs
- **503** → no healthy targets in an AZ – check `HealthyHostCount`
- **504** → app keep-alive timeout shorter than the LB **idle timeout**
- Metrics: `SurgeQueueLength` (max 1024, scale out the ASG), `SpilloverCount` (rejected requests), `HTTPCode_ELB_5XX`, `Latency`, `RequestCountPerTarget`
- **Access logs** → S3 (encrypted); request tracing via `X-Amzn-Trace-Id`; **ALB isn't integrated with X-Ray**

> Exam tip: 503 → no healthy targets; 504 → keep-alive vs idle timeout
