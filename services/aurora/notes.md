# Aurora

## Basics
- AWS proprietary, **MySQL / Postgres compatible**, ~5x / 3x faster than RDS
- Storage grows automatically in 10 GB steps up to **256 TB**
- Costs ~20% more than RDS, but more efficient

## High availability
- **6 copies across 3 AZs** – 4 of 6 for writes, 3 of 6 for reads, self-healing
- One writer + up to **15 read replicas** (sub-10 ms lag), replicas can **auto scale**
- Writer failover in **< 30 s**
- **Writer endpoint** → master; **reader endpoint** → load-balances across replicas

## Backups & restores
- **Automated backups**: 1–35 days, **can't be disabled**; PITR to within 5 min → **new cluster**
- **Backtrack**: rewind up to 72 h **in place** (no new cluster) – **Aurora MySQL only**
- **Cloning**: new cluster on the same volume, **copy-on-write** (e.g. test env from prod)

> Exam tip: undo a bad change fast without a new cluster → **Backtrack**; prod copy for testing → **cloning**

## Serverless & global
- **Aurora Serverless** – auto scales on usage, pay per second; for intermittent / unpredictable loads
- **Global Database** – 1 read/write Region + up to **10** read-only Regions, lag **< 1 s**
  - Up to 16 replicas per secondary Region; promote a Region with **RTO < 1 min**

## Metrics
- **AuroraReplicaLag** (+ Maximum / Minimum) – high lag = users see different data
- DatabaseConnections, InsertLatency
