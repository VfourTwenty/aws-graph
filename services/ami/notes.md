# AMI

## Basics
- Customized EC2 image: OS, software, config, monitoring – **faster boot**
- **Region-scoped** – copy to use in another Region
- Sources: **public** (AWS), **your own**, **AWS Marketplace**
- Moving an instance to another AZ: create AMI → launch from it in the new AZ

## Creating an AMI
- Customize the instance → **stop** it (data integrity) → create AMI → **EBS snapshots** are created too
- **No-reboot** option: AMI from a running instance, but OS buffers aren't flushed (off by default)
- **AWS Backup** creates AMIs with no-reboot → no file-system-integrity guarantee
- Consistent AMIs on a schedule: **EventBridge** rule → **Lambda** → `CreateImage` **with reboot**

> Exam tip: AWS Backup never reboots; need integrity → EventBridge + Lambda + CreateImage with reboot

## Sharing & copying across accounts
- **Share**: ownership stays with the source account
  - Only unencrypted volumes or volumes encrypted with a **customer managed key** (not the AWS managed key)
  - Share the **CMK** too; the target needs `kms:DescribeKey`, `CreateGrant`, `Decrypt`, `GenerateDataKey`, `ReEncrypt`
- **Copy** a shared AMI: **you own** the copy
  - Source owner grants **read on the EBS snapshot** (+ shares the key if encrypted)
  - Re-encrypt with **your own CMK** while copying (decrypt CMK-A → encrypt CMK-B)

## Automation & governance
- **EC2 Image Builder** – builds, tests and distributes AMIs on a schedule (free)
- **Approved AMIs only**: IAM condition `ec2:ResourceTag/Environment = Prod` on launch
- **AWS Config** flags instances launched from non-approved AMIs as `NON_COMPLIANT`
