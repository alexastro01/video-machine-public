"""Map true dialogue onsets to the game, synthesize its six chip cues, and master both cuts."""

import hashlib, json, math, subprocess, wave
from pathlib import Path
import re
import numpy as np

EP = Path(__file__).resolve().parent
PUB = Path("public/episodes") / EP.name
SFX = PUB / "sfx"
SFX.mkdir(exist_ok=True)
rate = 48000
fps = 60


def read(name):
    return json.loads((EP / name).read_text())


def save(name, data):
    (EP / name).write_text(json.dumps(data, indent=2, ensure_ascii=False) + "\n")


def write_wav(path, data):
    with wave.open(str(path), "wb") as dest:
        dest.setparams((1, 2, rate, 0, "NONE", "not compressed"))
        dest.writeframes(
            (np.clip(data, -0.9999, 0.9999) * 32767).round().astype("<i2").tobytes()
        )


def wav(path):
    with wave.open(str(path), "rb") as s:
        return (
            np.frombuffer(s.readframes(s.getnframes()), dtype="<i2").astype("float32")
            / 32768
        )


rec = read("transcript-source.json")
w = rec["words"]
tokens = [a["text"] for a in w]
assert (
    rec["sha256"] == hashlib.sha256((PUB / "narration.wav").read_bytes()).hexdigest()
    and tokens == (EP / "narration.txt").read_text().split()
)
frames = read("voice-edit.json")["frames"]
starts = [round(v["start"] * fps) for v in w]
starts[0] = 0
ends = [math.ceil(v["end"] * fps) for v in w]
# Each semantic group has its own readable length. The two speaker handoffs share the same word clock.
lasts = [1, 3, 6, 8, 9, 11, 13, 16, 17, 19, 21, 24, 27, 29, 32, 35, 39]
pages = []
cap = []
left = 0
for last in lasts:
    stop = starts[last + 1] if last + 1 < len(w) else frames
    text = " ".join(tokens[left : last + 1])
    pages.append(
        {"first": left, "last": last, "start": starts[left], "end": stop, "text": text}
    )
    cap.append(
        {
            "text": text,
            "startMs": int(starts[left] * 1000 / fps + 0.5),
            "endMs": int(stop * 1000 / fps + 0.5),
            "timestampMs": int(starts[left] * 1000 / fps + 0.5),
            "confidence": None,
        }
    )
    left = last + 1
# The portrait layout uses longer readable sentence fragments on the right.
phrases = []
left = 0
for last in (1, 8, 9, 13, 17, 21, 27, 32, 39):
    phrases.append(
        {
            "first": left,
            "last": last,
            "start": starts[left],
            "end": starts[last + 1] if last + 1 < len(w) else frames,
            "text": " ".join(tokens[left : last + 1]),
        }
    )
    left = last + 1
q = {
    key: starts[i]
    for key, i in {
        "twelve": 0,
        "views": 1,
        "algorithm": 3,
        "me": 8,
        "wrong": 9,
        "one": 12,
        "whole": 16,
        "family": 17,
        "feed": 18,
        "stories": 19,
        "explore": 20,
        "reels": 21,
        "each": 22,
        "say": 27,
        "your": 28,
        "route": 29,
        "road": 32,
        "three": 34,
        "gates": 35,
        "way": 39,
    }.items()
}
q["split"] = q["family"] + 4
walk = list(range(q["your"] + 3, frames - 6, 15))
edit = {
    "frames": frames,
    "words": tokens,
    "starts": starts,
    "ends": ends,
    "pages": pages,
    "phrases": phrases,
    "rhymes": [8, 17, 27, 39],
    "cues": q,
    "steps": walk,
}
save("timing.json", edit)
save("captions.json", cap)


def srt_time(frame):
    ms = round(frame * 1000 / fps)
    minutes, sec = divmod(ms // 1000, 60)
    return f"{minutes // 60:02d}:{minutes % 60:02d}:{sec:02d},{ms % 1000:03d}"


(EP / "portrait-captions.srt").write_text(
    "\n\n".join(
        f"{i}\n{srt_time(p['start'])} --> {srt_time(p['end'])}\n{p['text']}"
        for i, p in enumerate(phrases, 1)
    )
    + "\n"
)

begins = [0, q["wrong"], q["feed"], q["your"], frames]
scenes = [
    {
        "id": key,
        "action": act,
        "label": label,
        "set": "ruin-road",
        "anchor": a,
        "start": begins[i] / 60,
        "duration": (begins[i + 1] - begins[i]) / 60,
    }
    for i, (key, act, label, a) in enumerate(
        [
            ("boss", "reveal", "Alex reads twelve views", "Twelve views"),
            ("family", "split-boss", "Opus faces the boss and it splits", "Wrong"),
            (
                "crossroads",
                "scatter",
                "The five monsters take their roads",
                "Feed, Stories",
            ),
            ("reels-road", "step", "The party follows Reels north", "Your Reel"),
        ]
    )
]
save(
    "episode.json",
    {
        "version": 1,
        "id": EP.name,
        "project": "alex-astro",
        "renderer": "remotion",
        "world": "instagram-rpg",
        "title": "How Does the Instagram Algorithm ACTUALLY Work?",
        "premise": "Alex and his party meet five ranking monsters at the Reels crossroads.",
        "fiction": False,
        "duration": frames / 60,
        "aspectRatio": "9:16",
        "fps": 60,
        "cast": ["alex", "opus", "astra", "gemini"],
        "scenes": scenes,
        "audio": {
            "narration": "episodes/" + EP.name + "/narration.wav",
            "music": "episodes/" + EP.name + "/silence.wav",
            "effects": "episodes/" + EP.name + "/effects.wav",
            "narrationOffset": 0,
            "narrationTail": 0,
        },
    },
)
# Chip timbres. The preferred FASTEDITOR pop and sharp swoosh supply their transient shapes.
envelopes = read("chip-envelopes.json")
pop_shape = np.asarray(envelopes["pop"])
swish_shape = np.asarray(envelopes["swoosh"])
rng = np.random.default_rng(786)


def synth(tone, duration):
    t = np.arange(round(rate * duration)) / rate

    def pulse(a, b, amp=0.5, duty=0.30):
        return amp * np.where(
            (np.cumsum(np.linspace(a, b, len(t)) / rate) % 1) < duty, 1.0, -1.0
        )

    def noise(hz):
        count = math.ceil(duration * hz) + 1
        return rng.choice([-1.0, 1.0], count)[
            np.minimum((t * hz).astype(int), count - 1)
        ]

    def env(x):
        return np.interp(t / duration, np.linspace(0, 1, len(x)), x)

    if tone.startswith("step"):
        a = 135 if tone.endswith("l") else 108
        s = (pulse(a, 48, 0.31) + noise(3900) * 0.68) * np.exp(-55 * t)
    elif tone == "poof":
        s = (
            (noise(7900) * 0.8 + pulse(780, 55, 0.24))
            * np.exp(-12 * t)
            * (0.65 + 0.35 * env(pop_shape))
        )
    elif tone == "cackle":
        s = np.zeros_like(t)
        for i, (at, fr) in enumerate([(0, 220), (0.112, 188), (0.233, 153)]):
            segment = np.maximum(0, t - at)
            bite = np.where(
                (t >= at) & (segment < 0.117),
                np.sin(np.pi * np.minimum(1, segment / 0.117)) ** 1.6,
                0,
            )
            s += (
                pulse(fr * 1.6, fr * 0.75, 0.38, 0.19)
                + pulse(fr * 2.9, fr * 1.5, 0.21, 0.38)
            ) * bite
    elif tone == "chime":
        s = np.zeros_like(t)
        for i, (at, fr) in enumerate([(0, 659.25), (0.069, 830.61), (0.145, 1046.5)]):
            age = np.maximum(0, t - at)
            s += (
                np.sin(2 * np.pi * fr * age) * np.exp(-age * 16) * (t >= at) * 0.6
                + np.sin(2 * np.pi * fr * 2 * age)
                * np.exp(-age * 28)
                * (t >= at)
                * 0.13
            )
    elif tone == "heart":
        s = (
            (pulse(560, 910, 0.32, 0.25) + pulse(880, 1200, 0.13, 0.4))
            * np.exp(-18 * t)
            * (0.65 + 0.35 * env(pop_shape))
        )
    else:
        s = (
            (noise(6400) * 0.37 + pulse(145, 1260, 0.24, 0.18) + pulse(217, 1780, 0.15))
            * env(swish_shape)
            * np.sin(np.pi * t / duration) ** 0.7
        )
    s = np.convolve(s, [0.18, 0.35, 0.31, 0.16], mode="same")
    fade = 72
    s[:fade] *= np.linspace(0, 1, fade)
    s[-fade:] *= np.linspace(1, 0, fade)
    return (np.round(s * 126) / 126) * (0.74 / max(abs(s)))


durations = {
    "step-l": 0.084,
    "step-r": 0.085,
    "cackle": 0.375,
    "poof": 0.24,
    "chime": 0.46,
    "heart": 0.15,
    "portal": 0.42,
}
sounds = {k: synth(k, d) for k, d in durations.items()}
for k, v in sounds.items():
    write_wav(SFX / (k + ".wav"), v)
voice = wav(PUB / "narration.wav")
assert len(voice) == frames * 800
effects = np.zeros_like(voice)
events = []


def stamp(f, key, db):
    a = int(f) * 800
    if a < 0 or a >= len(voice):
        return
    sound = sounds[key]
    wref = voice[max(0, a - 12000) : min(len(voice), a + 12000)]
    ref = max(0.052, float(np.sqrt(np.mean(wref * wref))))
    active = sound[abs(sound) > max(abs(sound)) * 0.12]
    s = sound * (ref / (np.sqrt(np.mean(active * active)) + 1e-6)) * 10 ** (db / 20)
    n = min(len(s), len(voice) - a)
    effects[a : a + n] += s[:n]
    events.append({"frame": f, "cue": key, "relativeDb": db})


stamp(q["views"] - 2, "step-r", -12)
stamp(q["algorithm"] + 5, "cackle", -11)
stamp(q["wrong"] - 5, "step-l", -12)
stamp(q["wrong"] + 13, "step-r", -12)
stamp(q["split"], "poof", -10.6)
for i, key in enumerate(["feed", "stories", "explore", "reels"]):
    stamp(q[key] + 2, "step-l" if i % 2 else "step-r", -13)
for i, f in enumerate(walk):
    stamp(f, "step-l" if i % 2 == 0 else "step-r", -13)
write_wav(PUB / "effects.wav", effects)
write_wav(PUB / "silence.wav", np.zeros_like(voice))
raw = (voice + effects).astype("<f4").tobytes()
base = [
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
]


def measure(data):
    report = (
        subprocess.run(
            base + ["-af", "ebur128=peak=true", "-f", "null", "-"],
            input=data,
            capture_output=True,
            check=True,
        )
        .stderr.decode()
        .rsplit("Summary:", 1)[1]
    )
    return {
        "input_i": float(re.search(r"I:\s*(-?[0-9.]+) LUFS", report)[1]),
        "input_tp": float(re.search(r"Peak:\s*(-?[0-9.]+) dBFS", report)[1]),
    }


gain = -14 - float(measure(raw)["input_i"])
for attempt in range(4):
    chain = f"volume={gain:.5f}dB,aresample=192000,alimiter=limit=.872:level=false:attack=4:release=55:latency=1,aresample=48000"
    mix = subprocess.check_output(
        base + ["-v", "error", "-af", chain, "-f", "f32le", "-"], input=raw
    )
    m = measure(mix)
    delta = -14 - float(m["input_i"])
    if abs(delta) < 0.05:
        break
    gain += delta
write_wav(PUB / "mix.wav", np.frombuffer(mix, dtype="<f4")[: len(voice)])
save(
    "sound.json",
    {
        "events": events,
        "effects": durations,
        "libraryEnvelopes": [
            "mix/floraphonic-ui-pop-up-5-197889.mp3",
            "Swishes/Sharp swoosh.wav",
        ],
        "synthesis": "Pulse, triangle-like harmonic chime and clocked noise. No music.",
        "lufs": float(m["input_i"]),
        "peak": float(m["input_tp"]),
    },
)
print(
    frames,
    "frames,",
    len(w),
    "spoken words,",
    len(events),
    "cues,",
    m["input_i"],
    "LUFS",
)
