"""Prepare the opening from Alex's saved take, word timings and effects."""

import hashlib
import json
import math
import sys
from pathlib import Path

import numpy as np


episode_dir = Path(__file__).resolve().parent
sys.path.insert(0, str(episode_dir.with_name("alex-astro-job-market-hell")))
from audio_tools import active_rms, audio_filter, meter, read, rms, save, sr, wav


episode_id = episode_dir.name
public_dir = episode_dir.parents[1] / "public" / "episodes" / episode_id
take = episode_dir / "takes" / "alex-opening.mp3"
alignment = json.loads((episode_dir / "transcript-source.json").read_text())
words = alignment["words"]
opening = (episode_dir / "narration.txt").read_text().split("\n\n", 1)[0].split()
if alignment["sha256"] != hashlib.sha256(take.read_bytes()).hexdigest():
    raise ValueError("Import word timings for the selected opening take.")
if [word["text"] for word in words] != opening:
    raise ValueError("The opening script differs from the recorded take.")

fps = 60
samples_per_frame = sr // fps
voice = audio_filter(read(take), "highpass=f=65,acompressor=threshold=0.16:ratio=2:attack=7:release=65")
frames = math.ceil(len(voice) / samples_per_frame)
voice = np.pad(voice, (0, frames * samples_per_frame - len(voice)))
duration = frames / fps
starts = [round(w["start"] * fps) for w in words]
ends = [math.ceil(w["end"] * fps) for w in words]
pages = [[0, 3], [4, 6], [7, 9], [10, 13], [14, 16], [17, 19]]
if pages[-1][-1] != len(words) - 1:
    raise ValueError("Update the caption pages for the recorded opening.")
onset = {w["text"].strip(".").lower(): frame for w, frame in zip(words, starts)}
hall_frame, award_frame, demo_frame = (onset[word] for word in ("hackathon", "won", "built"))
letter_frame = starts[0]

energy_band = audio_filter(voice, "highpass=f=180,lowpass=f=3400")
energy = np.sqrt(np.mean(energy_band.reshape(frames, samples_per_frame) ** 2, axis=1))
energy = np.convolve(energy, [.2, .6, .2], "same")
speech_level = np.percentile(energy[energy > energy.max() * .06], 80)
mouth = np.where(energy > speech_level * .65, 2, np.where(energy > speech_level * .16, 1, 0))

effects = np.zeros_like(voice)
voice_rms = active_rms(voice)
sound_cues = []
for frame, clip, source, trim in (
    (letter_frame, "letter.wav", "Clicks/Click_02.wav", (0.0, .21)),
    (award_frame, "award.wav", "Digital HUD Interface Sounds/Right (bells).wav", (.0005, .64)),
    (demo_frame, "demo.mp3", "mix/floraphonic-ui-pop-up-5-197889.mp3", (.020, .086)),
):
    effect = read(episode_dir / "sfx" / clip)[round(trim[0] * sr):round(trim[1] * sr)]
    effect = audio_filter(effect, "highpass=f=105,lowpass=f=5400")
    fade = min(len(effect) // 3, round(.024 * sr))
    effect[-fade:] *= np.linspace(1, 0, fade)
    effect *= voice_rms * 10 ** (-11 / 20) / rms(effect)
    start = frame * samples_per_frame
    effects[start:start + len(effect)] += effect
    sound_cues.append({"frame": frame, "effect": clip, "source": source, "trimSeconds": trim, "relativeRmsDb": -11})

mix = voice + effects
gain = -14 - meter(mix)[0]
master_filter = "aresample=192000,alimiter=limit=.835:level=false:attack=4:release=65:latency=1,aresample=48000"
master = audio_filter(mix, f"volume={gain:.4f}dB,{master_filter}")
gain += -14 - meter(master)[0]
master = audio_filter(mix, f"volume={gain:.4f}dB,{master_filter}")

public_dir.mkdir(parents=True, exist_ok=True)
wav(public_dir / "narration.wav", voice)
wav(public_dir / "silence.wav", np.zeros_like(voice))
wav(public_dir / "effects.wav", effects)
wav(public_dir / "mix.wav", master)
save(episode_dir / "sound.json", {
    "library": "FASTEDITOR / 450 cinematic sound effects",
    "cues": sound_cues,
    "masterTargetLufs": -14,
})
save(episode_dir / "captions.json", [
    {
        "text": (" " if i else "") + w["text"],
        "startMs": round(w["start"] * 1000),
        "endMs": round(w["end"] * 1000),
        "timestampMs": round(w["start"] * 1000),
        "confidence": None,
    }
    for i, w in enumerate(words)
])

asset_root = f"episodes/{episode_id}"
save(episode_dir / "episode.json", {
    "version": 1,
    "id": episode_id,
    "project": "alex-astro",
    "renderer": "remotion",
    "world": "remote-job-rpg",
    "title": "How to Get a Remote Job",
    "premise": "Alex explains how a hackathon win led to his first remote job.",
    "fiction": False,
    "duration": duration,
    "aspectRatio": "9:16",
    "fps": fps,
    "cast": ["alex"],
    "scenes": [
        {"id": "gate", "set": "junior-town-gate", "action": "letter-rain",
         "label": "The application lands", "anchor": "My first remote job",
         "start": 0, "duration": hall_frame / fps},
        {"id": "hall", "set": "hackathon-hall", "action": "catch-trophy",
         "label": "Hackathon demo and trophy", "anchor": "hackathon",
         "start": hall_frame / fps, "duration": (frames - hall_frame) / fps},
    ],
    "audio": {"narration": f"{asset_root}/narration.wav", "music": f"{asset_root}/silence.wav",
              "effects": f"{asset_root}/effects.wav", "narrationOffset": 0, "narrationTail": 0},
    "remoteJobOpening": {
        "letterFrame": letter_frame, "hallFrame": hall_frame, "awardFrame": award_frame, "demoFrame": demo_frame,
        "starts": starts, "ends": ends, "pages": pages, "mouth": mouth.tolist(),
        "portraits": [
            {"frame": start, "role": "alex", "pose": "portrait-question"}
            for start in (0, onset["turns"])
        ],
    },
})
print(f"{frames} frames, {len(words)} aligned words, trophy contact on frame {award_frame}.")
