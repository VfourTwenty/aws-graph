# ECR

## Basics
- Private (and public) **Docker / OCI image registry**, organized in **repositories**
- **ECS** and **EKS** pull images from it
  - ECS: via the EC2 instance profile or the task execution role
- Access controlled with **IAM**

## Features
- **Image scanning:** basic, or **enhanced** with Amazon Inspector
- **Tag immutability** per repository (default mutable) – tags can't be overwritten
- **Lifecycle policies:** expire or archive old / untagged images (within 24 h of matching)
