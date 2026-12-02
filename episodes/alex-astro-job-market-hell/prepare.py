"""Conform the three saved takes, align their words, and mix the timed chip effects."""
import hashlib
import json
import math
import os
import subprocess
import tempfile
from pathlib import Path

import numpy as np

from audio_tools import active_rms, audio_filter, meter, read, rms, save, wav

here = Path(__file__).resolve().parent
root = here.parents[1]
pub = root / "public/episodes" / here.name
plan = json.loads((here / "opening-edit.json").read_text())
canonical = json.loads((here / "episode.json").read_text())
archive = here / "opening" if canonical.get("jobMarketFull") else here
episode = json.loads((archive / "episode.json").read_text())
fps, sr = episode["fps"], 48000
block = sr // fps
frames = plan["frames"]
pub.mkdir(parents=True, exist_ok=True)


def chip(kind, variation):
    stamp = kind == "stamp"
    source = here / "sfx" / ("fasteditor-pop.mp3" if stamp else "fasteditor-click.wav")
    samples = read(source)
    onset = np.flatnonzero(abs(samples) > .03 * abs(samples).max())[0]
    length = .145 if stamp else .101
    # Retain the library hit's attack contour with an original pulse/noise channel.
    src = samples[onset:onset + round(length * sr)]
    window = sr // 700
    contour = np.sqrt(np.convolve(src ** 2, np.ones(window) / window, "same"))
    t = np.arange(len(src)) / sr
    contour = .50 * contour / max(contour.max(), 1e-6) + .50 * np.exp(-t / .029)
    pitch = (79 if stamp else 108) + (230 if stamp else 172) * np.exp(-t / .020) + 7 * variation
    phase = np.cumsum(pitch / sr) % 1
    tri = 4 * abs(phase - .5) - 1
    pulse = np.where(phase < .25, 1., -.35)
    rng = np.random.default_rng(33 + variation)
    noise = np.repeat(rng.choice([-1., 1.], math.ceil(len(t) / 11)), 11)[:len(t)]
    sig = (.67 * tri + .18 * pulse + .20 * noise * np.exp(-t / .014)) * contour * np.exp(-t / .059)
    sig *= np.minimum(1, t / .0015) * np.minimum(1, (length - t) / .012)
    return sig


voice = np.zeros(frames * block)
speeds = {}
for take in plan["takes"]:
    raw = read(here / "takes" / (take["source"] + ".mp3"))
    pieces = []
    for a, b in take["keep"]:
        part = raw[round(a * sr):round(b * sr)].copy()
        fade = round(.002 * sr)
        part[:fade] *= np.linspace(0, 1, fade)
        part[-fade:] *= np.linspace(1, 0, fade)
        pieces.append(part)
    cut = np.concatenate(pieces)
    target = take["length"] * block
    speed = len(cut) / target
    speeds[take["source"]] = round(speed, 4)
    cut = audio_filter(np.pad(cut, (0, sr // 6)), f"highpass=f=60,atempo={speed:.9f},acompressor=threshold=0.16:ratio=2:attack=7:release=65")[:target]
    cut[-round(.009 * sr):] *= np.linspace(1, 0, round(.009 * sr))
    cut *= 10 ** (-19 / 20) / active_rms(cut)
    start = take["frame"] * block
    voice[start:start + len(cut)] = cut
voicefile = pub / "narration.wav"
wav(voicefile, voice)
# Keep the imported alignment tied to these exact PCM samples. An unchanged rebuild is offline.
transcript_path = archive / "transcript-source.json"
digest = hashlib.sha256(voicefile.read_bytes()).hexdigest()
if not transcript_path.exists() or json.loads(transcript_path.read_text())["sha256"] != digest:
    interpreter = os.environ.get("VIDEO_MACHINE_ALIGN_PYTHON")
    align = [interpreter] if interpreter else [
        "uv", "run", "--quiet", "--python", "3.11", "--with", "torch==2.8.0",
        "--with", "torchaudio==2.8.0", "--with", "numpy", "python",
    ]
    subprocess.run([*align, str(here / "align.py"), str(voicefile), str(transcript_path)], check=True)
words = json.loads(transcript_path.read_text())["words"]
assert [w["text"] for w in words] == " ".join((here / "narration.txt").read_text().splitlines()[:3]).split()
starts = [round(w["start"] * fps) for w in words]
ends = [min(frames, math.ceil(w["end"] * fps)) for w in words]
save(archive / "captions.json", [
    {"text": (" " if i else "") + w["text"], "startMs": round(w["start"] * 1000),
     "endMs": round(w["end"] * 1000), "timestampMs": round(w["start"] * 1000), "confidence": None}
    for i, w in enumerate(words)
])

effects = np.zeros_like(voice)
cue_sheet = []
for i, hit in enumerate(plan["impacts"]):
    if "sound" not in hit:
        continue
    frame = hit["frame"]
    kind = "stamp" if frame == plan["titleImpactFrame"] else hit["sound"]
    effect = chip(kind, i % 3)
    a = frame * block
    region = voice[max(0, a - sr // 3):min(len(voice), a + sr // 3)]
    effect *= active_rms(region) * 10 ** (-11/20) / rms(effect)
    effects[a:a + len(effect)] += effect
    cue_sheet.append({"frame": frame, "sound": kind, "relativeRmsDb": round(20 * math.log10(rms(effect) / active_rms(region)), 2)})
wav(pub / "effects.wav", effects)
wav(pub / "silence.wav", np.zeros_like(voice))
mix = voice + effects
gain = -14 - meter(mix)[0]
with tempfile.TemporaryDirectory() as scratch:
    encoded = Path(scratch) / "delivery.m4a"
    for _ in range(5):
        mastered = audio_filter(mix, f"volume={gain:.5f}dB,aresample=192000,alimiter=limit=.858:level=false:attack=4:release=65:latency=1,aresample=48000")[:len(mix)]
        wav(pub / "mix.wav", mastered)
        subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", str(pub / "mix.wav"), "-c:a", "aac",
                        "-b:a", "256k", "-ac", "1", "-ar", str(sr), str(encoded)], check=True)
        integrated, peak = meter(read(encoded))
        if abs(integrated + 14) <= .04:
            break
        gain += -14 - integrated
assert abs(integrated + 14) <= .11 and peak <= -1, (integrated, peak)
shots = [{"frame": s["frame"] if "frame" in s else starts[s["word"]], "view": s["view"]} for s in plan["shots"]]
mouth_audio = audio_filter(voice, "highpass=f=210,lowpass=f=3400")
energy = np.sqrt(np.mean(mouth_audio.reshape(frames, block) ** 2, axis=1))
energy = np.convolve(energy, [0.2, 0.6, 0.2], "same")
mouth = np.zeros(frames, dtype=int)
for i, take in enumerate(plan["takes"]):
    first, end = take["frame"], take["frame"] + take["length"]
    loud = np.percentile(energy[first:end], 80)
    for f in range(first, end, 3):
        level = float(np.mean(energy[f:min(end, f + 3)])) / max(loud, .001)
        mouth[f:min(end, f + 3)] = 2 if level > .65 else 1 if level > .15 else 0
portraits = [{"frame": s.get("frame", 0) if "word" not in s else starts[s["word"]],
              "role": s["role"], "pose": s["pose"]} for s in plan["portraits"]]
episode["jobMarketOpening"] = {
    **{k: plan[k] for k in ("titleLines", "gateLabel", "startCount", "counterLabel", "impacts", "titleImpactFrame", "pages")},
    "starts": starts, "ends": ends, "shots": shots, "portraits": portraits, "mouth": mouth.tolist(),
}
save(archive / "episode.json", episode)
save(archive / "sound.json", {
    "sourcePack": "FASTEDITOR / 450 cinematic sound effects",
    "sourceFiles": ["mix/floraphonic-ui-pop-up-5-197889.mp3", "Clicks/Click_02.wav"],
    "design": "Library transient envelopes drive pulse, triangle and stepped-noise chip voices.",
    "sampleRate": sr, "speedsPitchPreserved": speeds, "voiceEdit": plan["takes"],
    "cues": cue_sheet, "voiceActiveRmsDbfs": round(20 * math.log10(active_rms(voice)), 2),
    "masterLufs": meter(mastered)[0], "aacLufs": integrated, "aacTruePeakDbtp": peak, "music": False,
})
print(f"{frames} frames, {len(words)} aligned words, {len(cue_sheet)} chip impacts, {integrated:.1f} LUFS, {peak:.1f} dBTP")
