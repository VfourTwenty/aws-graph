# Cognito

## Identity pools (federated identities)
- Give **web / mobile app users** direct, **temporary AWS credentials**
- Log in with a federated IdP (Cognito User Pools, Google, Facebook, SAML, OpenID…) **or stay anonymous**
- The pool verifies the token, gets credentials from **STS**, and maps users to a **pre-defined IAM role**
- Example: users upload to **S3** with Facebook Login, no backend in between
- Preferred over raw Web Identity Federation (`AssumeRoleWithWebIdentity`)

> Exam tip: mobile / web users (social login or guests) need direct access to AWS → **Cognito identity pools**
