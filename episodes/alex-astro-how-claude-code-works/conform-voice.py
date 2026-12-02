"""Conform Alex's selected take to Robert's beat marks, using its measured word boundaries."""

from array import array
import hashlib, json, math, subprocess, wave
from pathlib import Path

ep = Path(__file__).resolve().parent
pub = Path("public/episodes") / ep.name
rate = 48000
spec = json.loads((ep / "direction.json").read_text())
source = json.loads((ep / "source-alignment.json").read_text())
original = pub / "alex-source.mp3"
assert hashlib.sha256(original.read_bytes()).hexdigest() == source["sha256"]
words = source["words"]
assert [w["text"] for w in words] == (ep / "narration.txt").read_text().split()


def pcm(args, audio=None):
    data = subprocess.check_output(
        [
            "ffmpeg",
            "-hide_banner",
            "-loglevel",
            "error",
            *args,
            "-ac",
            "1",
            "-ar",
            str(rate),
            "-f",
            "s16le",
            "-",
        ],
        input=audio,
    )
    values = array("h")
    values.frombytes(data)
    return values


def write(path, values):
    with wave.open(str(path), "wb") as f:
        f.setparams((1, 2, rate, 0, "NONE", "not compressed"))
        f.writeframes(values.tobytes())


raw = pcm(["-i", str(original)])
full = array("h", [0]) * round(spec["frames"] / spec["fps"] * rate)
target_lengths = {
    "opening": 4.85,
    "model": 3.86,
    "context": 6.78,
    "loop": 7.47,
    "permissions": 4.30,
    "memory": 5.18,
    "compact": 3.73,
    "recap": 3.83,
    "payoff": 2.66,
    "send": 2.88,
}
edit = []
index = 0
for section in spec["sections"]:
    key = section["id"]
    count = len(section["voice"].split())
    block = words[index : index + count]
    index += count
    left = max(0, block[0]["start"] - 0.070)
    right = min(len(raw) / rate, block[-1]["end"] + 0.125)
    marks = []
    if key in ("model", "recap", "opening"):
        for prev, nxt in zip(block, block[1:]):
            gap = nxt["start"] - prev["end"]
            if gap > 0.32:
                # Keep consonant tails and attacks on both sides of a pause.
                keep = 0.22 if key != "opening" else 0.27
                marks.append((prev["end"] + keep * 0.54, nxt["start"] - keep * 0.46))
    segment = array("h")
    pos = left
    for a, b in marks + [(right, right)]:
        segment.extend(raw[round(pos * rate) : round(a * rate)])
        pos = b
    tempo = max(0.90, min(1.19, len(segment) / rate / target_lengths[key]))
    out = pcm(
        [
            "-f",
            "s16le",
            "-ar",
            str(rate),
            "-ac",
            "1",
            "-i",
            "pipe:0",
            "-af",
            f"atempo={tempo:.8f}",
        ],
        segment.tobytes(),
    )
    native_prefix = None
    if key == "compact":
        # The natural take preserves the consonants in "chat gets". Join in
        # the pause after "gets" so later word and animation marks stay put.
        assert block[4]["text"] == "gets"
        native_prefix = (block[4]["end"] + block[5]["start"]) / 2 - left
        end = round(native_prefix * rate)
        overlap = round(0.018 * rate)
        out[: end - overlap] = segment[: end - overlap]
        for i in range(end - overlap, end):
            blend = (i - (end - overlap)) / overlap
            out[i] = round(segment[i] * (1 - blend) + out[i] * blend)
    # End the surviving room tone quietly at the line boundary.
    fade = round(0.008 * rate)
    for i in range(fade):
        out[i] = round(out[i] * i / fade)
        out[-i - 1] = round(out[-i - 1] * i / fade)
    at = round(section["start"] * rate)
    next_start = (
        spec["sections"][len(edit) + 1]["start"]
        if len(edit) + 1 < len(spec["sections"])
        else len(full) / rate
    )
    assert at + len(out) <= round(next_start * rate), (key, len(out) / rate)
    full[at : at + len(out)] = out
    edit.append(
        dict(
            id=key,
            sourceStart=left,
            sourceEnd=right,
            shortenedPauses=marks,
            **(
                {"naturalPrefixSeconds": round(native_prefix, 4)}
                if native_prefix
                else {}
            ),
            speed=round(tempo, 6),
            start=section["start"],
            duration=len(out) / rate,
        )
    )
normal = pcm(
    [
        "-f",
        "s16le",
        "-ar",
        str(rate),
        "-ac",
        "1",
        "-i",
        "pipe:0",
        "-af",
        "loudnorm=I=-16:TP=-2:LRA=10",
    ],
    full.tobytes(),
)
write(pub / "narration.wav", normal[: len(full)])
(ep / "voice-edit.json").write_text(json.dumps(edit, indent=2) + "\n")
