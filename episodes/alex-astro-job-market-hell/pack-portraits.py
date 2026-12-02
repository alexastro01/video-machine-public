"""Key the native dialogue busts and make matched mouth cels from their own artwork."""
import json
from pathlib import Path

from PIL import Image, ImageFilter
import numpy as np

ep = Path(__file__).resolve().parent
root = ep.parents[1]
sources = root / "output/imagegen" / ep.name
folder = root / "public/episodes" / ep.name / "portraits"
folder.mkdir(parents=True, exist_ok=True)
# Coordinates are in each OpenAI master. The sloped centerline follows the original mouth.
rig = {
    "portrait-question": (423, 315, 29.5, 11.8, -.27),
    "portrait-opus": (358.5, 329, 18, 9.2, -.09),
    "portrait-two": (444.5, 340.5, 23, 8.4, -.23),
}
manifest = {}
for pose, (cx, cy, half_width, half_open, slope) in rig.items():
    rgb = np.array(Image.open(sources / (pose + ".png")).convert("RGB")).astype("float64")
    rr, gg, bb = rgb.transpose(2, 0, 1)
    chroma = np.minimum(rr, bb) - gg
    matte = (chroma > 58) & (np.minimum(rr, bb) > 87) & (abs(rr - bb) < 105)
    alpha = Image.fromarray(np.where(matte, 0, 255).astype("uint8"))
    edge = np.asarray(alpha) > np.asarray(alpha.filter(ImageFilter.MinFilter(3)))
    fringe = edge & (chroma > 18)
    rgb[:, :, 0] = np.where(fringe, np.minimum(rr, gg * .65 + rr * .35 + 12), rr)
    rgb[:, :, 2] = np.where(fringe, np.minimum(bb, gg * .65 + bb * .35 + 12), bb)
    image = Image.fromarray(np.clip(rgb, 0, 255).astype("uint8")).convert("RGBA")
    image.putalpha(alpha)
    l, t, r, b = alpha.getbbox()
    image.crop((l, t, r, b)).save(folder / (pose + ".png"), optimize=True)
    # Warp only the mouth interior along its original angle. Eyes, cheeks, hair and outline
    # stay pixel-identical across cels, including the closed-mouth hold during the beat.
    x0, x1 = int(cx - half_width - 11), int(cx + half_width + 12)
    y0, y1 = int(cy - half_open * 2.6 - 12), int(cy + half_open * 2.6 + 13)
    yy, xx = np.mgrid[y0:y1, x0:x1]
    center = cy + (xx - cx) * slope
    dy = yy - center
    dist = abs(dy)
    xfade = np.clip((half_width + 7 - abs(xx - cx)) / 8, 0, 1)
    arc = np.sqrt(np.maximum(.012, 1 - np.minimum(1, ((xx - cx) / (half_width + 3)) ** 2)))
    opened = half_open * arc
    reach = opened + half_open * 1.4
    for name, amount in [("rest", .045), ("mid", .50)]:
        small = np.maximum(.48, opened * amount)
        inside = np.minimum(dist, small) * opened / small
        outer = np.maximum(0, dist - small) * (reach - opened) / (reach - small)
        mapped = np.where(dist < reach, inside + outer, dist)
        sy = yy + (np.sign(dy) * mapped - dy) * xfade
        low = np.floor(sy).astype(int)
        blend = (sy - low)[:, :, None]
        pixels = rgb[low, xx] * (1 - blend) + rgb[low + 1, xx] * blend
        Image.fromarray(np.round(pixels).astype("uint8")).save(folder / f"{pose}-{name}.png", optimize=True)
    manifest[pose] = {
        "width": r-l, "height": b-t,
        "mouth": {"x": x0-l, "y": y0-t, "width": x1-x0, "height": y1-y0},
    }
(ep / "portraits.json").write_text(json.dumps(manifest, indent=2) + "\n")
