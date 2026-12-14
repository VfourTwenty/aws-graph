# STS

## Basics
- **Security Token Service** – limited, **temporary** credentials (15 min – 1 h, then refresh)
- **AssumeRole** – a role in your account or **cross-account**
- **AssumeRoleWithSAML** – for SAML-federated users
- **AssumeRoleWithWebIdentity** – for IdP logins (Google, Facebook, OIDC) – AWS recommends **Cognito** instead
- **GetSessionToken** – for **MFA**-protected calls (user or root)

## Cross-account access
- Target account: create a role + **trust policy** naming the allowed principals
- Source account: grant the users permission to assume that role
- User calls **AssumeRole** → gets the role's credentials → accesses the resources

> Exam tip: cross-account access → **STS AssumeRole**; MFA-protected API calls → **GetSessionToken**
