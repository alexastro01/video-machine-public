"""Prepare the local cutouts, matching mouth patches and articulated snap hand.
Run from the project root with Python, Pillow, NumPy and SciPy.
"""

from pathlib import Path
from PIL import Image, ImageDraw, ImageFont
import numpy as np, json, hashlib
from scipy.ndimage import map_coordinates, binary_dilation
from scipy.sparse import coo_matrix
from scipy.sparse.linalg import spsolve

ep = Path("episodes/astra-born-yesterday")
art = Path("output/imagegen/astra-born-yesterday")
dest = Path("public/episodes/astra-born-yesterday/portraits")
land = json.loads((ep / "assets/portrait-landmarks.json").read_text())


def make_mouth_plates(key, rgba, coords):
    """Repaint only the inked lip region, keeping the outline of the chin pixel-identical."""
    x, y, width, height, angle = coords["mouth"]
    outline = np.array(coords["lipOutline"])
    radius = int(np.abs(outline).max()) + 13
    size = 2 * radius + 1
    crop = rgba[y - radius : y + radius + 1, x - radius : x + radius + 1].copy()
    shape = Image.new("L", (size, size))
    points = [tuple(p) for p in (outline + radius).tolist()]
    ImageDraw.Draw(shape).polygon(points, fill=255)
    mask = binary_dilation(np.asarray(shape) > 0, iterations=2)
    py, px = np.nonzero(mask)
    lookup = np.full(mask.shape, -1, dtype=int)
    indices = np.arange(len(px))
    lookup[py, px] = indices
    rows, cols, values = [indices], [indices], [np.full(len(px), 4.0)]
    boundary = np.zeros((len(px), 3))
    # Solve the discrete Laplace equation with the untouched skin as its boundary.
    for dy, dx in ((-1, 0), (1, 0), (0, -1), (0, 1)):
        ny, nx = py + dy, px + dx
        inside = mask[ny, nx]
        rows.append(indices[inside])
        cols.append(lookup[ny[inside], nx[inside]])
        values.append(-np.ones(inside.sum()))
        boundary[~inside] += crop[ny[~inside], nx[~inside], :3]
    system = coo_matrix(
        (np.concatenate(values), (np.concatenate(rows), np.concatenate(cols)))
    ).tocsc()
    clean = crop.copy()
    clean[py, px, :3] = np.rint(np.clip(spsolve(system, boundary), 0, 255)).astype(
        np.uint8
    )
    diff = crop[:, :, :3].astype(float) - clean[:, :, :3]
    yy, xx = np.indices(mask.shape, dtype=float) - radius
    theta = np.deg2rad(angle)
    u = xx * np.cos(theta) + yy * np.sin(theta)
    v = -xx * np.sin(theta) + yy * np.cos(theta)
    for plate, openness in [("small", 0.31), ("mid", 0.62)]:
        src_v = (v + height * 0.045 * (1 - openness)) / openness
        src_y = radius + u * np.sin(theta) + src_v * np.cos(theta)
        src_x = radius + u * np.cos(theta) - src_v * np.sin(theta)
        sample = np.stack(
            [
                map_coordinates(
                    diff[:, :, ch], [src_y, src_x], order=1, mode="constant", cval=0
                )
                for ch in range(3)
            ],
            axis=-1,
        )
        out = clean.copy()
        out[:, :, :3] = np.clip(np.rint(clean[:, :, :3] + sample), 0, 255).astype(
            np.uint8
        )
        Image.fromarray(out).save(dest / (key + "-" + plate + ".webp"), lossless=True)
    # Closed mouths use a tapered lip line, following the expression and the angle of the original.
    s = np.linspace(-1, 1, 50)
    half_width = width * (0.34 if key != "turn-away" else 0.28)
    smile = {"fists": -2.4, "hurt": -1.0, "doubt": -0.8, "baka": -1.5}.get(key, 1.65)
    middle = half_width * s * np.tan(theta) + (1 - s * s) * smile - height * 0.04
    thickness = (1 - s * s) ** 0.55 * (1.0 if key != "alex" else 1.5)
    top = list(zip(radius + half_width * s, radius + middle - thickness))
    bottom = list(
        zip(radius + half_width * s[::-1], radius + (middle + thickness)[::-1])
    )
    ink = Image.new("RGBA", (size * 4, size * 4))
    tint = (118, 62, 53, 255) if key != "alex" else (71, 40, 33, 255)
    ImageDraw.Draw(ink).polygon(
        [(round(i * 4), round(j * 4)) for i, j in top + bottom], fill=tint
    )
    closed = Image.alpha_composite(
        Image.fromarray(clean), ink.resize((size, size), Image.Resampling.LANCZOS)
    )
    closed.save(dest / (key + "-rest.webp"), lossless=True)
    return [x - radius, y - radius, size]


def make_gaze_plates(rgba, gaze):
    """Slide the existing painted irises beneath their fixed eyelids."""
    x, y, width, height = gaze["rect"]
    yy, xx = np.mgrid[y : y + height, x : x + width]
    original = rgba[y : y + height, x : x + width].copy()
    for step in range(gaze["steps"]):
        plate = original.copy()
        for eye in gaze["eyes"]:
            xs, tops, bottoms = np.array(eye["bounds"]).T
            top = np.interp(xx, xs, tops)
            bottom = np.interp(xx, xs, bottoms)
            # Work in normalized lid height so the irises follow the tilt of the eyes.
            v = np.clip((yy - top) / (bottom - top), 0, 1)
            from_x = xx + eye["shift"] * (1 - step / gaze["steps"])
            visible = np.clip(eye["irisEdge"] - from_x + 0.5, 0, 1)
            source_x = np.minimum(from_x, eye["irisEdge"])

            def sample(column):
                upper = np.interp(column, xs, tops)
                lower = np.interp(column, xs, bottoms)
                pos = [upper + v * (lower - upper), column]
                return np.stack(
                    [map_coordinates(rgba[:, :, ch], pos, order=1) for ch in range(3)],
                    axis=-1,
                )

            sclera = sample(np.full_like(xx, eye["scleraX"]))
            painted = sample(source_x)
            color = sclera + visible[:, :, None] * (painted.astype(float) - sclera)
            edge = np.minimum.reduce([yy - top, bottom - yy, xx - xs[0], xs[-1] - xx])
            inside = np.clip(edge / 1.5, 0, 1)[:, :, None]
            plate[:, :, :3] = np.rint(plate[:, :, :3] * (1 - inside) + color * inside)
        Image.fromarray(plate).save(dest / f"shy-eyes-{step}.webp", lossless=True)


poses = []
for key, coords in land.items():
    src = art / (key + ".png")
    rgb = np.asarray(Image.open(src).convert("RGB")).astype(np.float32)
    # Green is absent from the wardrobe. Undo the screen contribution on partially covered hair pixels.
    r, g, b = rgb.transpose(2, 0, 1)
    excess = g - np.maximum(r, b)
    alpha = 1 - np.clip((excess - 7) / 224, 0, 1)
    alpha[alpha < 0.025] = 0
    alpha[alpha > 0.985] = 1
    rgb[:, :, 1] = np.minimum(g, np.maximum(r, b) + 5)
    rgba = np.dstack((rgb, alpha * 255)).clip(0, 255).astype("uint8")
    Image.fromarray(rgba).save(dest / (key + ".webp"), lossless=True, method=4)
    mouth_rect = make_mouth_plates(key, rgba, coords)
    if "gaze" in coords:
        make_gaze_plates(rgba, coords["gaze"])
    if "hand" in coords:
        hand = coords["hand"]
        x0, y0, x1, y1 = hand["rect"]
        Image.fromarray(rgba[y0:y1, x0:x1]).save(dest / "snap-hand.webp", lossless=True)
        body = rgba.copy()
        body[y0 : hand["bodyCut"], x0:x1, 3] = 0
        Image.fromarray(body).save(dest / "snap-body.webp", lossless=True)
    poses.append(
        dict(
            id=key,
            eyes=coords["eyes"],
            rest=mouth_rect,
            sha256=hashlib.sha256(src.read_bytes()).hexdigest(),
        )
    )
(ep / "assets/portraits.json").write_text(json.dumps(poses, indent=2) + "\n")
print(
    "Keyed", len(poses), "portraits and built mouth patches from the matching artwork."
)

names = {
    "fists": "Born yesterday",
    "doubt": "Second thoughts",
    "proud": "Emotionally",
    "defense": "Efficient",
    "baka": "Why so mean?",
    "hurt": "Hurt",
    "snap": "The snap",
    "relief": "Relieved",
    "shy": "Side glance",
    "alex": "Alex",
}
ep = dest
s = 336
g = 12
im = Image.new("RGB", (6 * (s + g) + g, 2 * (s + 50 + g) + g), "#e8e5ef")
d = ImageDraw.Draw(im)
font = ImageFont.load_default(size=22)
last_row_offset = (12 - len(names)) * (s + g) // 2
for i, (n, label) in enumerate(names.items()):
    x = g + (i % 6) * (s + g) + (0 if i < 6 else last_row_offset)
    y = g + (i // 6) * (s + g + 50)
    d.rounded_rectangle(
        (x, y, x + s, y + s + 50), radius=15, fill=("#f8f6ff" if i < 6 else "#f6f2fb")
    )
    tile = (
        Image.open(ep / (n + ".webp"))
        .convert("RGBA")
        .resize((s, s), Image.Resampling.LANCZOS)
    )
    im.paste(tile, (x, y), tile)
    d.text((x + 14, y + s + 13), label, fill="#252238", font=font)
im.save(dest.parent / "cast-sheet.png", optimize=True)
