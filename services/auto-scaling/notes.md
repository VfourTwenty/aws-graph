# Auto Scaling

## Basics
- Scales EC2 out / in between **min, desired, max**; replaces unhealthy instances; **free** (pay for EC2)
- **Launch template** (versions, Spot + On-Demand mix, multiple types); launch configurations are legacy and can't be edited
- Registers instances with the **load balancer**; HA = 2+ instances across 2+ AZs

## Scaling policies
- **Target tracking** – e.g. keep average CPU at 40%
- **Step / simple** – alarm-driven steps (CPU > 70% → +2)
- **Scheduled** – known patterns (Fridays 5 pm, min 10)
- **Predictive** – forecasts load and scales ahead
- Good metrics: CPUUtilization, **RequestCountPerTarget**, network in/out, custom (e.g. SQS `ApproximateNumberOfMessages`)
- **Cooldown** default **300 s** – shorten with a ready-to-use AMI

## Instance lifecycle
- **Instance Refresh** – roll out a new launch template; set **minimum healthy %** and warm-up
- **Warm pools** – pre-initialized instances (running / stopped / hibernated) for slow-booting apps; not counted in scaling metrics
- **Lifecycle hooks** – `Pending:Wait` / `Terminating:Wait` to run scripts or extract logs; notify via **EventBridge**, SNS, SQS

## Health checks
- **EC2 status checks**, **ELB health checks**, **custom** (`set-instance-health`)
- Unhealthy instances are **terminated and replaced, never rebooted**

## Troubleshooting & metrics
- "Instances already running, launching failed" → hit **MaximumCapacity**
- Launch failures → deleted **security group** or **key pair**
- Failing to launch for **24 h** → **administrative suspension** of processes
- Group metrics (GroupDesiredCapacity, GroupInServiceInstances…) every 1 min – **opt-in**

## AWS Auto Scaling (scaling plans)
- One place to scale ASGs, Spot Fleets, ECS services, DynamoDB RCU / WCU, Aurora replicas
- Dynamic plans: availability 40% / balance 50% / cost 70% utilization; plus predictive

> Exam tip: unhealthy instance keeps getting replaced instead of fixed → ASG never reboots; use a lifecycle hook to troubleshoot
