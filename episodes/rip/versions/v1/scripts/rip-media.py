"""Rebuild RIP’s frame-locked dialogue, captions and spot effects from local takes."""

import hashlib
import json
import math
import subprocess
import wave

import numpy as np

from dialogue_media import ROOT, R, pcm, wav

ep = ROOT / "episodes/rip"
assets = ROOT / "public/episodes/rip"
edit = json.loads((ep / "edit.json").read_text())
fps = edit["fps"]
length = edit["frames"] * R // fps
hall = edit["hall"]


def save(name, value):
    (ep / name).write_text(json.dumps(value, ensure_ascii=False, indent=2) + "\n")


def place(track, samples, frame):
    first = round(frame * R / fps)
    if first < 0 or first + len(samples) > length:
        raise ValueError(f"Audio outside picture at frame {frame}")
    track[first : first + len(samples)] += samples


def fade_edges(samples, fade_in, fade_out):
    for edge, fade in [(True, fade_in), (False, fade_out)]:
        count = min(len(samples), round(R * fade))
        if count:
            ramp = np.linspace(0, 1, count)
            if edge:
                samples[:count] *= ramp
            else:
                samples[-count:] *= ramp[::-1]
    return samples


def recording(name):
    file = assets / "voices" / (name + ".wav")
    start, stop = edit["takes"][name]
    samples = pcm(file)[round(start * R) : round(stop * R)].astype(float)
    return file, fade_edges(samples, 0.006, 0.015)


speech, effects = np.zeros(length), np.zeros(length)
lines, words, chunks, events = [], [], [], []
dialogue = [(b["id"], b["line"], b["voiceAt"]) for b in edit["beats"]]
dialogue += [
    ("programming", hall["line"], hall["voiceAt"]),
    ("monday", hall["lastLine"], hall["lastVoiceAt"]),
]
for (name, text, frame), group_sizes in zip(
    dialogue, edit["captionGroups"], strict=True
):
    file, samples = recording(name)
    timing = json.loads((ep / "voices" / (name + ".json")).read_text())
    assert hashlib.sha256(file.read_bytes()).hexdigest() == timing["sha256"]
    assert [w["text"] for w in timing["words"]] == text.split()
    start, stop = edit["takes"][name]
    assert start <= timing["words"][0]["start"] and stop >= timing["words"][-1]["end"]
    energies = np.sqrt(
        np.mean(samples[: len(samples) // 480 * 480].reshape(-1, 480) ** 2, axis=1)
    )
    active = energies[energies > energies.max() * 0.10]
    samples *= min(0.143 / np.sqrt(np.mean(active**2)), 0.84 / np.max(np.abs(samples)))
    place(speech, samples, frame)
    line_words = [
        dict(
            text=w["text"],
            start=round(frame / fps + w["start"] - start, 5),
            end=round(frame / fps + w["end"] - start, 5),
        )
        for w in timing["words"]
    ]
    edges = np.array_split(
        np.pad(samples, (0, -len(samples) % (R // fps))),
        math.ceil(len(samples) / (R // fps)),
    )
    envelope = np.sqrt([np.mean(s**2) for s in edges])
    mouth = (
        np.minimum(1, envelope / max(0.001, np.percentile(envelope, 84)))
        .round(2)
        .tolist()
    )
    lines.append(dict(id=name, frame=frame, text=text, words=line_words, mouth=mouth))
    words.extend(line_words)
    assert sum(group_sizes) == len(line_words)
    i = 0
    for n in group_sizes:
        part = line_words[i : i + n]
        # Clear the subtitle during the actor's hesitation.
        next_start = (
            line_words[i + n]["start"]
            if i + n < len(line_words)
            else stop - start + frame / fps
        )
        end = min(next_start, part[-1]["end"] + 0.115)
        chunks.append(
            dict(
                text=" ".join(w["text"] for w in part),
                startMs=round(part[0]["start"] * 1000),
                endMs=round(end * 1000),
                timestampMs=round(part[0]["start"] * 1000),
                confidence=None,
            )
        )
        i += n

library = {s["id"]: s for s in json.loads((ep / "sound-sources.json").read_text())}
sounds = {k: pcm(assets / "sfx" / s["file"]).astype(float) for k, s in library.items()}


def cue(name, frame, peak, label):
    clip = fade_edges(sounds[name].copy(), 0.002, 0.025)
    clip *= peak / max(0.001, np.abs(clip).max())
    # Put the recorded accent, rather than the first sample, on the action.
    start = frame - library[name]["accent"] * fps
    if start < 0:
        clip = clip[round(-start * R / fps) :]
        start = 0
    place(effects, clip, start)
    events.append(dict(source=name, action=label, frame=frame, peak=peak))


for beat in edit["beats"]:
    for j, frame in enumerate(range(beat["start"], beat["typed"], 6)):
        cue("key", frame, [0.098, 0.070, 0.088, 0.058][j % 4], "type")
    cue("publish", beat["publish"], 0.212, "Publish contact")
    for i, frame in enumerate(beat["impact"]):
        big = beat["id"] == "cobol"
        cue(
            "long-fall" if big else "fall",
            frame - (19 if big else 11),
            0.225 if big else 0.135,
            "cliff descent",
        )
        cue(
            "stone",
            frame,
            0.352 if big else 0.233 - i * 0.028,
            beat["stones"][i]["name"],
        )
for frame in [972, 998, 1023, 1046]:
    cue("sole", frame, 0.082, "hallway step")
for frame in hall["knocks"]:
    cue("knock", frame, 0.241, "knuckles touch door")
cue("latch", hall["doorOpens"], 0.148, "door opens")
cue("fall", hall["raise"] + 34, 0.106, "sleeves and laptop lift")
cue("stop", hall["slam"], 0.295, "usage limit lands")
_, breath = recording("exhale")
breath *= 0.28 / max(0.001, np.abs(breath).max())
place(speech, breath, hall["exhale"])
events.append(
    dict(source="Ash, exhale.wav", frame=hall["exhale"], action="Alex breathes out")
)

wav(assets / "narration.wav", speech)
wav(assets / "effects.wav", effects)
wav(assets / "music.wav", np.zeros(length))
combined = speech + effects
# Match the active dialogue to the series, preserving the intentional quiet gaps.
gain = min(1.16, 0.885 / max(0.001, np.abs(combined).max()))
for filename, track in [("mix.wav", speech), ("mix-foley.wav", combined)]:
    with wave.open(str(assets / filename), "wb") as out:
        out.setparams((2, 2, R, 0, "NONE", ""))
        out.writeframes(np.repeat((track * gain * 32767).astype("<i2"), 2).tobytes())
subprocess.run(
    [
        "ffmpeg",
        "-v",
        "error",
        "-y",
        "-i",
        str(assets / "narration.wav"),
        "-b:a",
        "160k",
        str(assets / "source-take-1.mp3"),
    ],
    check=True,
)
save("timeline.json", {"lines": lines, "frames": edit["frames"]})
save(
    "transcript-source.json",
    {
        "sourceTake": 1,
        "basis": "Five individually aligned OpenAI source WAVs, placed in the episode edit.",
        "words": words,
    },
)
save("captions.json", chunks)
save("audio-events.json", events)
print(f"Prepared {len(lines)} lines, {len(words)} words and {len(events)} spot cues.")
