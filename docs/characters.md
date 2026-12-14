# Character guide

One anime character per service. Each one's look encodes a few key facts about the service, so the picture works as a memory aid: S3-chan's keychain has an hourglass and an ice crystal because lifecycle rules move objects to Glacier.

**Style anchor:** S3-chan (`services/s3/character/`). Attach her as the style reference when you restyle.

## Rules

- Original characters only: no existing characters, mascots, real people, or fan art of them. Don't use images of famous characters as references; describe the vibe in words.
- Young adults in everyday or work outfits.
- No text or logos except short labels the design needs, like "S3" on a backpack: service names as text are fine.
- Never the official AWS logo (the "aws" wordmark with the smile arrow), and don't paste in the official service icons. A motif inspired by an icon and drawn into the art is fine (Macie-chan's butterfly, Detective-chan's magnifying glass). The logo is Amazon's trademark and would make the art look like official AWS branding.
- Full body, head to toe, on a **solid pure black background**, with nothing cut off (see FRAMING below). The cutout script removes the black.
- Name: `<Service>-chan` for girls, `<Service>-kun` for boys.

## Look

Thin, slightly sketchy black lineart with tapered strokes. Flat soft cel shading with one shadow tone. White zigzag-edged highlight streaks in the hair. Large eyes with simple round highlights, light blush. A soft, slightly desaturated, hand-colored webcomic feel.

## Colors

Use the exact color of the service's official AWS icon (`icon.color` in its `service.json`), plus white and charcoal. An extra accent is fine if it can't be mistaken for another category's color.

| Icon color | Hex | Services | Shared motif |
|---|---|---|---|
| Storage green | `#7AA116` | S3, Glacier, EBS, EFS, FSx, Backup, Storage Gateway | urban courier / archivist: bags, cases, keychains |
| Security red | `#DD344C` | IAM, KMS, WAF, Shield, GuardDuty, Secrets Manager, ACM, Cognito | guard / knight elements: shields, gauntlets, seals |
| Management pink | `#E7157B` | CloudWatch, CloudTrail, Config, Systems Manager, CloudFormation, Organizations | observer / commander gear: headset, clipboards |
| App integration pink | `#E7157B` | SNS, SQS, EventBridge, Step Functions | postal / messenger: envelopes, letters |
| Networking purple | `#8C4FFF` | VPC, Route 53, CloudFront, ELB, Transit Gateway, Global Accelerator | each needs its own silhouette |
| Analytics purple | `#8C4FFF` | Athena, Firehose, Kinesis, OpenSearch | data scientist |
| Compute orange | `#ED7100` | EC2, Lambda, Auto Scaling, ECS, EKS, ECR, Beanstalk | engineer / athlete: gloves, engines, tools |
| Database orchid | `#C925D1` | RDS, Aurora, DynamoDB, ElastiCache | librarian / scholar: catalog cards, index tabs |
| Migration teal | `#01A88D` | DataSync | |

Several groups share pink and purple, so the motif and silhouette have to carry the difference. Identity should read at a glance; props grounded and modern; symbols not drawn too literally.

## Planning a character

1. Personality in one line.
2. Pose in one line.
3. 3–5 facts → visible details (these become `traits` in `character.json`). Subtle beats literal.

## Workflow that works well

This is how the current characters were made. Other tools are fine; say which you used in the PR.

1. **Generate the character** (I use ChatGPT) from a long, detailed description that starts with the FRAMING block below. It keeps props and small details well.
2. **Restyle if needed** (I use Google Flow): attach your image plus S3-chan as the style reference, with the restyle prompt below. Small fixes afterwards: "keep everything exactly the same, only change X".
3. Cut out, optionally add a mask ([masks.md](masks.md)), and write `character.json` as in [CONTRIBUTING.md](../CONTRIBUTING.md#add-a-character).

### FRAMING block (put it in the first prompt word for word)

> FRAMING (strict): the entire character AND every object, prop, cable, hair strand and floating element must fit completely inside the image with clear empty black margin on all four sides (at least 8% of the image on each side). Nothing touches or crosses any edge of the image. Zoom out if needed: it is better for the character to be smaller than for anything to be cut off.

If something gets cut anyway, `fadeTop` in `character.json` softens the top edge.

### Restyle prompt

```
The FIRST image is my character: keep her exactly as she is (identity, face, hairstyle, pose, outfit, colors, every prop and detail, any text labels, and the composition with black margin around her). The SECOND image is an ART STYLE reference only.
Redraw the first image in the art style of the second: thin, slightly sketchy black lineart with tapered strokes, flat soft cel shading with one shadow tone, white zigzag-edged hair highlight streaks, large eyes with simple round highlights and a light blush, soft hand-colored webcomic feel.
Do not copy the character, outfit, colors or pose of the second image. Keep the whole character and every object fully inside the frame with black margin on all sides; nothing cut off. Everything outside her outline is solid pure black. No new text, logos or watermark.
```

For male characters swap her → him. If the eyes are covered (a visor), replace the eye line with "simple soft highlights on the visor glass".

If you attach a pose reference, add a line like "use the pose only; do not copy the character, face, hair, outfit or colors".
