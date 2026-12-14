# RAM

## Basics
- Share resources you own with other accounts or your **Organization**
- Avoids duplicating resources

## VPC subnet sharing
- Same **Organization** only
- Can't share **security groups** or the **default VPC**
- Each account manages only its own resources
- Resources talk over **private IPs** and can reference each other's SGs

## Also shareable
- Transit Gateway, Route 53 Resolver rules, License Manager configurations
