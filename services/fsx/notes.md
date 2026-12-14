# FSx

## FSx for Windows File Server
- **SMB + NTFS**, Active Directory, ACLs, quotas, DFS Namespaces
- Mountable on **Linux EC2** too; SSD or HDD
- **Single-AZ** (1 = SSD, 2 = SSD / HDD; replicated within the AZ)
- **Multi-AZ:** synchronous standby in another AZ, automatic failover
- Daily backups to S3

## FSx for Lustre
- Parallel file system for **HPC / ML**, 100s GB/s
- **Reads S3** as a file system and writes results back
- **Scratch** – temporary, not replicated, 6x burst, 200 MBps per TiB
- **Persistent** – replicated in one AZ, failed files replaced in minutes

## FSx for NetApp ONTAP
- NFS, SMB, **iSCSI**; grows / shrinks automatically
- Dedup, compression, **instant point-in-time clones**

## FSx for OpenZFS
- NFS v3–v4.2; up to **1M IOPS**, < 0.5 ms; instant clones

## Access
- All reachable from on-prem over **VPN or Direct Connect**
