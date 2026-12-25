# AWS Health

## Two views
- **Service History:** all Regions and services, daily history, RSS feed
- **Your Account** (formerly Personal Health Dashboard):
  - Global, personalized alerts + remediation for events hitting **your** resources
  - e.g. EC2 scheduled retirement, exposed access keys
  - Can aggregate a whole **Organization**

## Automation
- Account and public events go to **EventBridge** → Lambda / SNS
