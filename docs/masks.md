# Character masks

A mask is what makes a still character feel alive: hair and cables sway, keychains swing, glasses catch the light. It is **optional**. Without one the character still floats, breathes and has the dust particles; everything else stays still. So you can open a PR with just the art, and you or someone else can add the mask later.

## How it works

The mask is an image the same size as the character, black everywhere except where something should move. Each color channel drives one effect:

| Channel | Effect | Paint it on |
|---|---|---|
| **Red** | sway: slow side-to-side drift, stronger where the red is brighter | hair, loose cables, ribbons, scarf ends |
| **Green** | charms: swing like a pendulum from `pivotY`, or hover up and down if `charmMode` is `float` | keychains, tags, floating props |
| **Blue** | a glint band that sweeps across every ~9 s | glasses, a visor, a shiny badge |

Soft edges (a blurred gradient from bright to black) look much better than hard ones: brightness is how far a pixel moves.

In `character.json`, next to the mask:

- `pivotY`: the pixel row the charms hang from (the top of the keychain). `0` if there are none.
- `hairAmp`: sway strength, `1` is the default. Try `1.3`–`1.6` for long hair, `0.8` for short.
- `charmMode`: `swing` (default) or `float`.

Never put red on the face, hands or body: they would wobble. The face is the first thing that looks wrong.

## Option 1: no mask

Leave `mask` out of the view in `character.json`:

```json
"full": { "image": "full.webp", "pivotY": 0 }
```

Tick "Without mask" in the PR.

## Option 2: generate it with the script

`scripts/art/mkmask.py` finds the hair by color and builds the mask from a few numbers you measure on the cut-out image. Install once: `pip install -r scripts/art/requirements.txt`.

1. Open `full.webp` in any editor that shows the cursor position (Preview's inspector, GIMP, Photoshop, Figma, Krita). Write down:

   | Param | What | Example (S3-chan) |
   |---|---|---|
   | `HAIR_MODE` | color rule for the hair: `green`, `olive`, `lime`, `pale`, `violet`, `lavender`, `purple`, `red`, `orange`, `dark`, or `all` (everything except skin and white cloth) | `green` |
   | `HAIR_TOP` | row where the sway starts (top of the head) | `15` |
   | `HAIR_Y` | lowest row that can count as hair | `190` |
   | `FX`, `FY`, `FRX`, `FRY` | center and half-width/half-height of an ellipse over the face, kept still | `142, 135, 48, 34` |
   | `CB` | charm box `[x1, y1, x2, y2]`, or `[0,0,0,0]` | `[145, 436, 226, 528]` |
   | `GB` | glasses box `[x1, y1, x2, y2]`, or `[0,0,0,0]` | `[86, 112, 186, 150]` |

   Optional: `EXCL` (boxes to keep still, e.g. a collar the same color as the hair), `ROOT` `[x, y, start, length]` (sway grows with distance from the hair root, good for long flowing hair), `CB_FULL: true` (the whole charm box moves as one piece). All params are described at the top of `mkmask.py`.

   **When the hair and the clothes share a color** (dark hair and a dark coat, red streaks and a red lining), no color rule can tell them apart, and `EXCL` boxes cut straight through the hair. Use `HAIR_MODE: "all"` with `HAIR_AREA`: one or more polygons `[[x, y], …]` drawn around the hair; nothing outside them sways. Draw the outline loosely around the hair, but keep collars, shoulders and the neckline outside it. `services/kms/character/full-mask.json` is an example.

   **Glint on something other than glasses** (keys, a buckle, a badge): set `GB` around it and add `GB_METAL: true`, so only gold and silver pixels in the box catch the light, not the skin or gloves next to them.

2. Run it with `--preview`:

   ```sh
   python3 scripts/art/mkmask.py services/<slug>/character/full.webp services/<slug>/character/full-mask.webp \
     '{"HAIR_MODE":"green","HAIR_TOP":15,"HAIR_Y":190,"FX":142,"FY":135,"FRX":48,"FRY":34,"CB":[145,436,226,528],"GB":[86,112,186,150]}' --preview
   ```

   It writes the mask, saves your params as `full-mask.json` (commit it, so anyone can re-run or tweak them), and writes `full-mask-preview.png`: the character dimmed, with red/green/blue showing what will move. The preview is gitignored.

3. Check the preview: red only on hair and cables, nothing on the face or clothes; green only on the charms; blue on the glasses. Adjust and run again: to re-run from the saved file, pass the path instead of the JSON: `… full-mask.webp services/<slug>/character/full-mask.json --preview`.

4. Set `pivotY` (top of the charm box is a good start) and look at it moving with `npm run dev`. Tune `hairAmp` until it feels right.

Usually two to four rounds. Repeat with `bust` if the character has one.

## Option 3: paint it by hand

Some artists find this faster than measuring. In any editor with layers:

1. New image, **exactly the same size** as `full.webp`, filled with black.
2. Paint pure red (`#ff0000`) over the hair, pure green (`#00ff00`) over the charms, pure blue (`#0000ff`) over the glasses, each on its own layer set to **Add / Linear Dodge** so they combine. Use a soft brush; fade the red toward the hair roots.
3. Export as **PNG** (lossless), `full-mask.png`, and set `"mask": "full-mask.png"`. Don't export it as lossy WebP or JPG: compression noise makes still parts shimmer.

## Option 4: let an AI assistant do it

An assistant that can **run Python and look at images** can run the script, look at the preview and adjust the numbers for you (for example Claude in the desktop app with a folder connected, Claude Code, or any coding agent in your editor). Chat-only assistants that can't run code or see images won't manage it.

Point it at your clone of the repo and paste:

```
In this repo, build the sway mask for services/<slug>/character/full.webp.
Read docs/masks.md and the top of scripts/art/mkmask.py first.
1. Look at the image and pick HAIR_MODE from the hair color; estimate the face ellipse, hair limits, charm box and glasses box in pixels.
2. Run mkmask.py with --preview, then look at full-mask-preview.png.
3. Fix what's wrong (red on the face or clothes, hair missed, charms missed) and run again until only hair/cables are red,
   only charms green, only glasses blue. Keep full-mask.json with the final params.
4. Set pivotY (top of the charms) and a sensible hairAmp in character.json, then run npm run validate.
Tell me the final params and anything you couldn't get right.
```

Then check it moving yourself with `npm run dev`: the assistant can see the still preview, not the animation. In the PR, mention that the mask was made with an assistant.
