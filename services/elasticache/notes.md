# ElastiCache

## Basics
- Managed **Redis** or **Memcached**: in-memory, very low latency
- Offloads read-heavy DB workloads; makes apps **stateless** (session store)
- **Heavy application code changes** needed
- Patterns: **DB cache** (cache miss → read RDS → write cache; needs an **invalidation strategy**) and **session store**

## Redis vs Memcached
- **Redis**: Multi-AZ auto-failover, read replicas, **AOF persistence**, backup / restore, sets & sorted sets
- **Memcached**: **sharding** across nodes, **no replication / HA**, non-persistent, multi-threaded

## Scaling
- **Redis, cluster mode disabled**: add / remove replicas (max 5); scale up = new node group + DNS switch
- **Redis, cluster mode enabled**: resharding / rebalancing (online or offline), scale up online
- **Memcached**: 1–40 nodes; scale up = **new cluster** that starts **empty**
  - **Auto Discovery**: connect to the **configuration endpoint** to get every node

## Metrics
- **Evictions** → eviction policy (LRU), scale up or out
- **CPUUtilization** → scale up or out
- **SwapUsage** should stay under **50 MB**
- CurrConnections, DatabaseMemoryUsagePercentage (Redis), FreeableMemory (Memcached), ReplicationLag (Redis)

> Exam tip: need HA + persistence → **Redis**; simple multi-threaded cache with sharding → **Memcached**
