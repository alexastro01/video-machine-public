"""Conform the saved dialogue, time its actions to words and mix the cartridge effects."""
import hashlib
import json
import math
import os
from pathlib import Path
import subprocess
import sys
import tempfile

import numpy as np

here = Path(__file__).resolve().parent
episode_dir = here.parent
root = episode_dir.parents[1]
sys.path.insert(0, str(episode_dir))
from audio_tools import active_rms, audio_filter, meter, read, rms, save, sr, wav

def load(path):
    return json.loads(path.read_text())

plan = load(here / "cut.json")
opening = episode_dir / "opening"
episode = load(opening / "episode.json")
base = root / "public/episodes" / episode_dir.name
media = base / "full"
media.mkdir(exist_ok=True, parents=True)
fps = episode["fps"]
block = sr // fps
total = plan["frames"]
old_voice = read(base / "narration.wav")
voice = np.zeros(total * block)
voice[:len(old_voice)] = old_voice
effects = np.zeros_like(voice)
opening_fx = read(base / "effects.wav")
effects[:len(opening_fx)] = opening_fx
words = load(opening / "transcript-source.json")["words"]
dialogue, offsets = [], {}
take_log = []
recipe = {}
with tempfile.TemporaryDirectory() as temp:
    scratch = Path(temp)
    for take in plan["takes"]:
        name = take["id"]
        original = read(here / "takes" / (name + ".mp3"))
        parts = []
        for a, b in take["keep"]:
            part = original[round(a * sr):round(b * sr)].copy()
            edge = round(.002 * sr)
            part[:edge] *= np.linspace(0, 1, edge)
            part[-edge:] *= np.linspace(1, 0, edge)
            parts.append(part)
        compact = np.concatenate(parts)
        length = take["frames"] * block
        speed = len(compact) / length
        conformed = audio_filter(np.pad(compact, (0, sr // 4)),
                                 f"highpass=f=60,atempo={speed:.9f},acompressor=threshold=0.16:ratio=2:attack=7:release=65")[:length]
        if len(conformed) < length:
            conformed = np.pad(conformed, (0, length - len(conformed)))
        conformed[-round(.004 * sr):] *= np.linspace(1, 0, round(.004 * sr))
        conformed *= 10 ** (-19 / 20) / active_rms(conformed)
        wav(scratch / (name + ".wav"), conformed)
        at = take["at"] * block
        voice[at:at + length] = conformed
        recipe[name] = hashlib.sha256((scratch / (name + ".wav")).read_bytes()).hexdigest()
        take_log.append({**take, "tempo": round(speed, 4)})
    aligned_file = here / "conformed-words.json"
    existing = load(aligned_file) if aligned_file.exists() else {}
    if {k: v["sha256"] for k, v in existing.items()} != recipe:
        python = os.environ.get("VIDEO_MACHINE_ALIGN_PYTHON")
        interpreter = [python] if python else ["uv", "run", "--quiet", "--python", "3.11", "--with",
                "numpy", "--with", "torch==2.8.0", "--with", "torchaudio==2.8.0", "python"]
        subprocess.run([*interpreter, str(here / "align-takes.py"), str(scratch), str(aligned_file)], check=True)
    aligned = load(aligned_file)
for take in plan["takes"]:
    name, frame = take["id"], take["at"]
    first = len(words)
    offsets[name] = first
    new = aligned[name]["words"]
    words.extend({**w, "start": round(w["start"] + frame / fps, 4),
                  "end": min(total / fps, round(w["end"] + frame / fps, 4))} for w in new)
    cursor = first
    for size in take["pages"]:
        dialogue.append({"first": cursor, "last": cursor + size - 1, "role": take["role"]})
        cursor += size
    assert cursor == len(words), (name, len(new))
assert [w["text"] for w in words] == (episode_dir / "narration.txt").read_text().split()
wav(media / "narration.wav", voice)
save(episode_dir / "captions.json", [{
    "text": (" " if i else "") + w["text"], "startMs": round(w["start"] * 1000),
    "endMs": round(w["end"] * 1000), "timestampMs": round(w["start"] * 1000), "confidence": None,
} for i, w in enumerate(words)])
save(episode_dir / "transcript-source.json", {
    "model": "WAV2VEC2_ASR_BASE_960H", "source": "full/narration.wav",
    "sha256": hashlib.sha256((media / "narration.wav").read_bytes()).hexdigest(), "words": words,
})

scenes = []
for i, s in enumerate(plan["scenes"]):
    start = s["start"]
    end = plan["scenes"][i + 1]["start"] if i + 1 < len(plan["scenes"]) else total
    def resolve(mark):
        if isinstance(mark, int):
            return mark
        take, index = mark
        return round(words[offsets[take] + index]["start"] * fps) - start
    scene = {**s, "frames": end - start, "events": {k: resolve(v) for k, v in s.get("events", {}).items()}}
    if "card" in s:
        card = dict(s["card"])
        card["from"] = resolve(card.pop("fromWord")) if "fromWord" in card else card["from"]
        scene["card"] = card
    scenes.append(scene)
episode["premise"] = "At Junior Town, Alex follows a junior job listing from a locked castle to a forge, where Opus helps him make a sword out of fundamentals and AI."
episode["duration"] = total / fps
episode["scenes"] = [{**{k: s[k] for k in ("id", "action", "set", "label", "anchor")}, "start": s["start"] / fps,
                      "duration": s["frames"] / fps} for s in scenes]
episode["jobMarketFull"] = {"scenes": [{k: s[k] for k in ("id","start","frames","reframes","labels","sign","events","card") if k in s}
                                      for s in scenes], "pages": dialogue}
for key, file in [("narration","narration.wav"), ("effects","effects.wav"), ("music","silence.wav")]:
    episode["audio"][key] = f"episodes/{episode_dir.name}/full/{file}"
save(episode_dir / "episode.json", episode)

# The source envelopes shape stepped pulse, triangle and noise oscillators.
# No library recording or music is played under the scene.
sources = {"click": episode_dir / "sfx/fasteditor-click.wav", "pop": episode_dir / "sfx/fasteditor-pop.mp3",
           "swish": here / "sfx/swish.wav", "ring": here / "sfx/ring.wav", "impact": here / "sfx/bridge-hit.wav"}
envelopes = {}
for key, path in sources.items():
    sample = read(path)
    first = np.flatnonzero(abs(sample) > abs(sample).max() * .09)[0]
    sample = sample[first:first + round(.6 * sr)]
    sample = np.abs(sample[:len(sample) // 240 * 240].reshape(-1, 240)).mean(axis=1)
    envelopes[key] = sample / max(sample)

def sound(kind, secs, variant):
    n = round(secs * sr)
    t = np.arange(n) / sr
    u = t / secs
    flat = np.minimum(u, .9999)
    source = {"lower":"impact", "slam":"impact", "scroll":"swish", "roller":"click", "door":"pop",
              "ghost":"swish", "flock":"swish", "ingot":"ring", "clang":"ring"}[kind]
    shape = np.interp(u, np.linspace(0, 1, len(envelopes[source])), envelopes[source])
    noise_rng = np.random.default_rng(823 + variant)
    noise = np.repeat(noise_rng.choice([-1.,1.], math.ceil(n / 22)), 22)[:n]
    if kind == "door":
        pitch = np.where(u < .13, 210 + variant * 53, np.where(u < .41, 430 + variant * 90, 220 + variant * 43))
        amp = .73 * np.exp(-u * 6) + .25 * (1 - u) ** .65
    elif kind == "ghost":
        pitch = 455 - 200 * u + 37 * np.sin(2 * np.pi * (4.5 * t + .15))
        amp = np.sin(np.pi * flat) ** .82
    elif kind == "flock":
        pitch = 490 + 120 * np.sin(t * 43 + variant) - 85 * u
        amp = (.17 + .83 * abs(np.sin((8.9 + variant % 4) * np.pi * t)) ** 2) * np.sin(np.pi * flat) ** .4
    elif kind == "scroll":
        pitch = 218 + 252 * u + 65 * np.sin(2 * np.pi * t * 13)
        amp = (.24 + .76 * abs(np.sin(t * np.pi * (10 + 4 * u))) ** .8) * np.sin(np.pi * flat) ** .38
    elif kind == "lower":
        pitch = 92 + 34 * np.sin(2 * np.pi * t * 5)
        amp = (.23 + .77 * abs(np.sin(t * np.pi * 7))) * np.sin(np.pi * flat) ** .4
    elif kind in ("ingot","clang"):
        pitch = (460 if kind == "ingot" else 710) + 60 * np.exp(-t / .034)
        amp = .8 * np.exp(-u * 3.4) + .19 * (1 - u)
    else:
        pitch = (78 if kind == "slam" else 160) + 185 * np.exp(-t / .035)
        amp = .72 * np.exp(-u * 7) + .28 * np.exp(-u * 2.8)
    phase = np.cumsum(np.round(np.broadcast_to(pitch,(n,)) / 6) * 6 / sr)
    tri = 4 * abs(phase % 1 - .5) - 1
    square = np.where(phase % 1 < .25, .95, -.35)
    signal = .66 * tri + .26 * square
    if kind in ("slam","lower","scroll","flock","roller"):
        signal = .55 * signal + .45 * noise
    if kind in ("clang","ingot"):
        signal += .30 * (4 * abs((phase * 2.73) % 1 - .5) - 1)
    signal *= amp * (.75 + .25 * shape) * np.minimum(1, t / .003) * np.minimum(1, (secs-t)/.018)
    return signal

cues = []
def cue(scene, at, kind, secs, variant=0):
    f = scene["start"] + at
    sig = sound(kind, secs, variant)
    a = f * block
    sig = sig[:len(voice) - a]
    ref = voice[scene["start"]*block:(scene["start"]+scene["frames"])*block]
    local = voice[max(0, a - sr // 4):min(len(voice), a + sr // 4)]
    reference = active_rms(local) if abs(local).max() > .055 else active_rms(ref)
    sig *= reference * 10 ** (-11 / 20) / rms(sig)
    effects[a:a+len(sig)] += sig
    cues.append({"scene":scene["id"],"frame":f,"effect":kind,"duration":round(len(sig)/sr,3),"relativeRmsDb":-11})
for scene in scenes[1:]:
    s, e = scene["id"], scene["events"]
    if s == "castle":
        cue(scene, e["lower"], "lower", 1.30)
        cue(scene, e["slam"], "slam", .54)
    if s == "tavern":
        cue(scene, e["tug"], "roller", .23)
        cue(scene, e["roll"]-3, "scroll", .86)
        cue(scene, e["door"], "roller", .27, 1)
        cue(scene, e["tail"]-3, "scroll", .78, 2)
    if s == "dungeon":
        for i, event in enumerate(e.values()):
            cue(scene, event, "door", .86, i)
    if s == "ghost":
        for i, key in enumerate(("first","second","third","depart")):
            cue(scene, e[key], "ghost", [1.08,.92,.86,1.22][i], i)
    if s == "tower":
        cue(scene, e["release"], "flock", .68)
        cue(scene, e["swarm"]-6, "flock", 1.60, 2)
        cue(scene, scene["frames"]-30, "flock", .47, 1)
    if s == "forge":
        cue(scene, e["copper"], "ingot", .26)
        cue(scene, e["azure"], "ingot", .22, 2)
        cue(scene, e["clang"], "clang", .63)
wav(media / "effects.wav", effects)
wav(media / "silence.wav", np.zeros_like(voice))
mix = voice + effects
gain = -14 - meter(mix)[0]
with tempfile.TemporaryDirectory() as temp:
    encoded = Path(temp) / "delivery.m4a"
    for attempt in range(6):
        mastered = audio_filter(mix, f"volume={gain:.6f}dB,aresample=192000,alimiter=limit=.858:level=false:attack=4:release=65:latency=1,aresample=48000")[:len(mix)]
        wav(media / "mix.wav", mastered)
        subprocess.run(["ffmpeg","-v","error","-y","-i",str(media / "mix.wav"),"-c:a","aac","-b:a","256k","-ac","1","-ar",str(sr),str(encoded)],check=True)
        lufs, peak = meter(read(encoded))
        if abs(lufs + 14) < .05:
            break
        gain += -14 - lufs
assert abs(lufs + 14) <= .11 and peak <= -1, (lufs, peak)
save(here / "sound.json", {"music":False,"sampleRate":sr,"voiceEdit":take_log,"library":"FASTEDITOR / 450 cinematic sound effects",
     "sources":["Clicks/Click_02.wav","mix/floraphonic-ui-pop-up-5-197889.mp3","Swishes/Sharp swoosh.wav",
     "Bells/Bells 01.wav","Epic Cinematic Trailer Impact - Pack 2/Epic Cinematic Trailer Impact - 01.wav"],
     "openingCues":load(opening / "sound.json")["cues"],"cues":cues,"aacLufs":lufs,"aacTruePeakDbtp":peak})
print(f"{total} frames, {len(scenes)} scenes, {len(words)} aligned words, {lufs:.1f} LUFS and {peak:.1f} dBTP.")

