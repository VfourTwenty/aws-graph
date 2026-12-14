# EKS

## When to use
- Managed **Kubernetes** – open source, cloud-agnostic
- Pick it to **migrate existing Kubernetes** (on-prem or another cloud)
- Alternative to ECS: same goal, different API
- **One cluster per Region**

## Node types
- **Managed node groups** – EKS-managed ASG, On-Demand or Spot
- **Self-managed nodes** – your ASG, EKS-optimized AMI
- **Fargate** – no nodes to manage

## Storage
- **StorageClass** + **CSI driver**
- EBS, **EFS** (works with Fargate), FSx for Lustre, FSx for NetApp ONTAP

## Logging & monitoring
- **Control plane logs** → CloudWatch Logs; choose types:
  - `api`, `audit`, `authenticator`, `controllerManager`, `scheduler`
- Node / pod logs via **Fluent Bit / Fluentd** (`/var/log/containers`)
- **Container Insights** dashboards

## Upgrades
- **Cluster Insights:** configuration + upgrade insights
- Order: review **Upgrade Insights** → update **control plane** → update **nodes**

## Scaling
- **Cluster Autoscaler** – ASG, same-size nodes
- **Karpenter** – right-sized compute in < 1 min
- **EKS Auto Mode** – AWS-managed Karpenter
