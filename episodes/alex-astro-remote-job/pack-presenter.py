"""Join the standing master to Alex's original speaking artwork at the jeans."""

import json
import shutil
from pathlib import Path

import numpy as np
from PIL import Image, ImageFilter


episode = Path(__file__).resolve().parent
root = episode.parents[1]
cast = episode.with_name("alex-astro-job-market-hell")
originals = root / "public/episodes" / cast.name / "portraits"
output = root / "public/episodes" / episode.name / "portraits"
output.mkdir(parents=True, exist_ok=True)
pose = "portrait-question"
torso = Image.open(originals / f"{pose}.png").convert("RGBA")
master = Image.open(root / "output/imagegen" / episode.name / "standing-alex.png").convert("RGB")

# Remove the magenta plate and neutralize its spill on the outline of the jeans and shoes.
rgb = np.asarray(master).astype(float)
r, g, b = rgb.transpose(2, 0, 1)
chroma = np.minimum(r, b) - g
plate = (chroma > 58) & (np.minimum(r, b) > 87) & (abs(r - b) < 105)
alpha = Image.fromarray(np.where(plate, 0, 255).astype("uint8"))
fringe = (np.asarray(alpha) > np.asarray(alpha.filter(ImageFilter.MinFilter(3)))) & (chroma > 18)
for channel in (r, b):
    channel[fringe] = np.minimum(channel, g * .65 + channel * .35 + 12)[fringe]
standing = Image.fromarray(rgb.astype("uint8")).convert("RGBA")
standing.putalpha(alpha)

# Register the two outer pants seams on a row below the hoodie. The face and
# envelope come from the original at native size, so the existing mouth cels fit.
torso_seam, standing_seam = 1074, 990
original_row = np.flatnonzero(np.asarray(torso.getchannel("A"))[torso_seam] > 127)
standing_row = np.flatnonzero(np.asarray(alpha)[standing_seam] > 127)
scale = (original_row[-1] - original_row[0]) / (standing_row[-1] - standing_row[0])
offset_x = original_row[0] - scale * standing_row[0]
offset_y = torso_seam - scale * standing_seam
size = (torso.width, round(offset_y + standing.height * scale))
legs = standing.transform(size, Image.Transform.AFFINE,
                          (1 / scale, 0, -offset_x / scale, 0, 1 / scale, -offset_y / scale),
                          resample=Image.Resampling.BICUBIC)
upper = Image.new("RGBA", size)
upper.paste(torso, (0, 0))
fade = np.clip((np.arange(size[1]) - torso_seam + 9) / 18, 0, 1)
mask = Image.fromarray(np.round(fade * 255).astype("uint8")[:, None]).resize(size)
body = Image.composite(legs.convert("RGBa"), upper.convert("RGBa"), mask).convert("RGBA")
bounds = body.getchannel("A").getbbox()
body = body.crop(bounds)
body.save(output / f"{pose}.png", optimize=True)

rig = json.loads((cast / "portraits.json").read_text())[pose]
rig["width"], rig["height"] = body.size
rig["mouth"]["x"] -= bounds[0]
rig["mouth"]["y"] -= bounds[1]
for cel in ("rest", "mid"):
    name = f"{pose}-{cel}.png"
    shutil.copyfile(originals / name, output / name)
(episode / "portraits.json").write_text(json.dumps({pose: rig}, indent=2) + "\n")
