#!/usr/bin/env python3
import sys
from pathlib import Path

try:
    from PIL import Image, ImageChops
except ImportError:
    sys.exit("diff-shots: Pillow is missing (python3 -m pip install pillow)")

args = sys.argv[1:]
before, after = Path(args[0]), Path(args[1])
out = Path(args[args.index("--out") + 1]) if "--out" in args else after.parent / (after.name + "-diff")
out.mkdir(parents=True, exist_ok=True)


def pad(im, size):
    if im.size == size:
        return im
    canvas = Image.new("RGB", size, (255, 0, 255))
    canvas.paste(im)
    return canvas


shots = sorted(before.glob("*.png"))
changed = 0
for b in shots:
    a = after / b.name
    if not a.exists():
        print(f"MISSING {b.name}")
        changed += 1
        continue
    ib, ia = Image.open(b).convert("RGB"), Image.open(a).convert("RGB")
    note = "" if ib.size == ia.size else f" size {ib.size} -> {ia.size}"
    w, h = max(ib.width, ia.width), max(ib.height, ia.height)
    ib, ia = pad(ib, (w, h)), pad(ia, (w, h))
    mask = ImageChops.difference(ib, ia).convert("L").point(lambda v: 255 if v > 16 else 0)
    box = mask.getbbox()
    if not box:
        continue
    changed += 1
    px = sum(1 for v in mask.getdata() if v)
    overlay = ia.copy()
    overlay.paste((255, 0, 0), mask=mask)
    overlay.save(out / b.name.replace(".png", "-diff.png"))
    print(f"CHANGED {b.name} {px}px in box {box}{note}")
for a in sorted(after.glob("*.png")):
    if not (before / a.name).exists():
        print(f"NEW {a.name}")
        changed += 1
print(f"{changed} of {len(shots)} screenshots differ -> {out}")
sys.exit(1 if changed else 0)
