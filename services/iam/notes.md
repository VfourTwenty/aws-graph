# IAM

## Basics
- **Users, groups, roles, policies** – global service
- **Roles** give temporary credentials (via **STS**) to EC2, Lambda, ECS tasks, other accounts, federated users

## Permission boundaries
- A managed policy that sets the **maximum** permissions of a **user or role** (not groups)
- Effective = boundary **∩** identity policy (an action outside the boundary is denied)
- With Organizations: **SCP ∩ boundary ∩ identity policy**
- Use cases: delegate admin tasks safely, let developers manage their own policies **without privilege escalation**, restrict one user

## Security tools
- **Credentials Report** – **account level**: every user and their credential status
- **Access Advisor** – **user level**: granted services and when they were **last accessed** → tighten policies
- **Access Analyzer** – resources shared outside your zone of trust
- **Policy Simulator** – test identity / resource policies, boundaries and SCPs **before** applying them

## Federation
- Users outside AWS assume a **temporary role** – no IAM users needed
- **SAML 2.0** (Active Directory / ADFS) → console or CLI access
- **Custom identity broker** – only if the IdP isn't SAML 2.0 compatible; the broker picks the IAM policy
- **Cognito identity pools** – app users (social login, guests) get direct AWS access

> Exam tip: max permissions for one user / no privilege escalation → **permission boundary**; "which services did this user use?" → **Access Advisor**
