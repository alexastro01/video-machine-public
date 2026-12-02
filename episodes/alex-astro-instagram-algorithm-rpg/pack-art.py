"""Key and register the generated Image API masters for the two Remotion cuts."""

import hashlib
import json
from pathlib import Path
import cv2
import numpy as np
from PIL import Image

EP = Path(__file__).resolve().parent
DST = Path("public/episodes") / EP.name / "art"
DST.mkdir(parents=True, exist_ok=True)
JOBS = json.loads((EP / "art-direction/jobs.json").read_text())
RES = Image.Resampling


def mask_and_color(im, smooth):
    c = np.array(im.convert("RGB")).astype(np.float32)
    r, g, b = c.transpose(2, 0, 1)
    # Local matte colors vary a little from the requested key after generation.
    border = np.concatenate([c[0], c[-1], c[:, 0], c[:, -1]])
    key = np.median(border, axis=0)
    chroma = np.minimum(r, b) - g
    similarity = np.sqrt(np.square(c - key).sum(2))
    keyed = (
        (chroma > 60)
        & (g < np.minimum(r, b) * 0.56)
        & (np.minimum(r, b) > 92)
        & (np.abs(r - b) < 94)
    ) | (similarity < 76)
    keep = (~keyed).astype("uint8")
    total, labels, stats, _ = cv2.connectedComponentsWithStats(keep, 8)
    good = stats[:, cv2.CC_STAT_AREA] >= max(12, int(im.width * im.height * 0.000006))
    good[0] = False
    keep = (good[labels] * 255).astype("uint8")
    high = np.minimum(r, b) - g
    if smooth:
        # Only de-spill a two-pixel antialiased rim. Keep the cast's natural violets.
        edge = cv2.erode(keep, np.ones((3, 3), np.uint8)) < keep
        fringe = edge & (high > 22) & (np.abs(r - b) < 122)
        c[:, :, 0] = np.where(fringe, np.minimum(r, g * 0.64 + r * 0.36 + 20), r)
        c[:, :, 2] = np.where(fringe, np.minimum(b, g * 0.64 + b * 0.36 + 20), b)
    rgba = Image.fromarray(c.astype("uint8")).convert("RGBA")
    rgba.putalpha(Image.fromarray(keep))
    return rgba


def divisions(alpha, count, axis):
    length = alpha.shape[axis]
    if count == 1:
        return [0, length]
    mass = (alpha > 40).sum(axis=1 - axis)
    result = [0]
    for i in range(1, count):
        mid = length * i / count
        pad = length / count * 0.24
        a = max(1, round(mid - pad))
        b = min(length - 1, round(mid + pad))
        row = mass[a:b]
        blanks = np.flatnonzero(row <= max(0, int(row.min() + 1))) + a
        groups = np.split(blanks, np.where(np.diff(blanks) > 1)[0] + 1)
        # Prefer the center of a real empty gutter, even with a slightly off-center sheet.
        hit = max(
            groups,
            key=lambda v: (
                min(len(v), length / count * 0.19) - 0.21 * abs(float(v.mean()) - mid)
            ),
        )
        result.append(round(float(hit.mean())))
    return result + [length]


def save_pixel(im, path, size, colors):
    alpha = im.getchannel("A").resize(size, RES.BOX)
    # A premultiplied reduction prevents chroma from bleeding into the new outline.
    reduced = im.convert("RGBa").resize(size, RES.BOX).convert("RGBA")
    rgb = (
        reduced.convert("RGB")
        .quantize(colors=colors, dither=Image.Dither.NONE)
        .convert("RGBA")
    )
    rgb.putalpha(alpha.point(lambda n: 255 if n >= 110 else 0))
    rgb.save(path, optimize=True)


def record(p):
    with Image.open(p) as im:
        return {
            "file": p.name,
            "w": im.width,
            "h": im.height,
            "sha256": hashlib.sha256(p.read_bytes()).hexdigest(),
        }


all_art = {}
sources = []
for j in JOBS:
    if not j.get("selected", True):
        continue
    src = Path(j["output"])
    ident = j["id"]
    if not src.is_file():
        raise FileNotFoundError(f"Missing the selected source image for {ident}: {src}")
    im = Image.open(src).convert("RGB")
    sources.append(
        {
            "id": ident,
            "source": str(src),
            "model": "gpt-image-2",
            "quality": j["quality"],
            "size": list(im.size),
            "prompt": j["promptFile"],
            "sha256": hashlib.sha256(src.read_bytes()).hexdigest(),
        }
    )
    if "cells" not in j:
        width = 96 if ident == "map" else 320
        height = round(im.height * width / im.width)
        im = (
            im.resize((width, height), RES.BOX)
            .quantize(colors=76 if ident == "map" else 116, dither=Image.Dither.NONE)
            .convert("RGB")
        )
        dst = DST / (ident + ".png")
        im.save(dst, optimize=True)
        all_art[ident] = record(dst)
        continue
    smooth = ident.endswith("-portrait") or ident == "dialogue-band"
    keyed = mask_and_color(im, smooth)
    alpha = np.asarray(keyed.getchannel("A"))
    cols, rows = j["cells"]
    ys = divisions(alpha, rows, 0)
    for row in range(rows):
        xs = divisions(alpha[ys[row] : ys[row + 1]], cols, 1)
        for col in range(cols):
            n = row * cols + col
            name = j["names"][n]
            part = keyed.crop((xs[col], ys[row], xs[col + 1], ys[row + 1]))
            bbox = part.getchannel("A").getbbox()
            if bbox is None:
                raise ValueError((ident, name, "empty cell"))
            part = part.crop(bbox)
            w, h = part.size
            is_cast = ident.removesuffix("-quest") in ("alex", "opus", "astra", "gemini")
            is_boss = (ident == "boss-acting") or (
                ident == "monsters" and name == "algorithm"
            )
            if is_cast:
                factor = 92 / h
            elif is_boss:
                factor = 132 / h
            elif ident == "monsters":
                factor = 59 / max(w, h)
            elif ident == "gates":
                factor = 147 / max(w, h)
            elif ident == "props":
                factor = (65 if name.startswith("follower") else 49) / max(w, h)
            elif ident == "hud":
                factor = (224 if name == "title-banner" else 150) / max(w, h)
            elif ident == "dialogue-band":
                factor = min(1, 1350 / w)
            else:
                factor = min(1, 860 / h)
            dims = (max(1, round(w * factor)), max(1, round(h * factor)))
            slug = ident + "-" + name
            dst = DST / (slug + ".png")
            if smooth:
                part = part.convert("RGBa").resize(dims, RES.LANCZOS).convert("RGBA")
                part.save(dst, optimize=True)
            else:
                save_pixel(part, dst, dims, 55 if is_cast or is_boss else 64)
            all_art[slug] = record(dst)
(EP / "art.json").write_text(json.dumps(all_art, indent=2) + "\n")
(EP / "art-provenance.json").write_text(
    json.dumps(
        {
            "provider": "OpenAI Images API",
            "model": "gpt-image-2",
            "sources": sources,
            "output": "Unscaled source sheets and native game pixels. Full-color conversation portraits retain smooth alpha edges.",
        },
        indent=2,
    )
    + "\n"
)
print(
    len(sources),
    "source images;",
    len(all_art),
    "registered location, sprite, portrait and HUD assets.",
)
