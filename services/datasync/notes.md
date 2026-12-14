# DataSync

## Basics
- Moves large amounts of data **to, from and between** AWS storage
- On-prem / other cloud (NFS, SMB, HDFS, S3 API) → AWS: **needs an agent**
  - Enhanced mode: Azure Blob, Google Cloud Storage and other object storage → S3 **without an agent**
- AWS ↔ AWS (S3, EFS, FSx): **no agent**
- Targets: **S3** (any class, incl. Glacier), **EFS**, **FSx** (Windows, Lustre, ONTAP, OpenZFS)

## Behaviour
- **Scheduled** tasks (hourly, daily, weekly) – not continuous
- **Keeps file permissions and metadata** (NFS POSIX, SMB)
- One task can fill **10 Gbps**; bandwidth limit can be changed during a run
- Traffic from the agent is encrypted with **TLS**

> Exam tip: sync on-prem NFS / SMB to S3 / EFS / FSx on a schedule, keeping permissions → **DataSync** with an agent
