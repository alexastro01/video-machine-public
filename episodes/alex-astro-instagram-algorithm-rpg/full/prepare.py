"""Build both the scene timeline and final chiptune mix from the recorded words."""

import hashlib, json, math, re, subprocess, wave
from pathlib import Path
import numpy as np

here = Path(__file__).resolve().parent
ep = here.parent
repo = ep.parents[1]
pub = repo / "public" / "episodes" / ep.name
media = pub / "full"
sr = 48000
fps = 60
block = sr // fps


def load(p):
    return json.loads(p.read_text())


def save(p, v):
    p.write_text(json.dumps(v, indent=2, ensure_ascii=False) + "\n")


def wav(p):
    with wave.open(str(p), "rb") as w:
        assert w.getframerate() == sr and w.getnchannels() == 1
        return (
            np.frombuffer(w.readframes(w.getnframes()), "<i2").astype("float32") / 32768
        )


def put(p, x):
    with wave.open(str(p), "wb") as w:
        w.setparams((1, 2, sr, 0, "NONE", "not compressed"))
        w.writeframes(
            (np.clip(x, -0.9999, 0.9999) * 32767).round().astype("<i2").tobytes()
        )


def meter(signal):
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
        "ebur128=peak=true",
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
    return [
        float(re.search(pattern, log)[1])
        for pattern in (r"I:\s*(-?[.\d]+) LUFS", r"Peak:\s*(-?[.\d]+) dBFS")
    ]


script = load(ep / "script.json")
tokens = [w for beat in script for line in beat["lines"] for w in line.split()]
marks = load(here / "transcript.json")
assert (
    marks["sha256"]
    == hashlib.sha256((media / "narration.wav").read_bytes()).hexdigest()
)
assert [p["text"] for p in marks["words"]] == tokens
voice = wav(media / "narration.wav")
frames = len(voice) // block
assert len(voice) == frames * block
starts = [round(w["start"] * fps) for w in marks["words"]]
starts[0] = 0
ends = [min(frames - 1, math.ceil(w["end"] * fps)) for w in marks["words"]]
anchors = {
    "twelve": 0,
    "views": 1,
    "blame": 3,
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
    "road": 32,
    "three": 34,
    "way": 39,
    "gate1": 40,
    "hourglass": 44,
    "howLong": 45,
    "stay": 49,
    "watch": 52,
    "end": 55,
    "swing": 58,
    "pass1": 60,
    "gate2": 61,
    "heart": 64,
    "likes": 66,
    "hereToo": 69,
    "weigh": 71,
    "folks": 77,
    "follow": 79,
    "you": 80,
    "gate3": 81,
    "portal": 84,
    "planeDoor": 86,
    "sendAction": 90,
    "reach": 94,
    "strangers": 95,
    "more": 96,
    "recap": 97,
    "watchTime": 98,
    "reLikes": 100,
    "reSends": 102,
    "bigThree": 105,
    "head": 109,
    "mosseri": 112,
    "question": 113,
    "secret": 115,
    "pressing": 118,
    "send": 119,
    "reply": 120,
    "now": 125,
    "friend": 128,
}
cues = {k: starts[i] for k, i in anchors.items()}
cues["split"] = starts[17] + 2
cues["gateOpen"] = starts[58] + 2
cues["planeThrough"] = starts[92]
cues["lit"] = starts[95]
lasts = [
    1,
    3,
    6,
    8,
    9,
    11,
    13,
    16,
    17,
    19,
    21,
    24,
    27,
    29,
    32,
    35,
    39,
    42,
    44,
    47,
    49,
    52,
    55,
    58,
    60,
    63,
    65,
    67,
    69,
    73,
    75,
    77,
    80,
    83,
    84,
    87,
    90,
    92,
    94,
    96,
    99,
    102,
    105,
    108,
    110,
    112,
    116,
    119,
    123,
    125,
    128,
]


def pages(last_indexes):
    left = 0
    result = []
    for last in last_indexes:
        stop = starts[last + 1] if last + 1 < len(tokens) else frames - 1
        result.append(
            {
                "first": left,
                "last": last,
                "start": starts[left],
                "end": stop,
                "text": " ".join(tokens[left : last + 1]),
            }
        )
        left = last + 1
    assert left == len(tokens)
    return result


groups = pages(lasts)
portrait = pages([112, 119, 123, 128])[1:]
rhymes = [8, 17, 27, 39, 49, 60, 69, 80, 87, 96, 105, 112, 119, 128]


def walk(a, b, step=17):
    return list(range(max(0, a), b, step))


steps = sorted(
    set(
        walk(cues["wrong"] - 5, cues["wrong"] + 29, 16)
        + walk(cues["your"], cues["hourglass"], 17)
        + walk(cues["pass1"] - 8, cues["heart"], 18)
        + walk(cues["you"] - 4, cues["portal"], 18)
    )
)
edit = {
    "frames": frames,
    "words": tokens,
    "starts": starts,
    "ends": ends,
    "pages": groups,
    "portraitPages": portrait,
    "rhymes": rhymes,
    "cues": cues,
    "steps": steps,
}
save(here / "timing.json", edit)


def ms(f):
    return round(f * 1000 / fps)


save(
    ep / "captions.json",
    [
        {
            "text": g["text"],
            "startMs": ms(g["start"]),
            "endMs": ms(g["end"]),
            "timestampMs": ms(g["start"]),
            "confidence": None,
        }
        for g in [item for item in groups if item["last"] < 113] + portrait
    ],
)
(ep / "narration.txt").write_text(
    "\n".join(line for b in script for line in b["lines"]) + "\n"
)
actions = [
    "reveal",
    "split-boss",
    "scatter",
    "open-hourglass",
    "heart-shrine",
    "send-portal",
    "map-signals",
    "handoff",
    "turn",
]
sets = [
    "ruin-road",
    "ruin-road",
    "ruin-road",
    "hourglass-court",
    "heart-court",
    "portal-court",
    "portal-court",
    "portal-court",
    "portal-court",
]
n = 0
scenes = []
for ix, b in enumerate(script):
    count = sum(len(line.split()) for line in b["lines"])
    start = starts[n]
    end = starts[n + count] if n + count < len(tokens) else frames
    scenes.append(
        {
            "id": b["beat"],
            "action": actions[ix],
            "label": b["beat"].capitalize(),
            "set": sets[ix],
            "anchor": " ".join(tokens[n : n + 2]),
            "start": start / fps,
            "duration": (end - start) / fps,
        }
    )
    n += count
prefix = "episodes/" + ep.name + "/full/"
save(
    ep / "episode.json",
    {
        "version": 1,
        "id": ep.name,
        "project": "alex-astro",
        "renderer": "remotion",
        "world": "instagram-rpg",
        "rpgCut": "quest",
        "title": "How Does the Instagram Algorithm ACTUALLY Work?",
        "premise": "Alex follows a twelve-view Reel through the watch-time gate, follower heart shrine and sending portal.",
        "fiction": False,
        "duration": frames / fps,
        "aspectRatio": "9:16",
        "fps": fps,
        "cast": ["alex", "opus", "astra", "gemini"],
        "scenes": scenes,
        "audio": {
            "narration": prefix + "narration.wav",
            "effects": prefix + "effects.wav",
            "music": prefix + "silence.wav",
            "narrationOffset": 0,
            "narrationTail": 0,
        },
    },
)
effects = np.zeros_like(voice)
events = []
sfx = {p.stem: wav(p) for p in (pub / "sfx").glob("*.wav")}


def cue(f, name, db):
    a = round(f) * block
    clip = sfx[name]
    n = min(len(clip), len(effects) - a)
    if n <= 0 or a < 0:
        return
    segment = voice[max(0, a - 11000) : min(len(voice), a + 11000)]
    ref = max(0.065, float(np.sqrt(np.mean(segment**2))))
    active = clip[np.abs(clip) > max(abs(clip)) * 0.12]
    gain = ref * 10 ** (db / 20) / max(0.001, np.sqrt(np.mean(active**2)))
    effects[a : a + n] += clip[:n] * gain
    events.append({"frame": f, "cue": name, "relativeDb": db})


cue(cues["blame"] + 3, "cackle", -11)
cue(cues["split"], "poof", -10.5)
for ix, frame in enumerate(steps):
    cue(frame, "step-l" if ix % 2 == 0 else "step-r", -14)
cue(cues["gateOpen"], "chime", -10.7)
for frame in [cues["likes"], cues["weigh"] + 4, cues["follow"] + 3]:
    cue(frame, "heart", -12)
cue(cues["sendAction"] + 4, "portal", -11)
cue(cues["lit"], "chime", -13)
put(media / "effects.wav", effects)
put(media / "silence.wav", np.zeros_like(voice))
raw = (voice + effects).astype("<f4")
gain = -14 - meter(raw)[0]
for _ in range(5):
    chain = f"volume={gain:.4f}dB,aresample=192000,alimiter=limit=.866:level=false:attack=4:release=65:latency=1,aresample=48000"
    ff = [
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
    master = np.frombuffer(subprocess.check_output(ff, input=raw.tobytes()), "<f4")[
        : len(raw)
    ]
    loud, peak = meter(master)
    if abs(loud + 14) < 0.052:
        break
    gain += -14 - loud
put(media / "mix.wav", master)
save(
    here / "sound.json",
    {
        "events": events,
        "music": False,
        "lufs": loud,
        "peak": peak,
        "speaker": "mono",
        "source": "Saved episode chiptune one-shots with the original FASTEDITOR envelope references.",
    },
)
print(
    f"Prepared {frames / fps:.2f} s, {len(tokens)} recorded words, {len(groups)} field-caption groups, {len(events)} chiptune cues, {loud:.1f} LUFS."
)
