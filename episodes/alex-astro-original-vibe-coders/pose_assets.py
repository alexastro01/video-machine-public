"""Register the generated sprites and pack their mouth layers for Remotion."""

from PIL import Image, ImageDraw


SIZE = 1024
PIXEL = 3
POSES = {
    "point": (0, [(547, 429), (575, 433), (607, 429), (637, 416), (654, 405)]),
    "think": (-8, [(604, 420), (616, 413), (628, 406), (640, 400), (653, 396)]),
    "shrug": (-43, [(632, 441), (649, 434), (667, 428), (685, 424), (701, 425)]),
    "sheepish": (-8, [(562, 428), (588, 429), (612, 422), (637, 411), (659, 391)]),
}


def save_webp(image, file):
    image.save(file, "WEBP", lossless=True, method=6)


def mouth_layers(points, name, target):
    width = points[-1][0] - points[0][0]
    left = (points[0][0] - 5) // PIXEL * PIXEL
    right = (points[-1][0] + 9) // PIXEL * PIXEL
    top = (min(y for _, y in points) - 14) // PIXEL * PIXEL
    bottom = (max(y for _, y in points) + width * 0.4 + 8) // PIXEL * PIXEL
    bottom = int(bottom)
    region = left, top, right - left, bottom - top

    def scaled(vertices):
        return [(round((x - left) / PIXEL), round((y - top) / PIXEL)) for x, y in vertices]

    frames = []
    weights = (0.08, 0.75, 1.0, 0.75, 0.08)
    for index, opening in enumerate((0.12, 0.22, 0.34), start=1):
        layer = Image.new("RGBA", (region[2] // PIXEL, region[3] // PIXEL))
        draw = ImageDraw.Draw(layer)
        upper = [(x, y - 2 - 0.26 * opening * width * weight)
                 for (x, y), weight in zip(points, weights, strict=True)]
        lower = [(x, y + 2 + opening * width * weight)
                 for (x, y), weight in zip(points, weights, strict=True)]
        draw.polygon(scaled(upper + lower[::-1]), fill="#241414")
        if index >= 2:
            teeth = [(x, y + 3) for x, y in upper[1:4]]
            draw.polygon(scaled(teeth + [(x, y + 4) for x, y in teeth[::-1]]), fill="#f7e5cd")
        if index == 3:
            draw.polygon(scaled([
                (lower[1][0], lower[1][1] - 4),
                (lower[2][0], lower[2][1] - 8),
                (lower[3][0], lower[3][1] - 5),
                (lower[2][0], lower[2][1] - 2),
            ]), fill="#9f5143")
        file = target / f"{name}-mouth-{index}.webp"
        save_webp(layer.resize(region[2:], Image.Resampling.NEAREST), file)
        frames.append(file)
    return region, frames


def pose_assets(source, target, senior_rig, public_root):
    target.mkdir(parents=True, exist_ok=True)

    def public(file):
        return str(file.relative_to(public_root))

    def entry(image, rect, frames):
        return {"image": public(image), "mouth": {
            "box": [value / SIZE for value in rect],
            "frames": [public(file) for file in frames],
        }}

    assets = {}
    for name, (offset, points) in POSES.items():
        image = Image.open(source / f"{name}.png").convert("RGBA")
        assert image.width == image.height, "Expected square source portraits"
        scale = SIZE / image.width
        sprite = image.resize((SIZE, SIZE), Image.Resampling.NEAREST)
        canvas = Image.new("RGBA", (SIZE, SIZE))
        canvas.paste(sprite, (offset, 0))
        output = target / f"{name}.webp"
        save_webp(canvas, output)
        points = [(round(x * scale) + offset, round(y * scale)) for x, y in points]
        region, frames = mouth_layers(points, name, target)
        assets[name] = entry(output, region, frames)

    # The original open-palm rig fits between the new speaking poses.
    image = Image.open(senior_rig / "pose-07.webp").convert("RGBA")
    rect = 428, 283, 121, 121
    open_mouth = target / "present-mouth-3.webp"
    save_webp(image.crop((rect[0], rect[1], rect[0] + rect[2], rect[1] + rect[3])), open_mouth)
    image.alpha_composite(Image.open(senior_rig / "rest.webp").convert("RGBA"), dest=rect[:2])
    present = target / "present.webp"
    save_webp(image, present)
    assets["present"] = entry(present, rect, [senior_rig / "small.webp", senior_rig / "mid.webp", open_mouth])
    return assets
