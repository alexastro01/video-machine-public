"""Edit the original role recordings, preserving the stress and the two handoffs."""

import hashlib, json, math, subprocess, wave
from pathlib import Path
import numpy as np

EP = Path(__file__).resolve().parent
PUB = Path("public/episodes") / EP.name
rate = 48000


def ff(args, inp=None):
    return np.frombuffer(
        subprocess.check_output(
            [
                "ffmpeg",
                "-loglevel",
                "error",
                *args,
                "-ac",
                "1",
                "-ar",
                str(rate),
                "-f",
                "f32le",
                "-",
            ],
            input=inp,
        ),
        dtype="<f4",
    ).copy()


def tempo(clip, speed):
    pad = np.pad(clip, (0, round(rate * 0.12)))
    return ff(
        [
            "-f",
            "f32le",
            "-ac",
            "1",
            "-ar",
            str(rate),
            "-i",
            "pipe:0",
            "-af",
            f"atempo={speed}",
        ],
        pad.astype("<f4").tobytes(),
    )[: round(len(clip) / speed)]


def wav(path, samples):
    with wave.open(str(path), "wb") as dst:
        dst.setparams((1, 2, rate, 0, "NONE", "not compressed"))
        dst.writeframes(np.int16(np.clip(samples, -0.9999, 0.9999) * 32767).tobytes())


chunks = []
edits = []
cursor = 0
for role in ("alex", "opus"):
    src = PUB / "takes" / (role + ".mp3")
    take = json.loads((EP / (role + "-take.json")).read_text())
    assert hashlib.sha256(src.read_bytes()).hexdigest() == take["sha256"]
    words = take["words"]
    audio = ff(["-i", str(src)])
    parts = (
        [(0, 1, 0.085, 1.03), (2, 8, 0.105, 1.16)]
        if role == "alex"
        else [
            (0, 0, 0.07, 1.05),
            (1, 4, 0.09, 1.06),
            (5, 8, 0.14, 1.12),
            (9, 9, 0.11, 1.08),
            (10, 10, 0.11, 1.12),
            (11, 11, 0.105, 1.14),
            (12, 12, 0.135, 1.08),
            (13, 18, 0.14, 1.16),
            (19, 23, 0.14, 1.16),
            (24, 30, 0.12, 1.14),
        ]
    )
    for i, j, pause, speed in parts:
        start = max(
            0, words[i]["start"] - (0.012 if role == "alex" and i == 0 else 0.044)
        )
        end = min(
            len(audio) / rate,
            words[j]["end"] + (0.075 if j == len(words) - 1 else 0.044),
        )
        if i == 0 and role == "alex":
            start = 0.012
        clip = tempo(audio[round(rate * start) : round(rate * end)], speed)
        fade = round(rate * 0.003)
        clip[:fade] *= np.linspace(0.1, 1, fade)
        clip[-fade:] *= np.linspace(1, 0, fade)
        if i == 0 and role == "opus":
            cursor += round(rate * 0.075)
        chunks.append((cursor, clip))
        edits.append(
            {
                "role": role,
                "first": i,
                "last": j,
                "offsetSample": cursor,
                "tempo": speed,
                "sourceStart": start,
                "sourceEnd": end,
            }
        )
        cursor += len(clip) + round(rate * pause)
end = max(a + len(b) for a, b in chunks)
frames = math.ceil(end / 800) + 3
raw = np.zeros(frames * 800, dtype="<f4")
for at, clip in chunks:
    raw[at : at + len(clip)] += clip
chain = "highpass=f=80,equalizer=f=200:t=q:w=1:g=2,deesser=i=.3:m=.35:f=.62,acompressor=threshold=.11:ratio=3:attack=7:release=70:knee=2.5:detection=rms"
voice = ff(
    ["-f", "f32le", "-ar", str(rate), "-ac", "1", "-i", "pipe:0", "-af", chain],
    raw.tobytes(),
)
voice = np.pad(voice, (0, max(0, len(raw) - len(voice))))[: len(raw)]
voice *= 0.81 / max(abs(voice))
wav(PUB / "narration.wav", voice)
(EP / "voice-edit.json").write_text(
    json.dumps(
        {
            "frames": frames,
            "fps": 60,
            "voiceChain": chain,
            "selections": {
                "alex": "Ujyn17YnLcSbOkLmvD6v",
                "opus": "YQTVxzr0Q9wcX9WlW92s",
            },
            "islands": edits,
        },
        indent=2,
    )
    + "\n"
)
print(frames, frames / 60)
