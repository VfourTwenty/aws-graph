"""Cut the pure-black background out of a character image and crop it.
Usage: python3 scripts/art/cutout.py services/s3/character/src/full-src.png services/s3/character/full.webp
Flood-fills from the image edges through near-black pixels (max channel <= 22),
so dark pixels inside the character (lineart, charcoal clothes) are kept.
Large enclosed black areas (> 1500 px, e.g. inside cable loops) are cleared too.
Optional 3rd arg, JSON: {"THR":4, "ENCLOSED":false, "SEED_BOTTOM":false}
  THR = background luminance limit (default 22; lower it for near-black clothes),
  ENCLOSED = clear big enclosed black areas (default true),
  SEED_BOTTOM = flood from the bottom edge too (default true; false for busts cut at the waist)."""
import json
import sys
from collections import deque
import numpy as np
from PIL import Image, ImageFilter

src, dst = sys.argv[1], sys.argv[2]
OPT = json.loads(sys.argv[3]) if len(sys.argv) > 3 else {}
THR = OPT.get('THR', 22)
im = Image.open(src).convert('RGB'); a = np.array(im).astype(int); H, W, _ = a.shape
lum = a.max(2); bg = np.zeros((H, W), bool)
q = deque([(y, x) for x in range(W) for y in ((0, H - 1) if OPT.get('SEED_BOTTOM', True) else (0,))] + [(y, x) for y in range(H) for x in (0, W - 1)])
while q:
    y, x = q.popleft()
    if bg[y, x] or lum[y, x] > THR: continue
    bg[y, x] = True
    for yy, xx in ((y - 1, x), (y + 1, x), (y, x - 1), (y, x + 1)):
        if 0 <= yy < H and 0 <= xx < W and not bg[yy, xx]: q.append((yy, xx))
# Also clear big near-black areas fully enclosed by the character (e.g. inside cable loops).
# Small dark components (lineart, pupils, shadows) are kept.
from scipy import ndimage
dark = (lum <= THR) & ~bg
lab, n = ndimage.label(dark)
if n and OPT.get('ENCLOSED', True):
    sizes = ndimage.sum(dark, lab, range(1, n + 1))
    big = np.isin(lab, np.nonzero(sizes > 1500)[0] + 1)
    bg |= big
alpha = np.array(Image.fromarray((~bg).astype(np.uint8) * 255).filter(ImageFilter.GaussianBlur(0.8)))
out = Image.fromarray(np.dstack([a.astype(np.uint8), alpha]), 'RGBA')
bb = out.getbbox(); m = 10
out = out.crop((max(bb[0] - m, 0), max(bb[1] - m, 0), min(bb[2] + m, W), min(bb[3] + m, H)))
if dst.lower().endswith('.webp'): out.save(dst, 'WEBP', quality=90, method=6)   # lossy color, lossless alpha
else: out.save(dst, optimize=True)
print('saved', dst, out.size)
