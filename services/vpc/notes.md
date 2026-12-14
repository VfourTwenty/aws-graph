# VPC

## Basics
- Isolated private network in **one Region**
- Max **5 VPCs per Region** (soft limit)
- Up to **5 CIDRs** per VPC
  - Size **/28 – /16**, private ranges only
  - A CIDR can't be modified → add a **secondary CIDR**

## Building blocks
- **Subnets** – one per AZ each
- **Route tables**, **Internet Gateway**, **NAT Gateway**
- **Security groups** (instance, stateful) + **NACLs** (subnet, stateless)
- DNS attributes: `enableDnsSupport`, `enableDnsHostnames`
- **Block Public Access**, **Flow Logs**
