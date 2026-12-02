"""Prepare word-timed shots, caption groups and the local mix for the approved take."""

from array import array
import hashlib, json, math, wave
from pathlib import Path

ep = Path(__file__).resolve().parent
pub = Path("public/episodes") / ep.name
read = lambda name: json.loads((ep / name).read_text())


def save(name, value):
    (ep / name).write_text(json.dumps(value, indent=2, ensure_ascii=False) + "\n")


def wav(file):
    with wave.open(str(file), "rb") as w:
        assert (w.getsampwidth(), w.getnchannels(), w.getframerate()) == (2, 1, 48000)
        a = array("h")
        a.frombytes(w.readframes(w.getnframes()))
        return a


def write(name, values, channels=1):
    with wave.open(str(pub / name), "wb") as w:
        w.setparams((channels, 2, 48000, 0, "NONE", "not compressed"))
        w.writeframes(values.tobytes())


d = read("direction.json")
fps = d["fps"]
duration = d["frames"] / fps
audio = read("transcript-source.json")
voice = pub / "narration.wav"
if hashlib.sha256(voice.read_bytes()).hexdigest() != audio["sha256"]:
    raise ValueError("Re-align the edited Alex recording first")
words = audio["words"]
tokens = [w["text"] for w in words]
assert tokens == (ep / "narration.txt").read_text().split()
assert tokens == " ".join(s["voice"] for s in d["sections"]).split()
frames = [math.ceil(w["start"] * fps) for w in words]
indices = {
    "design": 1,
    "simple": 8,
    "type": 9,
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
    "itsNote": 94,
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
cues = {k: frames[i] for k, i in indices.items()}
cues["no"] = math.ceil(words[80]["end"] * fps) + 13
# Main state changes use the director's marks. Local object actions use spoken word onsets.
for section in d["sections"]:
    if section["id"] in cues and section["id"] not in ("open", "send"):
        cues[section["id"]] = round(section["start"] * fps)
cues["send"] = 47 * fps
runs = read("test-results.json")
assert [r["pass"] for r in runs] == [False, False, True] and d["ui"]["outputs"] == [
    json.dumps(r["actual"]) for r in runs
]
labels = [
    "Exploded Claude Code terminal",
    "The model by itself",
    "Search and read the project",
    "Run, return the error, revise",
    "Ask before running a command",
    "Project instructions and auto memory",
    "Compact a long conversation",
    "Read, act, check, repeat",
    "The same prompt and a passing test",
    "Send the working example",
]
acts = [
    "reveal",
    "handoff",
    "scan",
    "repair-build",
    "tap",
    "save-memory",
    "preserve",
    "handoff",
    "reveal",
    "handoff",
]
shots = []
for i, row in enumerate(d["sections"]):
    end = d["sections"][i + 1]["start"] if i + 1 < len(d["sections"]) else duration
    shots.append(
        dict(
            id=row["id"],
            set="developer-ui",
            action=acts[i],
            label=labels[i],
            anchor=row["voice"].split(".")[0].strip(),
            start=row["start"],
            duration=end - row["start"],
        )
    )
base = "episodes/" + ep.name + "/"
save(
    "episode.json",
    dict(
        version=1,
        id=ep.name,
        project="alex-astro",
        renderer="remotion",
        world="claude-design",
        title=d["title"],
        premise="A single bug fix passes through Claude Code's local tools, permission checks and session memory.",
        fiction=False,
        duration=duration,
        aspectRatio="9:16",
        fps=fps,
        cast=["alex"],
        claudeEdit=dict(cues=cues, wordFrames=frames, ui=d["ui"]),
        scenes=shots,
        audio=dict(
            narration=base + "narration.wav",
            effects=base + "effects.wav",
            music=base + "music.wav",
            narrationOffset=0,
            narrationTail=0,
        ),
    ),
)
starts = [
    0,
    2,
    4,
    6,
    9,
    11,
    14,
    17,
    20,
    24,
    28,
    32,
    35,
    39,
    41,
    43,
    46,
    47,
    50,
    51,
    54,
    57,
    59,
    61,
    63,
    65,
    68,
    71,
    75,
    77,
    79,
    81,
    83,
    85,
    87,
    91,
    93,
    97,
    99,
    101,
    104,
    107,
    110,
    112,
    114,
    117,
    119,
    121,
    123,
    125,
    128,
    131,
    134,
    136,
]
caps = []
for n, left in enumerate(starts):
    right = starts[n + 1] if n + 1 < len(starts) else len(words)
    end = min(
        words[right]["start"] if right < len(words) else duration,
        words[right - 1]["end"] + 0.44,
    )
    caps.append(
        dict(
            text=" ".join(tokens[left:right]),
            startMs=round(words[left]["start"] * 1000),
            endMs=round(end * 1000),
            timestampMs=round(words[left]["start"] * 1000),
            confidence=None,
        )
    )
save("captions.json", caps)
sound = read("sound-sources.json")
# Offsets in frames place each audible accent on contact with the picture.
events = [
    ("design", "swipe", 0, 0.16),
    ("bug", "key", 0, 0),
    ("fixed", "right", 0, 0.012),
    ("files", "pop", 0, 0.015),
    ("grep", "key", 0, 0),
    ("glob", "pop", 0, 0.015),
    ("open", "key", 0, 0),
    ("read", "pop", 0, 0.015),
    ("cmd", "key", 0, 0),
    ("red1", "wrong", 0, 0.015),
    ("back", "pop", 0, 0.015),
    ("red2", "wrong", 0, 0.015),
    ("green", "right", 0, 0.012),
    ("risky", "pop", 0, 0.015),
    ("no", "key", 0, 0),
    ("fresh", "swipe", 0, 0.16),
    ("yourNote", "key", 0, 0),
    ("itsNote", "pop", 0, 0.015),
    ("summarize", "swipe", 0, 0.16),
    ("keep", "pop", 0, 0.015),
    ("stepRead", "pop", 0, 0.015),
    ("stepAct", "pop", 0, 0.015),
    ("stepCheck", "pop", 0, 0.015),
    ("stepRepeat", "pop", 0, 0.015),
    ("working", "right", 0, 0.012),
    ("friend", "swipe", 0, 0.16),
]
length = round(duration * 48000)
effects = array("i", [0]) * length
soundlog = []
for cue, kind, shift, accent in events:
    frame = cues[cue] + shift
    at = max(0, round((frame / fps - accent) * 48000))
    spec = sound[kind]
    data = wav(pub / "sfx" / (kind + ".wav"))
    db = spec["peakDbfs"] + (-2 if cue.startswith("step") else 2 if cue == "no" else 0)
    amp = 32767 * 10 ** (db / 20) / max(1, max(abs(k) for k in data))
    for i, v in enumerate(data[: length - at]):
        effects[at + i] += round(v * amp)
    soundlog.append(
        dict(event=cue, frame=frame, clip=kind, sourceAccent=accent, peakDbfs=db)
    )
save("sound-cues.json", soundlog)
write("effects.wav", array("h", effects))
write("music.wav", array("h", [0]) * length)
mix = array("i", effects)
for i, v in enumerate(wav(voice)[:length]):
    mix[i] += v
gain = min(1, 32767 * 10 ** (-1.9 / 20) / max(abs(v) for v in mix))
# Center Alex and the effects. Set the stereo delivery level with one gain,
# preserving the dynamics of the original take and leaving headroom on both channels.
channel_gain = gain * math.sqrt(0.5) * 10 ** (2.2 / 20)
center = array("h", (round(v * channel_gain) for v in mix))
stereo = array("h", [0]) * (2 * length)
stereo[::2] = center
stereo[1::2] = center
write("mix.wav", stereo, channels=2)
print(f"{len(shots)} sections, {len(words)} words and {length} samples")
