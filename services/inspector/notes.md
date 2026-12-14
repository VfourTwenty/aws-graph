# Inspector

## What it scans
- **EC2** – via the SSM agent: OS CVEs + network reachability
- **ECR** container images – on push
- **Lambda** code & dependencies – on deploy

## Findings
- Risk score per finding
- Sent to **Security Hub** and **EventBridge**
