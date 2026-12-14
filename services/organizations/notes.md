# Organizations

## Structure
- Global service: **management account** + member accounts in **OUs**
- An account belongs to one organization; account-creation API

## Consolidated billing
- One payment, **volume discounts**
- Shared Reserved Instances / Savings Plans (sharing on in both accounts)

## SCPs
- Restrict users / roles in **member accounts** – never the management account
- Need an **explicit allow** all the way down the OU path

## Other
- **Tag policies**
- `aws:PrincipalOrgID` condition in resource policies
