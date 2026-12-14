# EC2

## Instances
- **Change instance type:** stop → change → start (EBS-backed only)
- **Hibernate:** RAM saved to the encrypted root EBS; RAM < 150 GB, max 60 days

## Placement groups
- **Cluster** – packed in one AZ, low latency
- **Spread** – max 7 per AZ
- **Partition** – 7 partitions per AZ, 100s of instances (Kafka, Cassandra)
- **Precision time**

## Monitoring
- Basic metrics **5 min**, detailed **1 min**
- **RAM / disk** need the CloudWatch agent

## Status checks
- **System** → fix with stop / start (new host)
- **Instance** → fix with reboot
- **Attached EBS**
- CloudWatch **recover** action keeps the same IPs

## SSH troubleshooting
- Timeout → security group / NACL / route / public IP
- `.pem` file needs permissions `400`
- **EC2 Instance Connect** (60-s key); **EIC Endpoint** for private instances
