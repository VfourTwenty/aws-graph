# X-Ray

## What it does
- Traces requests across services and draws a **service map**
- Find **bottlenecks** and performance issues
- Understand **dependencies** between microservices
- Spot **errors and exceptions**, SLA misses, throttling, impacted users

## On ECS
- **Daemon:** one X-Ray daemon container per EC2 instance, shared by app containers
- **Sidecar:** one X-Ray container next to each app container
- **Fargate:** sidecar only (no host access, so no daemon)
