# AWS Graph

![AWS Graph demo: the 3D service graph slowly drifting, with service names and connections](docs/demo.gif)

A 3D map of AWS services and how they connect + anime character/scenes that embody key service properties. Click a service to see what it sends to, receives from and depends on, with short study notes, the exams it is on, and an animated character whose look encodes a few key facts about it.

It started as my study aid for the **AWS Certified CloudOps Engineer – Associate (SOA-C03)** exam, so that is where the coverage is today: ~90 services, every one tagged `soa-c03`. The graph itself is not limited to one exam. Services carry exam tags, the Tags section of the filter panel switches between "All services" and a single exam, and services from other exams (or no exam) are welcome.

**Live site:** https://vfourtwenty.github.io/aws-graph/ · **Tracker:** [services & art](https://github.com/VfourTwenty/aws-graph/issues/1)

## Using it

- Click a service to highlight its connections (orange = it acts on others, blue = others act on it). Hover a line to read it.
- The ↗ button next to the name opens the service page: full-body character, a focused map of its connections, and the notes.
- Drag to rotate, scroll to zoom, **Shift + scroll** (or Shift + drag with the mouse wheel pressed) to slide the view like a canvas.
- `/` or Ctrl/Cmd+K searches, the funnel button filters by tag and category, Esc goes back.
- Links are shareable: `#s3` selects S3, `#about-s3` opens its page.

## Run it locally

Needs Node 20+.

```sh
npm install
npm run dev        # http://localhost:8000, rebuilds when you save
npm run validate   # checks every service folder
npm run build      # writes the static site to dist/
```

## How it is organized

```
categories.json            AWS categories (name, color)
exams.json                 exams a service can be tagged with
services/<slug>/
  service.json             name, category, exams, one-line description, icon, links to other services
  notes.md                 study notes (optional)
  character/               the service's character (optional)
    character.json         name, accent color, traits, animation settings
    full.webp, full-mask.webp   (mask optional: makes hair and charms move)
    bust.webp, bust-mask.webp   (optional second pose for the side panel)
icons/                     AWS Architecture Icons (see icons/NOTICE.md)
src/                       the page: config.js holds every tunable number (motion, colors, sizes)
scripts/                   build, validate, and art/ (background cutout + sway mask tools)
docs/                      data format, character style guide, mask guide
```

Everything about one service lives in its own folder, so adding a service or a character never touches anyone else's files. Details: [docs/data-format.md](docs/data-format.md).

## Contributing

Character art is the part I most hope people will help with, and new services, links and note fixes are just as welcome. The [tracker](https://github.com/VfourTwenty/aws-graph/issues/1) (pinned in Issues) shows which services have art and which are taken. Start with [CONTRIBUTING.md](CONTRIBUTING.md) and the [character guide](docs/characters.md).

## Sources and credits

- **AWS documentation** is the reference for every fact in the notes, descriptions and links.
- **Stephane Maarek's AWS CloudOps Engineer Associate course** is what I am studying the exam with; the CloudOps coverage follows it. The notes are my own condensed summaries, not course material. Huge thanks to Stephane for the course.
- **Icons:** [AWS Architecture Icons](https://aws.amazon.com/architecture/icons/), used unmodified to label services. They belong to Amazon Web Services, Inc. See [icons/NOTICE.md](icons/NOTICE.md).
- **Character art is AI-generated.** I make the characters with ChatGPT image generation, use Google Flow for small fixes and restyling, then cut them out and animate them with the scripts in `scripts/art/`. Contributed art states its tools in the PR.
- Built with [3d-force-graph](https://github.com/vasturiano/3d-force-graph) and [three.js](https://threejs.org/).

This is a personal, unofficial study project. It is not affiliated with, endorsed by or sponsored by Amazon Web Services. AWS and the AWS service names are trademarks of Amazon.com, Inc. or its affiliates. Facts can go out of date: check the AWS docs before relying on them.

## License

- Code (`src/`, `scripts/`, config files): [MIT](LICENSE)
- Content (service data, notes, character art and character descriptions): [CC BY 4.0](LICENSE-CONTENT.md)
- AWS icons in `icons/`: not covered by either license, see [icons/NOTICE.md](icons/NOTICE.md)
