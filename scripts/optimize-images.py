#!/usr/bin/env python3
"""Makes every picture in public/images smaller.

For each JPEG/PNG: a WebP copy at up to three widths (800, 1200, 1600 px, never wider than the original), plus a
manifest (data/images.json) the <Picture> component reads to build its srcset.

The originals stay: a browser without WebP falls back to them, and Open Graph cards are read from public/images by
Telegram and the other messengers, which do not all understand WebP. A page loads the WebP at the width its layout
needs, so a phone stops downloading the 1800 px file.

    python3 scripts/optimize-images.py          # after adding a picture; `npm run build` runs it first
"""

from __future__ import annotations

import json
import os
import sys

try:
    from PIL import Image
except ImportError:  # a machine without Pillow: what the script makes is already in the repository
    print("Pillow is not installed: the pictures in public/ are kept as they are")
    raise SystemExit(0)

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
IMAGES = os.path.join(ROOT, "public", "images")
WIDTHS = (800, 1200, 1600)
QUALITY = 80


def pictures() -> list[str]:
    found = []
    for base, _, names in os.walk(IMAGES):
        for name in names:
            if name.lower().endswith((".jpg", ".jpeg", ".png")):
                found.append(os.path.join(base, name))
    return sorted(found)


def main() -> int:
    manifest: dict[str, dict] = {}
    before = after = 0

    for file in pictures():
        rel = "/" + os.path.relpath(file, os.path.join(ROOT, "public")).replace(os.sep, "/")
        image = Image.open(file)
        width, height = image.size
        made: list[int] = []

        for target in WIDTHS:
            if target > width:
                continue
            out = file.rsplit(".", 1)[0] + f"-{target}.webp"
            copy = image.convert("RGB")
            copy.thumbnail((target, 100_000), Image.LANCZOS)
            copy.save(out, "WEBP", quality=QUALITY, method=6)
            made.append(target)
            after += os.path.getsize(out)

        # a picture narrower than the smallest width still gets a WebP copy at its own width
        if not made:
            out = file.rsplit(".", 1)[0] + f"-{width}.webp"
            image.convert("RGB").save(out, "WEBP", quality=QUALITY, method=6)
            made.append(width)
            after += os.path.getsize(out)

        # a wide picture also keeps a copy at its full width, for a screen that can show it whole
        if width > WIDTHS[0] and width not in made:
            out = file.rsplit(".", 1)[0] + f"-{width}.webp"
            image.convert("RGB").save(out, "WEBP", quality=QUALITY, method=6)
            made.append(width)
            after += os.path.getsize(out)

        manifest[rel] = {"width": width, "height": height, "variants": sorted(made)}
        before += os.path.getsize(file)

    os.makedirs(os.path.join(ROOT, "data"), exist_ok=True)
    with open(os.path.join(ROOT, "data", "images.json"), "w", encoding="utf-8") as fh:
        json.dump(manifest, fh, indent=2, ensure_ascii=False)
        fh.write("\n")

    print(f"images: {len(manifest)} pictures, {before / 1e6:.1f} MB of JPEG/PNG, {after / 1e6:.1f} MB of WebP copies")
    return 0


if __name__ == "__main__":
    sys.exit(main())
