# Contributing

Thanks for helping! Keep each pull request to **one service or one character**: it is easier to review, and two PRs never touch the same files.

## Start with an issue

Every service and every character gets its own issue, so nobody works on the same thing twice:

1. Check the [tracker](../../issues?q=is%3Aissue+label%3Atracker) (pinned in Issues): it lists every service, its art and any open issue for it. Then look for an open issue for it ([art](../../issues?q=is%3Aissue+label%3Aart), [new service](../../issues?q=is%3Aissue+label%3A%22new+service%22)). If there is one, comment that you're taking it.
2. Otherwise open one with the **New art**, **New service** or **Fix or improve** form.
3. Your PR closes it: put `Closes #<number>` at the top of the PR description. If it only does part of the issue (for example the full-body art, with the bust still to come), write `Refs #<number>` instead: the PR is linked and the issue stays open.

Small fixes (a typo, a broken link) can skip the issue.

Before opening a PR:

```sh
npm install
npm run validate   # must pass, CI runs the same check
npm run dev        # look at it: graph, side panel (click the node), service page (↗)
```

## Fix or extend a service

Everything is in `services/<slug>/`. The format is in [docs/data-format.md](docs/data-format.md).

- **Description:** one line, the thing you would want to remember.
- **Links:** written in the *source* service's `service.json` and read as a sentence: `<this service> <label> <target>`, e.g. S3 → `"sends all events to (advanced filtering, archive & replay)"` → EventBridge. If the relationship is really "B does something to A", put it in B's file.
- **Notes (`notes.md`):** short bullets, `**bold**` for numbers and keywords, `##` sections. Write in your own words. Don't paste text, slides or diagrams from courses, books or blogs.
- **Facts need a source.** Link the AWS documentation page in the PR description.

## Add a service

1. Create `services/<slug>/` where `<slug>` is the name in lowercase with `-` for anything else (`Route 53` → `route-53`). Validation checks this, because the slug is the page URL.
2. Add `service.json` (copy one from a similar service). Pick the category from `categories.json`; set `exams` to the exams it is in scope for, or `[]`.
3. Add its icon from the [AWS Architecture Icons](https://aws.amazon.com/architecture/icons/) package to `icons/`, unmodified, named like the others (`<slug>.svg`). Use the icon's own color as `icon.color`.
4. Add a few links in both directions (in this service's file, and in the files of services that act on it).
5. Optional: `notes.md`.

To add a new exam, add it to `exams.json` and tag the services.

## Add a character

Read the [character guide](docs/characters.md) first: the art should look like it belongs with the others, and its details should mean something.

1. Generate the image (full body, pure black background, nothing cut off at the edges).
2. Put the original in `services/<slug>/character/src/full-src.png`. This folder is gitignored: originals stay on your machine.
3. Cut out the background (needs Python with `pip install -r scripts/art/requirements.txt`):
   ```sh
   python3 scripts/art/cutout.py services/<slug>/character/src/full-src.png services/<slug>/character/full.webp
   ```
4. **Mask: optional.** Submit without one (the character floats and breathes, nothing sways), or make one with the script, by hand, or with an AI assistant: all in [docs/masks.md](docs/masks.md).
5. Write `character/character.json`: name (`<Service>-chan` / `<Service>-kun`), accent color, the animation settings, and the **traits**, each one a visible detail and the fact it stands for.
6. Optional: a second pose for the side panel as `bust.webp` (+ `bust-mask.webp`).

In the PR, tick whether it comes **with or without a mask** (a check fails until one is ticked) and say which tools you used to make the art. By submitting art you confirm you have the right to license it under CC BY 4.0. Characters must be original: no existing characters, mascots or real people, and no official AWS logo (service names as text are fine). Characters are young adults in everyday or work outfits.

## Code

`src/config.js` has every tunable number (motion, colors, sizes, camera). The modules:

| File | What it does |
|---|---|
| `main.js` | loads the data, wires the modules, selection, URL hash, keyboard |
| `model.js` | `services.json` → nodes, links, lookups |
| `state.js` | shared UI state, filter helpers, safe localStorage |
| `graph.js` | the 3D graph, highlight animation, ambient web, drift, camera |
| `panel.js` / `page.js` | side panel / service page |
| `content.js` | HTML shared by both (header, traits, relations, notes) |
| `filters.js` / `search.js` | filter panel / search pill |
| `character.js` + `shaders.js` | the animated character canvas, all GLSL |
| `layout.js` | resizable panel and page splits |
| `markdown.js` | the small notes renderer |

Keep it dependency-light: no framework, one bundle built with esbuild.

By contributing you agree that code is licensed under MIT and content under CC BY 4.0 (see the README).
