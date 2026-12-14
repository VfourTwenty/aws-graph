# CloudWatch Alarms

## Basics
- States: **OK**, **INSUFFICIENT_DATA**, **ALARM**
- **Period** in seconds; high-resolution metrics: 10 s, 30 s or multiples of 60 s
- On a metric, a **Logs metric filter**, or an **anomaly detection** band

## Targets
- **EC2**: stop, terminate, reboot, **recover**
- **Auto Scaling** action
- **SNS** notification (then anything)
- **EC2 recovery** (`StatusCheckFailed_System`): same private / public / Elastic IP, metadata, placement group

## Composite alarms
- Combine other alarms with **AND / OR** – reduces alarm noise

## Good to know
- Test with `aws cloudwatch set-alarm-state --state-value ALARM`
- **Service Quotas** alarms warn before you hit a quota (e.g. Lambda concurrency)
- Alternative: **Trusted Advisor** service-limit checks publish to CloudWatch (~50 checks)

> Exam tip: test notifications without breaking anything → `set-alarm-state`
