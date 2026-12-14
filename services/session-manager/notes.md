# Session Manager

## Basics
- Secure shell to **EC2 and on-prem** servers from the console, CLI or SDK
- **No SSH keys, no bastion, no inbound port 22** – security group can have **no inbound rules**
- Linux, macOS, Windows
- Instance needs the **SSM Agent** + an instance profile with `AmazonSSMManagedInstanceCore`

## Logging & control
- Logs connections and commands → **S3** or **CloudWatch Logs**
- **CloudTrail** records `StartSession` events
- IAM controls who can start sessions and on which instances (restrict by **tags**)
- Optionally restrict which commands users can run

> Exam tip: shell access without opening port 22 or managing keys → **Session Manager**
