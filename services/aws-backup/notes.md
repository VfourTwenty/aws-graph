# AWS Backup

## Basics
- Fully managed, **central** backups across AWS services – no custom scripts
- Supported (course): EC2 / EBS, S3, RDS (all engines), Aurora, DynamoDB, DocumentDB, Neptune, EFS, FSx (Lustre, Windows), Storage Gateway (Volume Gateway)
  - AWS docs also list FSx ONTAP / OpenZFS, Redshift, Timestream, CloudFormation, EKS, SAP HANA on EC2, Aurora DSQL, VMware
- **Cross-Region** and **cross-account** backups
- **PITR** for supported services (1-second precision, up to 35 days)
- EC2 backups are AMIs taken **without a reboot**

## Backup Plans
- **On-demand** or **scheduled**; resources assigned by **tags**
- Frequency: course says every 12 h, daily, weekly, monthly or cron – AWS docs: as often as **hourly**
- Backup window, **transition to cold storage**, **retention period**
- Cold storage needs **90 days** minimum (retention ≥ transition + 90)

## Vault Lock
- **WORM** for every backup in a vault – no deletes, no shorter retention
- **Compliance mode**: nobody, **not even root**, can delete (after a grace time of at least 72 h)
- **Governance mode**: users with the right IAM permissions can still manage it

> Exam tip: immutable backups that even root can't delete → **Backup Vault Lock** (compliance mode)
