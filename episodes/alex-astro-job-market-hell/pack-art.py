"""Prepare native pixel layers from the saved OpenAI image masters."""
import hashlib
import json
import subprocess
import sys
from pathlib import Path

from PIL import Image, ImageDraw, ImageEnhance
import numpy as np

episode = Path(__file__).resolve().parent
root = episode.parents[1]
masters = root / "output/imagegen" / episode.name
art = root / "public/episodes" / episode.name / "art"
art.mkdir(parents=True, exist_ok=True)


def pixel_sprite(im, height, filename):
    rgb = np.asarray(im.convert("RGB")).astype("int16")
    r, g, b = rgb.transpose(2, 0, 1)
    key = (g > 95) & (g > r * 1.27) & (g > b * 1.23)
    # Despill the 1-pixel fringe left by the generated green matte.
    near = (g > r + 9) & (g > b + 9)
    rgb[:, :, 1] = np.where(near, np.minimum(g, np.maximum(r, b)), g)
    mask = Image.fromarray(np.where(key, 0, 255).astype("uint8")).copy()
    # The upper cast cells include a few pixels from the hair in the next row.
    # Keep the connected silhouette under the center of the character.
    foreground = np.argwhere(~key)
    center = np.median(foreground, axis=0)
    row, col = foreground[np.argmin(((foreground - center) ** 2).sum(axis=1))]
    ImageDraw.floodfill(mask, (int(col), int(row)), 128)
    clean = Image.fromarray(rgb.astype("uint8"), "RGB").convert("RGBA")
    clean.putalpha(mask.point(lambda v: 255 if v == 128 else 0))
    bounds = clean.getbbox()
    if bounds is None:
        raise ValueError(f"Empty silhouette for {filename}")
    clean = clean.crop(bounds)
    size = (round(clean.width * height / clean.height), height)
    clean = clean.resize(size, Image.Resampling.BOX)
    alpha = clean.getchannel("A").point(lambda v: 255 if v > 148 else 0)
    result = clean.convert("RGB").quantize(colors=36, dither=Image.Dither.NONE).convert("RGBA")
    result.putalpha(alpha)
    result.save(art / filename)


gate = Image.open(masters / "gate.png").convert("RGB").resize((270, 480), Image.Resampling.BOX)
gate = ImageEnhance.Brightness(gate).enhance(1.24)
gate.quantize(colors=48, dither=Image.Dither.NONE).save(art / "gate.png")
sheet = Image.open(masters / "cast.png")
cw, ch = sheet.width // 2, sheet.height // 2
names = ("alex-guard", "alex-two", "opus-explain", "opus-shrug")
for i, name in enumerate(names):
    col, row = i % 2, i // 2
    cell = sheet.crop((col * cw, row * ch, (col + 1) * cw, (row + 1) * ch))
    pixel_sprite(cell, 96, name + ".png")
pixel_sprite(Image.open(masters / "letter.png"), 19, "letter.png")
listening = Image.open(masters / "listening.png")
half = listening.width // 2
for i, name in enumerate(("alex-listen", "opus-listen")):
    pixel_sprite(listening.crop((i * half, 0, (i + 1) * half, listening.height)), 96, name + ".png")
subprocess.run([sys.executable, str(episode / "pack-portraits.py")], check=True)
manifest = {
    "provider": "OpenAI Images API", "model": "gpt-image-2",
    "inputs": [
        "public/episodes/alex-astro-instagram-algorithm-rpg/art/alex-quest-recoil.png",
        "public/episodes/alex-astro-instagram-algorithm-rpg/art/opus-quest-left.png",
        "output/imagegen/alex-astro-job-market-hell/cast.png",
        "public/episodes/alex-astro-instagram-algorithm-rpg/art/alex-payoff-portrait-talk.png",
        "public/episodes/alex-astro-instagram-algorithm-rpg/art/opus-payoff-portrait-talk.png",
    ],
    "masters": [
        {"file": str(p.relative_to(root)), "sha256": hashlib.sha256(p.read_bytes()).hexdigest(),
         "prompt": "art-direction/" + p.stem + ".txt", "quality": "medium" if p.stem == "letter" else "high"}
        for p in sorted(masters.glob("*.png"))
    ],
    "layers": {p.stem: list(Image.open(p).size) for p in sorted(art.glob("*.png"))},
    "dialoguePortraits": "portraits.json",
}
(episode / "art.json").write_text(json.dumps(manifest, indent=2) + "\n")
