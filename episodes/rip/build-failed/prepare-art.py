from pathlib import Path
from PIL import Image, ImageDraw, ImageFilter
import numpy as np
from scipy.ndimage import map_coordinates, binary_dilation, binary_fill_holes, label

# /// script
# dependencies = ["pillow", "numpy", "scipy"]
# ///
# Run from the repository root with uv run episodes/rip/build-failed/prepare-art.py.
root = Path("public/episodes/rip/build-failed/art")
root.mkdir(parents=True, exist_ok=True)
orig = Image.open("output/imagegen/rip/build-failed/opus-screen.png").convert("RGB")
a = np.array(orig).astype(float)
r, g, b = a.transpose(2, 0, 1)
ex = g - np.maximum(r, b)
alpha = 1 - np.clip((ex - 3) / 178, 0, 1)
alpha[ex > 140] = 0
alpha[ex < 6] = 1
# Remove reflected green from partial boundary pixels before alpha compositing.
a[:, :, 1] = np.where(ex > 6, np.minimum(g, np.maximum(r, b) + 2), g)
matte = np.dstack([a, alpha * 255]).astype("uint8")
base = Image.fromarray(matte)
x0, y0, x1, y1 = 30, 638, 731, 1140
base.paste((0, 0, 0, 0), (x0, y0, x1, y1))
base.save(root / "opus-source.webp", quality=96, method=4)
yy, xx = np.mgrid[y0:y1, x0:x1]


def ramp(v):
    v = np.clip(v, 0, 1)
    return v * v * (3 - 2 * v)


def offsets(x, y, angle, press):
    weight = ramp((y - 652) / 55) * ramp((1130 - y) / 72) * ramp((711 - x) / 130)
    xmove = (520 - x) * 0.23 * angle * weight
    ymove = (510 - x) * 0.08 * angle * weight
    hand = np.exp(-(((x - 523) / 75) ** 2) - ((y - 979) / 46) ** 2) * ramp(
        (x - 495) / 19
    )
    return xmove, ymove - (1 - press) * 10 * hand


for n in range(5):
    for j in range(3):
        ux, uy = xx.astype(float), yy.astype(float)
        for _ in range(7):
            dx, dy = offsets(ux, uy, n / 4, j / 2)
            ux = xx - dx
            uy = yy - dy
        patch = np.stack(
            [map_coordinates(matte[:, :, c], [uy, ux], order=1) for c in range(4)],
            axis=2,
        )
        # Only the laptop, lower sleeves and their two attached hands need a second layer.
        Image.fromarray(patch).save(root / f"pose-{n}-{j}.webp", quality=96, method=4)
sheet = Image.open("output/imagegen/rip/build-failed/expressions.png").convert("RGB")
features = {"eyes": (502, 363, 708, 463), "mouth": (574, 477, 633, 520)}
for name, (col, row) in {
    "talk": (0, 0),
    "blink": (1, 0),
    "smug": (0, 1),
    "wince": (1, 1),
}.items():
    tile = sheet.crop((col * 512, row * 512, (col + 1) * 512, (row + 1) * 512)).resize(
        (320, 320), Image.Resampling.LANCZOS
    )
    # Register the common eye centers and lip center to the master body cel.
    registered = Image.new("RGB", (1024, 1536))
    registered.paste(tile, (442, 291))
    for part, box in features.items():
        face = registered.crop(box).convert("RGBA")
        mask = Image.new("L", face.size)
        d = ImageDraw.Draw(mask)
        if part == "eyes":
            d.ellipse((2, 12, 89, 98), fill=255)
            d.ellipse((107, 1, 203, 95), fill=255)
            mask = mask.filter(ImageFilter.GaussianBlur(3.5))
        else:
            d.ellipse((3, 3, 56, 39), fill=255)
            mask = mask.filter(ImageFilter.GaussianBlur(2.2))
        face.putalpha(mask)
        face.save(root / f"{name}-{part}.png")
# Alex is the existing animated contact drawing. Remove its old keyboard while
# preserving each complete hand down to the ink around the fingertip.
for name in ["lean", "reach-1", "reach-2", "reach-3", "enter"]:
    pic = np.array(
        Image.open(
            "public/episodes/absolutely-right/art/alex-" + name + ".webp"
        ).convert("RGBA")
    )
    r, g, b = [pic[:, :, i].astype(float) for i in range(3)]
    y, x = np.mgrid[: pic.shape[0], : pic.shape[1]]
    skin = (
        (r > 133)
        & (r > 1.15 * g)
        & (g > 1.08 * b)
        & (b > 58)
        & (pic[:, :, 3] > 150)
        & (y > 580)
    )
    regions, n = label(skin)
    keep = np.zeros_like(skin)
    for idx in np.unique(regions[(y < 690) & skin]):
        if idx and (regions == idx).sum() > 140:
            keep |= regions == idx
    keep = binary_dilation(binary_fill_holes(keep), iterations=4)
    pic[:, :, 3] *= (y < 713) | keep
    Image.fromarray(pic).save(root / ("alex-" + name + ".webp"), quality=96, method=4)
    arm = Image.new("L", (842, 900))
    ImageDraw.Draw(arm).polygon(
        [
            (572, 404),
            (804, 404),
            (817, 833),
            (480, 823),
            (480, 597),
            (502, 541),
            (536, 464),
        ],
        fill=255,
    )
    pic[:, :, 3] *= np.asarray(arm) > 0
    Image.fromarray(pic).save(
        root / ("alex-hand-" + name + ".webp"), quality=96, method=4
    )
print(
    "Built one two-arm body rig, 15 laptop/typing states, facial overlays and five original Alex contact cels."
)

im = np.asarray(
    Image.open("output/imagegen/rip/build-failed/opus-screen.png").convert("RGB")
)
x0, y0, x1, y1 = (502, 363, 708, 463)
yy, xx = np.mgrid[y0:y1, x0:x1]
mask = Image.new("L", (x1 - x0, y1 - y0))
d = ImageDraw.Draw(mask)
d.ellipse((9, 32, 77, 96), fill=255)
d.ellipse((110, 26, 192, 89), fill=255)
mask = mask.filter(ImageFilter.GaussianBlur(2.3))
for name, dx, dy in [("left", -7, 0), ("right", 8, -1), ("down", -3, 5)]:
    w = np.maximum(
        np.exp(-(((xx - 552) / 23) ** 4 + ((yy - 430) / 17) ** 4)),
        np.exp(-(((xx - 656) / 24) ** 4 + ((yy - 421) / 17) ** 4)),
    )
    pix = np.stack(
        [
            map_coordinates(im[:, :, c], [yy - dy * w, xx - dx * w], order=1)
            for c in range(3)
        ],
        axis=2,
    )
    out = Image.fromarray(pix).convert("RGBA")
    out.putalpha(mask)
    out.save(root / ("gaze-" + name + ".png"))
