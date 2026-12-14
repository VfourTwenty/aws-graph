# Systems Manager

## Basics
- Manages **EC2 and on-prem** servers at scale, Windows + Linux – **free**
- Needs the **SSM Agent** (preinstalled on Amazon Linux 2 and some Ubuntu AMIs) + an **IAM role**
  - Role policy: `AmazonSSMManagedInstanceCore`
- **DHMC** (Default Host Management Configuration): managed instances **without an instance profile**
  - Needs **IMDSv2** + SSM Agent; enable per Region; turns on Session Manager, Patch Manager, Inventory

> Exam tip: instance not showing in SSM → check the **SSM Agent** and the **IAM role**

## Running things
- **Documents** – JSON / YAML actions + parameters; used by every feature below
- **Run Command** – run a document or command on many instances (resource groups), no SSH
  - Rate control / error control; output to the console, **S3** or **CloudWatch Logs**; status to **SNS**
  - Can be invoked by **EventBridge**
- **Automation** – runbooks (Automation documents) for EC2 and other resources: restart, create AMI, snapshot
  - Triggered from the console / SDK, **EventBridge**, **Maintenance Windows**, or **AWS Config remediation**
  - Patch-AMI flow: launch → `AWS-RunPatchBaseline` → stop → create AMI → terminate → new launch template version → **ASG instance refresh**

## Keeping fleets in shape
- **State Manager** – an **association** keeps a desired state on a schedule (port 22 closed, antivirus installed, CloudWatch Agent configured)
- **Patch Manager** – OS + app patches on demand or in a **Maintenance Window**
  - **Patch baseline**: which patches to approve (default: critical + security); pre-defined or custom
  - **Patch group**: tag key `Patch Group`; one group per instance, one baseline per group
  - Compliance report of missing patches → S3; **rate control** limits parallel patching
- **Maintenance Windows** – schedule + duration + registered instances + registered tasks
- **Inventory** – installed software, drivers, updates, services; store in S3, query with **Athena**
- **Distributor** – package software (zip per OS + manifest in S3); install once with Run Command or on a schedule with State Manager

## Access & operations
- **Session Manager** – shell with no SSH / bastion / port 22
- **Fleet Manager** – manage nodes centrally (status, troubleshooting, Windows RDP)
- **OpsCenter** – one place for **OpsItems** (from CloudWatch, EventBridge, Config, Security Hub…) with suggested runbooks
- **Resource Groups** – group resources by **tags** (app, env); regional
