# EFS

## Basics
- Managed **NFS (v4.1)** mounted by 1000s of instances **across AZs** (mount target per AZ)
- **Linux only** (POSIX); access controlled with **security groups**; KMS encryption at rest
- Scales automatically, **pay per use**, ~3× the price of gp2
- Use cases: shared web content, CMS, WordPress

## Performance
- **Performance mode** (set at creation): General Purpose (default, low latency) or Max I/O (highly parallel)
- **Throughput mode**:
  - **Bursting** – 50 MiB/s per TB + bursts to 100 MiB/s
  - **Provisioned** – fixed throughput regardless of size
  - **Elastic** – scales with the workload (course: 3 GiB/s read / 1 GiB/s write; AWS docs: up to 60 / 5 GiB/s)

## Storage classes
- **Standard**, **Infrequent Access**, **Archive** – lifecycle policies move files after N days
- **Standard** (multi-AZ, prod) vs **One Zone** (dev, backups on by default, One Zone-IA)
- Up to 90%+ savings

> Exam tip: shared files across AZs for Linux → **EFS**; one instance, one AZ → **EBS**
