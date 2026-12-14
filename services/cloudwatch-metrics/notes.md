# CloudWatch Metrics

## Basics
- A metric for every AWS service, grouped in **namespaces**
- **Dimensions** = attributes (instance ID, environment…), up to **30** per metric
- **EC2**: every **5 min**, **detailed monitoring** every **1 min** (faster ASG scaling); **no memory metric** by default

## Custom metrics
- `PutMetricData` – RAM, disk space, logged-in users…
- **StorageResolution**: standard **60 s** or **high resolution** 1 / 5 / 10 / 30 s (costs more)
- Accepts data points up to **2 weeks in the past** and **2 hours in the future** – keep instance clocks right

## Anomaly detection
- ML builds a band of **expected values** from past data
- Alarm on the band instead of a static threshold; exclude periods from training

## More CloudWatch tools
- **Synthetics canaries** – Node.js / Python scripts in headless Chrome that test URLs and APIs on a schedule
  - Blueprints: heartbeat, API canary, broken links, visual monitoring, recorder, GUI workflow
  - In a VPC: needs DNS resolution + hostnames; reach CloudWatch via NAT or VPC endpoints
- **Container Insights** – ECS, Fargate, EKS, OpenShift metrics + logs, no sidecars; **Enhanced Visibility** for task / container level
- **Internet Monitor** – how internet issues affect your users; health events to EventBridge
- **Network Synthetic Monitor** – agentless ICMP / TCP probes to on-prem over **Direct Connect / VPN**

> Exam tip: memory / disk usage on EC2 → **custom metric** (CloudWatch agent)
