"""Draw the tier-list studio at its native 270 × 480 pixel resolution."""

from pathlib import Path
from random import Random

from PIL import Image, ImageDraw


room = Image.new("RGB", (270, 480), "#101925")
draw = ImageDraw.Draw(room)
rng = Random(26)


def rect(x, y, w, h, color):
    draw.rectangle((x, y, x + w - 1, y + h - 1), fill=color)


# Floor, broken into offset tiles and a recessed, cooler center bay.
for y in range(82, 480, 20):
    for x in range(-24 if (y // 20) % 2 else 0, 270, 32):
        center = 22 < x + 16 < 247 and 104 < y < 409
        colors = ("#243b47", "#273e47", "#253c49") if center else ("#1c2c38", "#1d2e3b", "#202f3b")
        rect(x, y, 32, 20, "#182832")
        rect(x + 1, y + 1, 30, 18, rng.choice(colors))
        rect(x + 2, y + 1, 28, 1, "#2c4550" if center else "#253b47")
        for _ in range(3):
            rect(x + rng.randrange(3, 26), y + rng.randrange(4, 17), rng.randrange(1, 4), 1, rng.choice(colors))

for x in (13, 254):
    rect(x, 98, 3, 336, "#13212e")
    rect(x + 1, 101, 1, 330, "#3b6266")
    for y in range(114, 431, 37):
        rect(x, y, 3, 4, "#70877c")

rect(17, 427, 236, 5, "#152632")
rect(18, 427, 234, 1, "#456567")
for x in (26, 241):
    rect(x, 422, 3, 8, "#a77c56")

# The top walls and service counter leave the board and speakers in open floor space.
rect(0, 0, 270, 91, "#172231")
for x in range(-1, 270, 18):
    rect(x, 0, 1, 82, "#14202c")
    rect(x + 1, 0, 1, 67, "#213243")
rect(0, 2, 270, 5, "#24394a")
rect(0, 79, 270, 11, "#283f4b")
rect(0, 79, 270, 2, "#4c625e")
rect(0, 89, 270, 10, "#111e29")
for x in (0, 229):
    rect(x, 84, 41, 3, "#b49160")
    rect(x, 84, 41, 1, "#f2c88e")
for x in (58, 205):
    rect(x, 76, 6, 5, "#708281")
    rect(x + 1, 77, 3, 2, "#3a5160")

# Side cabinets, hardware, and foliage sit along the room edges.
def cabinet(x, y, facing):
    rect(x + 2, y + 6, 34, 45, "#131e2a")
    rect(x, y, 31, 40, "#111b27")
    rect(x + 2, y + 2, 27, 34, "#4e454c")
    rect(x + 2, y + 2, 27, 3, "#8e6d61")
    rect(x + 3, y + 5, 25, 15, "#2c333f")
    rect(x + 5, y + 6, 21, 11, "#101e27")
    rect(x + 6, y + 8, 19, 8, "#28554b")
    rect(x + 7, y + 9, 17, 1, "#528c67")
    for j, length in enumerate((6, 12, 8)):
        rect(x + 8, y + 10 + 2 * j, length, 1, "#83b780")
    rect(x + 4, y + 22, 23, 7, "#282c3a")
    rect(x + 5, y + 24, 15, 3, "#655860")
    rect(x + 22, y + 24, 3, 2, "#dcaa71")
    rect(x + 2, y + 34, 27, 3, "#312c3a")
    rect(x + facing, y + 38, 4, 7, "#151f2b")


cabinet(23, 36, 8)
cabinet(214, 32, 20)

rect(86, 18, 98, 51, "#0f1923")
rect(88, 19, 94, 45, "#2e4651")
rect(91, 22, 88, 38, "#14242d")
for x, color in ((96, "#355964"), (123, "#3e6267"), (150, "#355964")):
    rect(x, 26, 23, 29, color)
    rect(x + 1, 27, 21, 1, "#749086")
    rect(x + 3, 32, 17, 18, "#192e3b")
    for y in (34, 39, 44):
        rect(x + 4, y, 12, 2, "#314d5a")
    rect(x + 18, 43, 2, 2, "#92b68e")
rect(86, 62, 98, 3, "#577276")
rect(107, 66, 54, 1, "#182733")

for x, y in ((19, 389), (239, 401)):
    rect(x - 11, y + 1, 27, 14, "#162631")
    rect(x - 7, y, 17, 11, "#613f42")
    rect(x - 9, y - 2, 21, 5, "#a76957")
    rect(x - 6, y - 2, 15, 2, "#544149")
    for dx, dy, width, height in ((-9, -9, 8, 4), (-5, -15, 6, 10), (3, -19, 6, 14), (8, -12, 5, 5), (5, -8, 11, 5)):
        rect(x + dx, y + dy, width, height, "#386258")
        rect(x + dx + 1, y + dy, width - 2, 1, "#739376")
    rect(x, y - 11, 2, 11, "#50735e")

root = Path(__file__).resolve().parents[2]
target = root / "public" / "episodes" / Path(__file__).resolve().parent.name / "room.png"
target.parent.mkdir(parents=True, exist_ok=True)
room.save(target, optimize=True)
