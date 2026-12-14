# Data format

`npm run validate` checks all of this and lists every problem with its file.

## `services/<slug>/service.json`

```json
{
  "name": "S3",
  "category": "storage",
  "exams": ["soa-c03"],
  "description": "Object storage with buckets in a Region.",
  "icon": { "file": "s3.svg", "kind": "service", "color": "#7AA116" },
  "links": [
    { "to": "eventbridge", "label": "sends all events to (advanced filtering, archive & replay)" }
  ]
}
```

| Field | Required | Notes |
|---|---|---|
| `name` | yes | Display name. The folder must be its slug: lowercase, anything else → `-` (`Route 53` → `route-53`). |
| `category` | yes | A key from `categories.json`. |
| `exams` | yes | Keys from `exams.json`, or `[]`. |
| `description` | yes | One line, shown under the name and in search. |
| `icon` | no | `file` in `icons/`; `kind` is `service` (colored square) or `resource` (drawn on white); `color` is the icon's color and becomes the node color. Without an icon the node uses the category color. |
| `links` | yes | Outgoing relations. `to` is the target's folder name. Read as a sentence: `<name> <label> <target>`. Use `[]` if none. A link to itself is allowed (e.g. an NLB forwarding to an ALB). |

Links are directional and live with their source, so each service file only describes what *that* service does. The graph merges all of them.

## `services/<slug>/notes.md`

Markdown subset: `##` and `###` headings, nested `-` lists (2-space indent), `> ` quotes, paragraphs, `**bold**`, `*italic*`, `` `code` ``, `[links](https://…)`. A first `# Title` line is skipped (the page already shows the name).

## `services/<slug>/character/character.json`

```json
{
  "name": "S3-chan",
  "accent": "#b5d35a",
  "full": { "image": "full.webp", "mask": "full-mask.webp", "pivotY": 418, "hairAmp": 1 },
  "bust": { "image": "bust.webp", "mask": "bust-mask.webp", "pivotY": 0, "hairAmp": 1.2, "charmMode": "float" },
  "traits": [
    { "detail": "Hourglass + ice crystal", "meaning": "lifecycle rules: Standard → IA → Glacier" }
  ]
}
```

| Field | Notes |
|---|---|
| `name` | `<Service>-chan` or `<Service>-kun`. |
| `accent` | Color of the trait labels and the card's particles. |
| `full` | Full-body view: the service page, and the side panel too if there is no `bust`. |
| `bust` | Optional second pose for the side panel. |
| `image` | WebP (or PNG) with transparency, next to `character.json`. |
| `mask` | Optional. Same pixel size as the image, lossless (WebP or PNG); R = hair/cable sway, G = charms, B = glasses glint. Without it the character only floats and breathes. See [masks.md](masks.md). |
| `pivotY` | Pixel row the hanging charms swing from (`0` if none). |
| `hairAmp` | Sway strength, 1 = default. |
| `charmMode` | `swing` (default, a pendulum around `pivotY`) or `float` (props hover up and down). |
| `fadeTop` | Optional, e.g. `0.06`: fades the top of art that the generator cut off. |
| `traits` | Visible `detail` → the `meaning` it encodes. Shown as "Reading S3-chan". |

`<view>-mask.json` next to a mask holds the `mkmask.py` params it was built with (written automatically), so it can be re-run.

`character/src/` is gitignored: keep your original generated images there.

## `categories.json`, `exams.json`

```json
{ "storage": { "name": "Storage", "short": "Storage", "color": "#7AA116" } }
{ "soa-c03": { "name": "AWS Certified CloudOps Engineer – Associate", "short": "CloudOps", "code": "SOA-C03", "url": "https://…" } }
```

Category order in the file is the order in the filter panel (and nodes of one category start next to each other in the layout).

## What the build produces

`npm run build` merges everything into `dist/data/services.json`, copies notes, art and icons with versioned URLs, and bundles `src/` into `dist/assets/`. GitHub Actions deploys `dist/` to Pages on every push to `main`.
