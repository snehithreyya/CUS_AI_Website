#!/usr/bin/env python3
"""Shrink assets/og/*.png ~5x by reducing them to a 256-colour palette (Pillow).

The share cards are flat colour + text, so the result is visually identical.
Run after make-share-images.mjs:  python3 scripts/optimize-share-images.py
"""
import pathlib
from PIL import Image

root = pathlib.Path(__file__).resolve().parent.parent
for p in sorted((root / "assets" / "og").glob("*.png")):
    before = p.stat().st_size
    im = Image.open(p)
    if im.mode == "P":
        continue  # already optimized
    q = im.convert("RGB").quantize(colors=256, method=Image.Quantize.MEDIANCUT,
                                   dither=Image.Dither.FLOYDSTEINBERG)
    q.save(p, "PNG", optimize=True)
    print(f"{p.relative_to(root)}: {before // 1024} KB -> {p.stat().st_size // 1024} KB")
