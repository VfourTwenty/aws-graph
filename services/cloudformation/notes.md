# CloudFormation

## Basics
- **Declarative** infrastructure as code in **YAML or JSON**; creates resources in the right order
- Templates are uploaded to **S3**; you can't edit one – upload a new version
- Deleting a stack deletes everything it created; resources are **tagged with the stack** (cost tracking); stack tags propagate
- Deploy from the console, Infrastructure Composer, or the CLI (`create-stack`)

## Template sections
- **Resources** (the only mandatory one) – 700+ types like `AWS::EC2::Instance`
- **Parameters** – typed inputs (incl. AWS-specific types, SSM parameters), `AllowedValues`, `NoEcho`; `!Ref`
- **Pseudo parameters** – `AWS::AccountId`, `AWS::Region`, `AWS::StackName`, `AWS::NoValue`…
- **Mappings** – fixed values (e.g. Region → AMI ID), `!FindInMap`
- **Outputs** – **export** for other stacks (`Fn::ImportValue`); a stack with imported exports **can't be deleted**
- **Conditions** – `Fn::And / Equals / If / Not / Or`
- Functions: `Ref` (parameter value or physical ID), `GetAtt`, `Join`, `Sub`, `Base64` (UserData), `ForEach`…
- **DependsOn** – explicit ordering (implicit with `!Ref` / `!GetAtt`)

## Safety
- **Rollbacks**: failed create rolls back by default (`--on-failure ROLLBACK | DO_NOTHING | DELETE`); failed update rolls back; failed rollback → fix, then **ContinueUpdateRollback**
- **Service role** – CloudFormation acts with its own role; the user needs **`iam:PassRole`** (least privilege)
- **Capabilities**: `CAPABILITY_IAM` / `CAPABILITY_NAMED_IAM` for IAM resources, `CAPABILITY_AUTO_EXPAND` for macros / nested stacks; else **InsufficientCapabilitiesException**
- **DeletionPolicy**: Delete (default, fails on a non-empty bucket), **Retain**, **Snapshot** (EBS, RDS, ElastiCache, Redshift, Neptune, DocumentDB)
- **UpdateReplacePolicy** – same options, for resources **replaced during an update**
- **Stack policy** (JSON) – once set, every resource is protected from updates unless explicitly allowed
- **Termination protection** – blocks stack deletion

> Exam tip: removing a resource or deleting the stack → **DeletionPolicy**; resource replaced by an update → **UpdateReplacePolicy**

## Extending
- **Custom resources** – `Custom::Name`, backed by **Lambda** or SNS via a **ServiceToken** (same Region); e.g. empty a bucket before delete
- **Dynamic references** – `{{resolve:ssm:…}}`, `{{resolve:ssm-secure:…}}`, `{{resolve:secretsmanager:…}}`
- RDS passwords: `ManageMasterUserPassword` (RDS manages secret + rotation) or a Secrets Manager secret + dynamic reference + `SecretTargetAttachment`

## EC2 bootstrapping
- UserData through `Fn::Base64`; log in `/var/log/cloud-init-output.log`
- Helper scripts: **cfn-init** (reads `AWS::CloudFormation::Init` metadata: packages → groups → users → sources → files → commands → services; log `/var/log/cfn-init.log`), **cfn-signal**, cfn-get-metadata, cfn-hup
- **cfn-signal** after cfn-init + a **WaitCondition** or **CreationPolicy** (Count for several signals)
- No signal received? Helper scripts on the AMI, check the logs (disable rollback to look), **internet access** (NAT / IGW)

## Multi-stack & multi-account
- **Nested stacks** – reusable components, always update through the **root** stack
- **Cross stacks** – different lifecycles, shared values via exports
- **StackSets** – one template to many **accounts and Regions** (admin account → stack instances)
  - Self-managed roles (`AWSCloudFormationStackSetAdministrationRole` / `ExecutionRole`) or **service-managed** with Organizations (trusted access, automatic deployment to new accounts, delegated admin)
- **Drift detection** – finds manual changes; works on StackSets too (only changes made outside CloudFormation)

## Troubleshooting
- **DELETE_FAILED**: non-empty S3 bucket, security group still used by instances → custom resource or `Retain`
- **UPDATE_ROLLBACK_FAILED**: manual changes, permissions, ASG missing signals → fix, then ContinueUpdateRollback
- **StackSet instance OUTDATED**: target-account permissions, non-unique global names, missing trust, quotas
- Works in one Region but not another: **AMI IDs**, hardcoded ARNs, service availability, unique names

## ASG updates (UpdatePolicy)
- **AutoScalingRollingUpdate** – batches: `MaxBatchSize`, `MinInstancesInService`, `PauseTime`, `WaitOnResourceSignals`
- **AutoScalingReplacingUpdate** – new ASG (`WillReplace`); on failure the new ASG is deleted, the old one stays
