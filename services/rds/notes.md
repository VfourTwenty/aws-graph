# RDS

## Basics
- Managed SQL DB: **Postgres, MySQL, MariaDB, Oracle, SQL Server, IBM DB2**, Aurora
- AWS handles provisioning, OS patching, backups, monitoring, maintenance windows
- Storage on **EBS**; **no SSH** into the instance
- **Storage Auto Scaling** – set a **maximum storage threshold**; grows when free < 10% for 5 min and 6 h since the last change

## Read replicas vs Multi-AZ
- **Read replicas** – up to **15**, same AZ / cross-AZ / cross-Region
  - **ASYNC** → eventually consistent reads; SELECT only
  - App needs the replica's connection string; a replica can be **promoted**
  - Same-Region replication traffic is **free**; cross-Region costs
- **Multi-AZ** – **SYNC** standby in another AZ, **one DNS name**, automatic failover
  - **Not for scaling** – the standby serves no reads
  - Single-AZ → Multi-AZ: **zero downtime** (snapshot → restore in new AZ → sync)
  - Fails over on instance / storage / network failure, OS patching, instance-type change, AZ outage, or **Reboot with failover**

> Exam tip: read performance → **read replicas**; availability / DR → **Multi-AZ**

## Backups & snapshots
- **Automated backups** – continuous, **point-in-time restore**, retention **0–35 days** (0 disables)
- **Snapshots** – manual, never expire; on Multi-AZ taken from the standby; incremental; "final snapshot" on delete
- Any restore creates a **new DB instance**
- **Sharing**: manual snapshots only (copy automated ones first)
  - Unencrypted or **customer managed key** only – share the key too

## Monitoring
- **Event subscriptions** → **SNS** (by source + category); events also go to **EventBridge**
- Logs (general, audit, error, slow query) → **CloudWatch Logs** → metric filter → alarm
- **CloudWatch metrics** (from the hypervisor): DatabaseConnections, SwapUsage, Read/WriteIOPS, latency, DiskQueueDepth, FreeStorageSpace
- **Enhanced Monitoring** (agent on the instance): 50+ OS metrics, CPU per process
- **Performance Insights**: DB load (**DBLoad** = active sessions) by waits, SQL, hosts, users
