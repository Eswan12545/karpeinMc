"""Build the KarpeinMC logo crop and looping winter GIF from the supplied art."""
from pathlib import Path
import math
import random

from PIL import Image, ImageDraw

ASSETS = Path(__file__).parent / "assets"
SOURCE = ASSETS / "karpeinmc-original.jpg"
ASSETS.mkdir(parents=True, exist_ok=True)

original = Image.open(SOURCE).convert("RGB")
width, height = original.size
# Keep the wordmark, snow roof, and enough edge glow to read as a banner logo.
logo = original.crop((int(width * .035), int(height * .47), int(width * .98), int(height * .72)))
logo.save(ASSETS / "karpeinmc-logo.png", optimize=True)

base = original.resize((512, 512), Image.Resampling.LANCZOS).convert("RGBA")
frames = []
lights = [(.48, .09, 0.0), (.33, .17, .8), (.68, .17, 1.7), (.28, .24, 2.2),
          (.72, .25, .4), (.40, .31, 1.4), (.59, .33, 2.8), (.36, .40, .5),
          (.64, .42, 1.9), (.29, .52, 2.4), (.72, .55, .8), (.39, .65, 1.1),
          (.61, .68, 2.5)]
snow = [(random.Random(i * 31 + 9).random(), random.Random(i * 47 + 5).random(), 1 + i % 2)
        for i in range(22)]

for frame_index in range(18):
    frame = base.copy()
    overlay = Image.new("RGBA", frame.size, (0, 0, 0, 0))
    draw = ImageDraw.Draw(overlay, "RGBA")
    phase = frame_index * (math.tau / 18)
    # Gentle glints across the existing star and string lights.
    for x, y, offset in lights:
        pulse = (math.sin(phase + offset) + 1) / 2
        radius = 1.8 + pulse * 2.0
        alpha = int(18 + pulse * 68)
        cx, cy = int(x * 512), int(y * 512)
        draw.ellipse((cx-radius, cy-radius, cx+radius, cy+radius),
                     fill=(255, 239, 162, alpha))
        if pulse > .82:
            draw.line((cx-radius*2, cy, cx+radius*2, cy), fill=(255, 247, 204, alpha), width=1)
            draw.line((cx, cy-radius*2, cx, cy+radius*2), fill=(255, 247, 204, alpha), width=1)
    # Sparse falling snow, kept light so the logo remains legible.
    for x, start_y, size in snow:
        cx = int((x * 512 + math.sin(phase + x * 8) * 5) % 512)
        cy = int((start_y * 512 + frame_index * (2 + size)) % 512)
        draw.ellipse((cx, cy, cx + size, cy + size), fill=(236, 249, 255, 150))
    frame = Image.alpha_composite(frame, overlay)
    frames.append(frame.convert("RGB").quantize(colors=128, method=Image.Quantize.MEDIANCUT))

frames[0].save(ASSETS / "karpeinmc-winter.gif", save_all=True,
               append_images=frames[1:], duration=90, loop=0, optimize=True, disposal=2)
