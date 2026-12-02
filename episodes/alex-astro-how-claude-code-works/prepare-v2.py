"""Compile the locked voice, flat-stage animation cues, captions and mono master."""

import hashlib
import json
import math
import subprocess
import wave
from array import array
from pathlib import Path

EP = Path(__file__).resolve().parent
PUB = Path("public/episodes") / EP.name
DST = PUB / "v2"


def read(name):
    return json.loads((EP / name).read_text())


def save(name, value):
    (EP / name).write_text(json.dumps(value, ensure_ascii=False, indent=2) + "\n")


def wav(p):
    with wave.open(str(p), "rb") as io:
        assert (io.getnchannels(), io.getframerate(), io.getsampwidth()) == (
            1,
            48000,
            2,
        )
        a = array("h")
        a.frombytes(io.readframes(io.getnframes()))
        return a


def write(p, data):
    with wave.open(str(p), "wb") as io:
        io.setparams((1, 2, 48000, 0, "NONE", "not compressed"))
        io.writeframes(data.tobytes())


fps = 60
rec = read("alignment-v2.json")
direction = read("direction-v2.json")
audio = read("edit-v2.json")
assert rec["sha256"] == hashlib.sha256((DST / "narration.wav").read_bytes()).hexdigest()
w = rec["words"]
tokens = [e["text"] for e in w]
assert tokens == (EP / "narration.txt").read_text().split()
w[0]["start"] = 0
frames = audio["frames"]
at = [math.floor(e["start"] * fps + 0.5) for e in w]
end = [math.ceil(e["end"] * fps) for e in w]
at[0] = 0
long_gaps = [i for i in range(1, len(w)) if w[i]["start"] - w[i - 1]["end"] > 0.251]
assert long_gaps == audio["deliberateBefore"], long_gaps
named = {
    "design": 1,
    "simple": 8,
    "type": 10,
    "bug": 13,
    "fixed": 16,
    "model": 17,
    "files": 23,
    "runNothing": 26,
    "text": 31,
    "context": 32,
    "index": 40,
    "grep": 42,
    "glob": 46,
    "open": 47,
    "read": 50,
    "loop": 51,
    "askRun": 53,
    "cmd": 57,
    "red1": 60,
    "error": 62,
    "back": 64,
    "red2": 66,
    "again": 67,
    "green": 70,
    "permissions": 71,
    "risky": 78,
    "asks": 80,
    "memory": 81,
    "fresh": 84,
    "yourNote": 90,
    "itsNote": 91,
    "history": 97,
    "long": 103,
    "summarize": 105,
    "keep": 108,
    "recap": 110,
    "loopWord": 116,
    "stepRead": 117,
    "stepAct": 118,
    "stepCheck": 119,
    "stepRepeat": 120,
    "payoff": 121,
    "sentence": 124,
    "working": 126,
    "send": 128,
    "friend": 132,
    "auto": 137,
}
q = {key: at[index] for key, index in named.items()}
q["no"] = max(at[80] + 2, end[80] - 7)
pages = []
captions = []
previous = -1
for index, (last, key) in enumerate(direction["captionGroups"]):
    first = previous + 1
    assert 1 <= last - first + 1 <= 3 and first <= key <= last
    stop = at[last + 1] if last + 1 < len(w) else frames - 1
    pages.append(
        {"first": first, "last": last, "key": key, "start": at[first], "end": stop}
    )
    captions.append(
        {
            "text": " ".join(tokens[first : last + 1]),
            "startMs": round(at[first] * 1000 / fps),
            "endMs": round(stop * 1000 / fps),
            "timestampMs": round(at[first] * 1000 / fps),
            "confidence": None,
        }
    )
    previous = last
assert previous == len(w) - 1
poses = [{"at": at[i], "name": name} for i, name in direction["poses"]]
poses.extend(
    [{"at": q["no"] - 4, "name": "strike"}, {"at": q["no"] + 8, "name": "recoil"}]
)
poses.sort(key=lambda e: e["at"])
stages = [
    0,
    q["model"],
    direction["counterFrame"],
    q["context"],
    q["loop"],
    q["permissions"],
    q["memory"],
    q["history"],
    q["recap"],
    q["payoff"],
]
flat = {
    "frames": frames,
    "words": tokens,
    "ends": end,
    "pages": pages,
    "poses": poses,
    "stresses": [at[i] for i in direction["stressWords"]],
    "stages": stages,
    "counter": direction["counterFrame"],
}
old = read("edits/v1/episode.json")
episode = {
    **old,
    "title": direction["title"],
    "duration": frames / fps,
    "claudeEdit": {
        "cues": q,
        "wordFrames": at,
        "ui": old["claudeEdit"]["ui"],
        "flat": flat,
    },
}
base = f"episodes/{EP.name}/v2/"
episode["audio"] = {
    "narration": base + "narration.wav",
    "effects": base + "effects.wav",
    "music": base + "music.wav",
    "narrationOffset": 0,
    "narrationTail": 0,
}
# Scene spans follow the final performance. The on-screen insert shares a spoken beat.
starts = [
    0,
    q["model"],
    q["context"],
    q["loop"],
    q["permissions"],
    q["memory"],
    q["history"],
    q["recap"],
    q["payoff"],
    q["send"],
    frames,
]
for i, row in enumerate(episode["scenes"]):
    row["start"] = starts[i] / fps
    row["duration"] = (starts[i + 1] - starts[i]) / fps
episode["scenes"][0]["label"] = "Alex opens the flat terminal"
save("episode.json", episode)
save("captions.json", captions)
save(
    "transcript-source.json",
    {**rec, "words": w, "firstOnset": "Initial /l/ is audible in frame zero."},
)
voice = wav(DST / "narration.wav")
assert len(voice) == frames * 800
sounds = {
    s: wav(PUB / "sfx" / (s + ".wav"))
    for s in ("key", "pop", "swipe", "right", "wrong")
}
sounds["slam"] = wav(DST / "slam.wav")
# An accent is audible at the named frame, including the whoosh's rising lead.
events = []


def cue(frame, kind, job, level=-11.0, accent=0):
    events.append(
        {
            "frame": frame,
            "kind": kind,
            "purpose": job,
            "relativeDb": level,
            "sourceAccent": accent,
        }
    )


for page in pages:
    cue(at[page["key"]], "pop", "caption", -11.8)
for frame in stages:
    cue(frame, "pop", "card", -11.1)
for frame in [q["context"], q["loop"], q["permissions"], q["memory"], q["recap"]]:
    cue(frame, "swipe", "stage", -11.8, 0.16)
for name in (
    "grep",
    "glob",
    "open",
    "yourNote",
    "itsNote",
    "summarize",
    "keep",
    "payoff",
    "send",
):
    cue(q[name], "pop", name, -11.4)
for name in ("red1", "red2"):
    cue(q[name], "wrong", name, -10.8, 0.011)
for name in ("fixed", "green"):
    cue(q[name], "right", name, -11, 0.013)
cue(q["no"], "slam", "physical contact", -10.1, 0.007)
cue(q["friend"], "swipe", "send", -11.9, 0.16)
# Co-located UI and caption pops share their physical hit.
events.sort(key=lambda e: e["frame"])
used = set()
levels = {}
effects = array("i", [0]) * len(voice)


def rms(x):
    return math.sqrt(sum(v * v for v in x) / max(1, len(x)))


for e in events:
    f = e["frame"]
    kind = e["kind"]
    a = (f, kind)
    if a in used:
        continue
    used.add(a)
    time = f * 800
    clip = sounds[kind]
    left = max(0, time - 10560)
    right = min(len(voice), time + 10560)
    ref = rms(voice[left:right])
    ref = max(1350, ref)
    # Compare active-window RMS, excluding silent tails from the measurement.
    if kind not in levels:
        threshold = max(abs(z) for z in clip) * 0.09
        levels[kind] = rms([x for x in clip if abs(x) > threshold])
    gain = ref * 10 ** (e["relativeDb"] / 20) / levels[kind]
    start = time - round(e["sourceAccent"] * 48000)
    for j in range(max(0, -start), min(len(clip), len(voice) - start)):
        effects[start + j] += round(clip[j] * gain)
save("sound-cues-v2.json", events)
write(DST / "effects.wav", array("h", (max(-32767, min(32767, x)) for x in effects)))
write(DST / "music.wav", array("h", [0]) * len(voice))
# Use float throughout summing and limiting. The two-pass EBU measurement uses
# the same mono channel layout that is delivered to the player.
raw = array("f", ((v + s) / 32768 for v, s in zip(voice, effects))).tobytes()
input_args = [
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
    "pipe:0",
]


def measure(data):
    r = subprocess.run(
        input_args
        + [
            "-af",
            "loudnorm=I=-14.0:TP=-1.05:LRA=7:print_format=json",
            "-f",
            "null",
            "-",
        ],
        input=data,
        stdout=subprocess.DEVNULL,
        stderr=subprocess.PIPE,
        check=True,
    )
    return json.loads("{" + r.stderr.decode().rsplit("{", 1)[1].split("}", 1)[0] + "}")


m = measure(raw)
# Oversample before limiting so intersample peaks are included.
drive = -14 - float(m["input_i"])


def master(gain):
    chain = f"volume={gain:.5f}dB,aresample=192000,alimiter=limit=0.879:level=false:attack=4:release=55:latency=1,aresample=48000"
    return subprocess.check_output(
        input_args + ["-v", "error", "-af", chain, "-f", "f32le", "-"], input=raw
    )


for _ in range(4):
    data = master(drive)
    m2 = measure(data)
    residual = -14 - float(m2["input_i"])
    if abs(residual) < 0.035:
        break
    drive += residual
values = array("f")
values.frombytes(data)
assert abs(len(values) - len(voice)) < 4
pcm = array(
    "h", (max(-32767, min(32767, round(x * 32767))) for x in values[: len(voice)])
)
if len(pcm) < len(voice):
    pcm.extend([0] * (len(voice) - len(pcm)))
write(DST / "mix.wav", pcm)
save(
    "master-v2.json",
    {
        "mono": True,
        "music": False,
        "voiceChain": audio["voiceChain"],
        "limiter": "192 kHz oversampled, -1 dBTP delivery ceiling with AAC headroom",
        "measuredPcm": m2,
        "gainDb": drive,
        "soundEvents": len(events),
    },
)
print(
    frames,
    "frames;",
    len(w),
    "words;",
    len(pages),
    "caption phrases;",
    m2["input_i"],
    "LUFS",
)
