# Storage Gateway

## Basics
- Bridge on-prem ↔ AWS storage: DR, backup, tiering, local cache
- Runs as a **VM** (VMware, Hyper-V, KVM) or hardware appliance

## Gateway types
- **S3 File Gateway**
  - Buckets over **NFS / SMB**, recently used data cached locally
  - IAM role per gateway; **AD auth** for SMB
  - POSIX metadata stored in object metadata
  - Standard / IA / One Zone-IA / Intelligent-Tiering → lifecycle to Glacier
- **Volume Gateway** – iSCSI block volumes backed by S3 + **EBS snapshots**
  - **Cached:** recent data local
  - **Stored:** whole dataset on-prem, scheduled backups
- **Tape Gateway** – iSCSI virtual tape library in S3 → archive to Glacier / Deep Archive

## Operations
- **Reboot:**
  - File GW: just restart the VM
  - Volume / Tape GW: stop service → reboot VM → start service
- **Activation** needs **port 80** open + correct **NTP** time
- **Cache:** keep `CacheHitPercent` high and `CachePercentUsed` not too high
  - Grow the cache by cloning to a larger volume
