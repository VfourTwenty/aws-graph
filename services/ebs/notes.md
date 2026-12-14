# EBS

## Basics
- **Network drive** for EC2 – persists after termination, **locked to one AZ**
- One instance at a time (except **Multi-Attach**: io1 / io2, up to 16 Nitro Linux instances, same AZ)
- Billed for **provisioned** GB + IOPS; size can grow over time
- Move to another AZ: **snapshot → restore**
- Root volume deleted on termination by default (can be turned off)

## Volume types
- **gp3** – 1 GiB–64 TiB, baseline **3,000 IOPS / 125 MiB/s**, up to 80,000 IOPS / 2,000 MiB/s set **independently**
- **gp2** – up to 16 TiB, **3 IOPS per GiB** (burst to 3,000), max 16,000
- **io1** – up to 64,000 IOPS (Nitro); **io2 Block Express** – up to 64 TiB, **256,000** IOPS, sub-ms latency
- **st1** (throughput HDD, 500 MiB/s) and **sc1** (cold HDD, 250 MiB/s) – **can't be boot volumes**

> Exam tip: boot volumes → only gp2 / gp3 / io1 / io2

## Snapshots
- Point-in-time backup (detaching recommended), copy across AZs / Regions
- **DLM** (Data Lifecycle Manager) – schedules snapshots and EBS-backed AMIs by **tags**; can't touch ones made outside DLM
- **Fast Snapshot Restore** – no first-read latency; per snapshot per AZ, billed per minute (1 h minimum)
- **Snapshot Archive** – 75% cheaper, restore in **24–72 h**
- **Recycle Bin** – recover deleted snapshots, retention 1 day – 1 year
