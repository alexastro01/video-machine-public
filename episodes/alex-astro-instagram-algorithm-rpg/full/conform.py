"""Keep the supplied dialogue intact and trim pauses on aligned cue boundaries."""

import json, math, re, subprocess, wave
from pathlib import Path
import numpy as np

here = Path(__file__).resolve().parent
ep = here.parent
repo = ep.parents[1]
media = repo / "public" / "episodes" / ep.name / "full"
sr = 48000


def read(p):
    return json.loads((here / p).read_text())


def process(signal, chain):
    cmd = [
        "ffmpeg",
        "-v",
        "error",
        "-f",
        "f32le",
        "-ar",
        "48000",
        "-ac",
        "1",
        "-i",
        "-",
        "-af",
        chain,
        "-f",
        "f32le",
        "-",
    ]
    return np.frombuffer(
        subprocess.check_output(cmd, input=signal.astype("<f4").tobytes()), "<f4"
    ).copy()


def loudness(signal):
    cmd = [
        "ffmpeg",
        "-hide_banner",
        "-nostats",
        "-f",
        "f32le",
        "-ar",
        "48000",
        "-ac",
        "1",
        "-i",
        "-",
        "-af",
        "ebur128",
        "-f",
        "null",
        "-",
    ]
    log = (
        subprocess.run(
            cmd, input=signal.astype("<f4").tobytes(), capture_output=True, check=True
        )
        .stderr.decode()
        .rsplit("Summary:", 1)[1]
    )
    return float(re.search(r"I:\s*(-?[0-9.]+) LUFS", log)[1])


def read_audio(file):
    raw = subprocess.check_output(
        [
            "ffmpeg",
            "-v",
            "error",
            "-i",
            str(file),
            "-ar",
            "48000",
            "-ac",
            "1",
            "-f",
            "f32le",
            "-",
        ]
    )
    return np.frombuffer(raw, dtype="<f4").copy()


def edge(signal):
    n = min(120, len(signal) // 4)
    signal[:n] *= np.linspace(0, 1, n)
    signal[-n:] *= np.linspace(1, 0, n)
    return signal


takes = read("takes.json")
align = read("take-words.json")
islands = []
report = []
for take in takes:
    source = read_audio(repo / take["file"])
    source = process(
        source,
        "highpass=f=65,acompressor=threshold=.18:ratio=1.6:attack=16:release=100:makeup=1",
    )
    source *= 10 ** ((-18.5 - loudness(source)) / 20)
    marks = align[take["take"]]["words"]
    splits = (
        [0]
        + [
            i
            for i in range(1, len(marks))
            if marks[i]["start"] - marks[i - 1]["end"] > 0.48
        ]
        + [len(marks)]
    )
    for left, right in zip(splits, splits[1:]):
        s = max(0, marks[left]["start"] - (0.10 if left == 0 else 0.07))
        e = min(len(source) / sr, marks[right - 1]["end"] + 0.11)
        part = source[round(s * sr) : round(e * sr)].copy()
        silence = 0.055 if left else (0.105 if take["take"] != "alex-hook" else 0)
        if take["take"] == "opus-friend" and left == 0:
            silence = 0.16
        # Leave the doors, follower hearts, village lights and last exchange time to register.
        visual_pauses = {
            40: 0.32,
            50: 0.17,
            61: 0.36,
            70: 0.14,
            81: 0.36,
            88: 0.17,
            97: 0.38,
            113: 0.22,
            117: 0.11,
            120: 0.18,
            124: 0.18,
            126: 0.15,
        }
        silence += visual_pauses.get(take["first"] + left, 0)
        islands.append((edge(part), silence))
        report.append(
            {
                "take": take["take"],
                "first": take["first"] + left,
                "last": take["first"] + right - 1,
                "sourceStart": round(s, 4),
                "sourceEnd": round(e, 4),
                "leadSilence": silence,
            }
        )
natural = sum(len(part) / sr + gap for part, gap in islands)
# Preserve the new delivery at native pitch. A small uniform tempo change is used only when the take exceeds the brief.
ratio = min(1.075, max(1, (natural - 0.1) / 44.4))
parts = []
for part, gap in islands:
    if ratio > 1.002:
        part = process(np.pad(part, (0, round(0.12 * sr))), f"atempo={ratio:.7f}")[
            : round(len(part) / ratio)
        ]
    parts.extend([np.zeros(round(gap * sr), "float32"), part])
voice = np.concatenate(parts)
# Keep initial and final consonants while dropping the encoder's near-silent padding.
active = np.flatnonzero(np.abs(voice) > 0.003)
voice = voice[max(0, int(active[0]) - 160) : min(len(voice), int(active[-1]) + 340)]
frames = math.ceil(len(voice) / 800) + 1
voice = np.pad(voice, (0, frames * 800 - len(voice)))
with wave.open(str(media / "narration.wav"), "wb") as w:
    w.setparams((1, 2, sr, 0, "NONE", "not compressed"))
    w.writeframes(
        np.round(np.clip(voice, -0.998, 0.998) * 32767).astype("<i2").tobytes()
    )
(here / "voice-edit.json").write_text(
    json.dumps(
        {
            "fps": 60,
            "frames": frames,
            "nativeDuration": round(natural, 3),
            "tempo": round(ratio, 5),
            "islands": report,
        },
        indent=2,
    )
    + "\n"
)
print(frames, "frames", round(frames / 60, 2), "seconds, tempo", round(ratio, 4))
