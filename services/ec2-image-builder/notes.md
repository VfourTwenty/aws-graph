# EC2 Image Builder

## What it does
- Automates creating, maintaining, **validating and testing** AMIs or **container images**
- Runs on a **schedule** (weekly, when packages update, …)
- **Free** – pay only for the underlying resources

## Pipeline
- Builder EC2 instance → **build components** customize the software
- New AMI → test EC2 instance runs the **test suite** (working? secure?)
- AMI is **distributed**, can be to **multiple Regions**

> Exam tip: automate golden AMI build + test + multi-Region distribution → **EC2 Image Builder**
