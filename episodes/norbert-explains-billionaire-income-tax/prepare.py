"""Conform the opening from Kai's saved take and the episode's paper and sound cues."""
import hashlib
import json
import math
import subprocess
import sys
from pathlib import Path

import numpy as np

ep = Path(__file__).resolve().parent
root = ep.parents[1]
pub = root / "public" / "episodes" / ep.name
sys.path.insert(0, str(root / "scripts"))
from dialogue_media import R, normal, pcm


def load(name):
    return json.loads((ep / name).read_text())


def save(name, value):
    (ep / name).write_text(json.dumps(value, indent=2, ensure_ascii=False) + "\n")


def write_stem(name, data, filters=None):
    count = 1 if data.ndim == 1 else data.shape[1]
    subprocess.run(
        ["ffmpeg", "-v", "error", "-y", "-f", "f32le", "-ar", str(R), "-ac", str(count),
         "-i", "-", *(["-af", filters] if filters else []), "-ar", str(R),
         "-c:a", "pcm_s24le", str(pub / name)],
        input=data.astype("<f4").tobytes(), check=True,
    )


plan, episode, alignment = load("opening.json"), load("episode.json"), load("alignment.json")
fps = episode["fps"]
take = pub / "kai-opening.mp3"
assert hashlib.sha256(take.read_bytes()).hexdigest() == alignment["sha256"]
source_words = alignment["words"]
words_spoken = [w["text"] for w in source_words]
groups = plan["captions"].split("|")
assert " ".join(groups).split() == words_spoken
assert (ep / "narration.txt").read_text().split()[:len(words_spoken)] == words_spoken
assert [normal(w["word"]) for w in load("take-independent.json")["words"]] == list(map(normal, words_spoken))

# Remove only measured quiet intervals, keeping the selected take at its recorded speed.
source = pcm(take)
cuts = [(a / fps, b / fps) for a, b in plan["silenceCutsInFrames"]]
pieces, cursor = [], 0
for a, b in cuts:
    lo, hi = round(a * R), round(b * R)
    assert cursor <= lo < hi and np.max(np.abs(source[lo:hi])) < 0.008
    assert all(w["end"] <= a or w["start"] >= b for w in source_words)
    pieces.append(source[cursor:lo])
    cursor = hi
pieces.append(source[cursor:])
voice = np.concatenate(pieces)
frames = math.ceil((len(voice) / R + plan["closingHold"]) * fps)
duration, samples = frames / fps, frames * (R // fps)


def conformed(t):
    return round(t - sum(b - a for a, b in cuts if b <= t), 5)


words = [{**w, "start": conformed(w["start"]), "end": conformed(w["end"])} for w in source_words]
save("transcript-source.json", {"take": take.name, "basis": alignment["model"], "words": words})


def anchor(phrase):
    search = [normal(w) for w in phrase.split()]
    text = [normal(w) for w in words_spoken]
    matches = [i for i in range(len(text)) if text[i:i + len(search)] == search]
    assert len(matches) == 1, phrase
    return math.ceil(words[matches[0]]["start"] * fps) / fps


events = {key: anchor(phrase) for key, phrase in plan["anchors"].items()}
captions, pos = [], 0
for group in groups:
    first = words[pos]["start"]
    pos += len(group.split())
    until = min(words[pos]["start"] if pos < len(words) else duration, words[pos-1]["end"] + .15)
    captions.append({"text": group, "startMs": round(first * 1000), "endMs": round(until * 1000),
                     "timestampMs": round(first * 1000), "confidence": None})
save("captions.json", captions)
save("edit.json", {"events": events, "frames": frames, "duration": duration})

scenes = [dict(s, start=0 if i == 0 else anchor(s["anchor"])) for i, s in enumerate(plan["scenes"])]
for i, scene in enumerate(scenes):
    scene["duration"] = (scenes[i+1]["start"] if i+1 < len(scenes) else duration) - scene["start"]
episode.update(duration=duration, scenes=scenes)
episode["audio"]["narrationTail"] = duration - words[-1]["end"]
save("episode.json", episode)

voice = np.pad(voice, (0, samples - len(voice)))
write_stem("narration.wav", voice, "highpass=f=65,acompressor=threshold=0.17:ratio=2:attack=8:release=60,loudnorm=I=-17:TP=-2.5:LRA=8")
voice = pcm(pub / "narration.wav")[:samples]
score = np.frombuffer(subprocess.check_output([
    "ffmpeg", "-v", "error", "-ss", str(plan["music"]["offset"]),
    "-i", str(root / "public" / plan["music"]["source"]), "-t", str(duration),
    "-ac", "2", "-ar", str(R), "-f", "f32le", "-",
]), "<f4").reshape(-1, 2).copy()
assert len(score) == samples
score *= .022 / np.sqrt(np.mean(score ** 2))
for edge, window in ((slice(0, 3840), np.linspace(0, 1, 3840)),
                     (slice(-14400, None), np.linspace(1, 0, 14400))):
    score[edge] *= window[:, None]
write_stem("music.wav", score)

effects = np.zeros(samples, np.float32)
cues = []
for cue in plan["effects"]:
    a, b = cue["trim"]
    clip = pcm(pub / "sfx" / cue["file"])[round(a * R):round(b * R)].copy()
    clip *= (10 ** (cue["peakDb"] / 20)) / max(np.max(np.abs(clip)), 1e-6)
    clip[:144] *= np.linspace(0, 1, 144)
    clip[-480:] *= np.linspace(1, 0, 480)
    accent = round((events[cue["anchor"]] + cue["offset"]) * fps) / fps
    start = round((accent - (cue["accent"] - a)) * R)
    assert 0 <= start and start + len(clip) <= len(effects), cue
    effects[start:start + len(clip)] += clip
    cues.append({"action": cue["action"], "file": cue["file"], "accentFrame": round(accent * fps)})
write_stem("effects.wav", effects)
mix = score + (voice + effects)[:, None]
write_stem("mix.wav", mix, "loudnorm=I=-16:TP=-1.8:LRA=8")
save("sound-cues.json", cues)
print(f"Prepared {len(words)} words and {frames} frames from Kai's opening take.")
