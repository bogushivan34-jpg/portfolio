#!/usr/bin/env python3
"""Draws the site's icons: favicon.svg, favicon-16/32, apple-touch-icon, icon-192/512.

The mark is Ivan's initials on the site's own black: the same square the header's name sits on, so the tab and the
home screen icon match the page. Re-run after changing the colour or the letters.

    python3 scripts/make-icons.py
"""

from __future__ import annotations

import os

try:
    from PIL import Image, ImageDraw, ImageFont
except ImportError:  # a machine without Pillow: what the script makes is already in the repository
    print("Pillow is not installed: the icons in public/ are kept as they are")
    raise SystemExit(0)

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
PUBLIC = os.path.join(ROOT, "public")
FONT = "/usr/share/fonts/truetype/dejavu/DejaVuSerif-Bold.ttf"
if not os.path.exists(FONT):  # the icons are in the repository already; a machine without this font keeps them
    print(f"no serif font at {FONT}: the icons in public/ are kept as they are")
    raise SystemExit(0)
INK = (17, 17, 17, 255)
PAPER = (255, 255, 255, 255)

SVG = """<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512">
  <rect width="512" height="512" rx="96" fill="#111111"/>
  <text x="256" y="256" text-anchor="middle" dominant-baseline="central"
        font-family="Georgia, 'Times New Roman', serif" font-size="300" font-weight="700" fill="#ffffff">IB</text>
</svg>
"""


def draw(size: int) -> Image.Image:
    image = Image.new("RGBA", (size, size), (0, 0, 0, 0))
    draw = ImageDraw.Draw(image)
    draw.rounded_rectangle((0, 0, size - 1, size - 1), radius=size * 0.19, fill=INK)
    # the serif initials, centred by the box the text actually takes
    font = ImageFont.truetype(FONT, int(size * 0.52))
    box = draw.textbbox((0, 0), "IB", font=font)
    width = box[2] - box[0]
    height = box[3] - box[1]
    draw.text(((size - width) / 2 - box[0], (size - height) / 2 - box[1]), "IB", font=font, fill=PAPER)
    return image


def main() -> None:
    with open(os.path.join(PUBLIC, "favicon.svg"), "w", encoding="utf-8") as fh:
        fh.write(SVG)

    for name, size in (
        ("favicon-16x16.png", 16),
        ("favicon-32x32.png", 32),
        ("apple-touch-icon.png", 180),
        ("icon-192.png", 192),
        ("icon-512.png", 512),
    ):
        image = draw(size)
        if name == "apple-touch-icon.png":
            # iOS puts its own rounded corners on the icon and shows black around a transparent one
            background = Image.new("RGB", (size, size), (255, 255, 255))
            background.paste(image, (0, 0), image)
            background.save(os.path.join(PUBLIC, name))
        else:
            image.save(os.path.join(PUBLIC, name))
    print("icons: favicon.svg + 5 PNGs")


if __name__ == "__main__":
    main()
