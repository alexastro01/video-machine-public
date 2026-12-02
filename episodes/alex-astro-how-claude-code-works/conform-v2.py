"""Build the continuous mono performance from Alex's selected dry take.

Times are in the source recording. Long inter-word gaps are removed at their
quiet center. Each speech island retains room for its consonants.
"""

import hashlib
import json
import math
import subprocess
import wave
from pathlib import Path

import numpy as np

EP = Path(__file__).resolve().parent
PUB = Path("public/episodes") / EP.name
DST = PUB / "v2"
RATE = 48000
DST.mkdir(exist_ok=True)
source = json.loads((EP / "source-alignment.json").read_text())
raw_file = PUB / "alex-source.mp3"
assert hashlib.sha256(raw_file.read_bytes()).hexdigest() == source["sha256"]
words = source["words"]
assert [w["text"] for w in words] == (EP / "narration.txt").read_text().split()


def ff(args, payload=None):
    return subprocess.check_output(
        [
            "ffmpeg",
            "-hide_banner",
            "-loglevel",
            "error",
            *args,
            "-ac",
            "1",
            "-ar",
            str(RATE),
            "-f",
            "f32le",
            "-",
        ],
        input=payload,
    )


raw = np.frombuffer(ff(["-i", str(raw_file)]), "<f4")


def tempo(samples, speed):
    if abs(speed - 1) < 0.006:
        return samples.copy()
    # A padded tail lets WSOLA finish the last consonant rather than dropping its window.
    pad = np.pad(samples, (0, round(RATE * 0.13)))
    out = np.frombuffer(
        ff(
            [
                "-f",
                "f32le",
                "-ar",
                str(RATE),
                "-ac",
                "1",
                "-i",
                "pipe:0",
                "-af",
                f"atempo={speed:.9f}",
            ],
            pad.astype("<f4").tobytes(),
        ),
        "<f4",
    )
    return out[: round(len(samples) / speed)].copy()


# Each target spans the first onset through the last release, excluding its pre-roll.
# The green beat starts at 23 seconds. Later beats follow the tightened performance.
blocks = [
    (0, 3, 0.91),
    (4, 16, 4.12),
    (17, 31, 4.50),
    (32, 50, 5.88),
    (51, 69, None),
    (70, 70, 0.31),
    (71, 80, 4.22),
    (81, 96, 4.42),
    (97, 109, 3.48),
    (110, 120, 4.05),
    (121, 127, 2.48),
    (128, 137, 2.48),
]
deliberate = {14: 0.63, 79: 0.48}


def gap(previous, current):
    if current in deliberate:
        return deliberate[current]
    original = words[current]["start"] - words[previous]["end"]
    return min(0.185, max(0.075, original * 0.86))


edits = []
islands = []
last_end = 0.0
for bi, (first, last, target) in enumerate(blocks):
    start = 0.0 if first == 0 else last_end + gap(first - 1, first)
    if first == 70:
        start = 23.01
    if first == 51:
        target = 23.01 - gap(69, 70) - start
    groups = []
    left = first
    for i in range(first + 1, last + 1):
        if words[i]["start"] - words[i - 1]["end"] >= 0.174:
            groups.append((left, i - 1))
            left = i
    groups.append((left, last))
    pauses = sum(gap(i - 1, i) for i, j in groups[1:])
    spoken = sum(words[j]["end"] - words[i]["start"] for i, j in groups)
    speed = spoken / (target - pauses)
    cursor = start
    for idx, (i, j) in enumerate(groups):
        if idx:
            cursor += gap(i - 1, i)
        head = 0.041 if i else 0.0
        tail = 0.043 if j < 137 else 0.070
        left = words[i]["start"] - head
        if i == 0:
            left = 0.040
        right = words[j]["end"] + tail
        clip = tempo(raw[round(left * RATE) : round(right * RATE)], speed)
        at = 0 if i == 0 else max(0, round((cursor - head / speed) * RATE))
        # Fade only over the low-energy handles. Attack of "Let's" starts at frame zero.
        n = round((0.001 if i == 0 else 0.004) * RATE)
        clip[:n] *= np.linspace(0.12 if i == 0 else 0.0, 1.0, n)
        n = round(0.004 * RATE)
        clip[-n:] *= np.linspace(1.0, 0.0, n)
        islands.append((at, clip))
        edits.append(
            {
                "first": i,
                "last": j,
                "sourceStart": round(left, 5),
                "sourceEnd": round(right, 5),
                "destinationSample": at,
                "tempo": round(speed, 8),
            }
        )
        cursor += (words[j]["end"] - words[i]["start"]) / speed
    last_end = start + target
length = max(i + len(c) for i, c in islands)
dry = np.zeros(length, dtype=np.float32)
for at, clip in islands:
    dry[at : at + len(clip)] += clip
chain = (
    "highpass=f=80:p=2,equalizer=f=200:t=q:w=1:g=2,"
    "deesser=i=0.34:m=0.36:f=0.62,acompressor=threshold=0.12:ratio=3:attack=8:release=72:knee=2.5:detection=rms"
)
processed = np.frombuffer(
    ff(
        ["-f", "f32le", "-ar", str(RATE), "-ac", "1", "-i", "pipe:0", "-af", chain],
        dry.astype("<f4").tobytes(),
    ),
    "<f4",
).copy()
# Keep the audible terminal /t/ of “autocomplete”; the final end sample is in its release.
last_above = np.flatnonzero(np.abs(processed[-RATE // 3 :]) > 0.0022)
if len(last_above):
    processed = processed[: len(processed) - RATE // 3 + last_above[-1] + 1]
frames = math.ceil(len(processed) * 60 / RATE)
length = frames * RATE // 60
processed = np.pad(processed, (0, length - len(processed)))
processed *= 0.85 / max(abs(processed))
with wave.open(str(DST / "narration.wav"), "wb") as w:
    w.setparams((1, 2, RATE, 0, "NONE", "not compressed"))
    w.writeframes((processed * 32767).round().astype("<i2").tobytes())
(EP / "edit-v2.json").write_text(
    json.dumps(
        {
            "frames": frames,
            "fps": 60,
            "source": source["sha256"],
            "voiceChain": chain,
            "deliberateBefore": [14, 79],
            "islands": edits,
        },
        indent=2,
    )
    + "\n"
)
print(
    frames,
    frames / 60,
    [
        (i, round(e["tempo"], 2))
        for i, e in enumerate(edits)
        if i == 0 or e["tempo"] != edits[i - 1]["tempo"]
    ],
)
