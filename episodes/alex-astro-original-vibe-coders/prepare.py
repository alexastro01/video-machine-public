"""Conform Alex's selected take, dashboard contacts and new poses."""

import hashlib
import json
import math
from pathlib import Path
import shutil
import sys
import tempfile

import numpy as np

from pose_assets import pose_assets

BASE = Path(__file__).resolve().parent
sys.path.insert(0, str(BASE.parents[1] / "scripts"))
from dialogue_media import R, ROOT, pcm, run, wav

PUBLIC = ROOT / "public"
MEDIA = PUBLIC / "episodes" / BASE.name
REFERENCE_RIG = PUBLIC / "episodes/alex-astro-ai-slop-three-fixes/media/alex"


def read_json(file):
    return json.loads(file.read_text())


def write_json(file, data):
    file.write_text(json.dumps(data, indent=2, ensure_ascii=False) + "\n")


def sha256(file):
    return hashlib.sha256(file.read_bytes()).hexdigest()


def conform_voice(plan):
    alignment = read_json(BASE / "voices/source-alex-aligned.json")
    source = ROOT / alignment["source"]
    if sha256(source) != alignment["sourceSha256"]:
        raise ValueError("The narration changed after it was aligned")
    source_words = alignment["words"]
    # The aligner collapsed the opening word. Its source waveform starts at 65 ms.
    source_words[0].update(start=0.065, end=0.38)
    paragraphs = (BASE / "narration.txt").read_text().strip().split("\n\n")
    if [word["text"] for word in source_words] != " ".join(paragraphs).split():
        raise ValueError("Word alignment does not match the approved narration")
    if any(word["end"] <= word["start"] for word in source_words):
        raise ValueError("All spoken words need positive durations")
    pauses = plan["pauseAfterParagraph"]
    if len(pauses) != len(paragraphs) - 1:
        raise ValueError("Specify each gap between paragraphs")
    recording = pcm(source)
    parts = [np.zeros(round(plan["leadSeconds"] * R), dtype=np.float32)]
    placed_words, edits = [], []
    source_start = first_word = 0
    output_start = len(parts[0])
    for index, paragraph in enumerate(paragraphs):
        end_word = first_word + len(paragraph.split())
        source_end = (round((source_words[end_word - 1]["end"] + source_words[end_word]["start"])
                            * R / 2) if end_word < len(source_words) else len(recording))
        shift = (output_start - source_start) / R
        chunk = recording[source_start:source_end].copy()
        edge = round(0.004 * R)
        chunk[:edge] *= np.linspace(0, 1, edge)
        chunk[-edge:] *= np.linspace(1, 0, edge)
        parts.append(chunk)
        for word in source_words[first_word:end_word]:
            placed_words.append({
                "text": word["text"],
                "start": round(word["start"] + shift, 6),
                "end": round(word["end"] + shift, 6),
            })
        pause = round(pauses[index] * R) if index < len(pauses) else 0
        edits.append({"sourceIn": source_start / R, "sourceOut": source_end / R,
                      "outputStart": output_start / R, "addedPauseAfter": pause / R})
        parts.append(np.zeros(pause, dtype=np.float32))
        output_start += len(chunk) + pause
        source_start, first_word = source_end, end_word
    return np.concatenate(parts), placed_words, alignment, edits


def captions_for(words, sizes, duration):
    if sum(sizes) != len(words):
        raise ValueError("Caption groups must cover the selected take")
    captions, start = [], 0
    for size in sizes:
        stop = start + size
        group = words[start:stop]
        next_start = words[stop]["start"] if stop < len(words) else duration
        timestamp = round(group[0]["start"] * 1000)
        captions.append({
            "text": " ".join(word["text"] for word in group),
            "startMs": timestamp, "timestampMs": timestamp,
            "endMs": min(math.floor(duration * 1000),
                         round(1000 * min(next_start, group[-1]["end"] + 0.18))),
            "confidence": None,
        })
        start = stop
    return captions


def mix_effects(plan, frames, fps, cues, words):
    library = Path(read_json(ROOT / "channel/references/fasteditor-cinematic-sfx.json")["libraryRoot"])
    sfx = MEDIA / "sfx"
    sfx.mkdir(parents=True, exist_ok=True)
    sources = {}
    for key, spec in plan["sounds"].items():
        target = sfx / Path(spec["libraryFile"]).name
        if not target.exists():
            shutil.copyfile(library / spec["libraryFile"], target)
        source = pcm(target)
        selected = source[round(spec["sourceIn"] * R):round(spec["sourceOut"] * R)]
        lead = round((spec["sourceAccent"] - spec["sourceIn"]) * R)
        sources[key] = (selected / np.max(np.abs(selected)), lead, {**spec, "sha256": sha256(target)})
    timeline = np.zeros(round(frames * R / fps), dtype=np.float32)
    contacts = []
    for contact in plan["contacts"]:
        if "cue" in contact:
            frame = cues[contact["cue"]]
        elif "word" in contact:
            frame = round(words[contact["word"]]["start"] * fps) + contact.get("offset", 0)
        else:
            frame = contact["frame"]
        pulse, lead, source = sources[contact["sound"]]
        start = round(frame * R / fps) - lead
        if not 0 <= start <= len(timeline) - len(pulse):
            raise ValueError(f"Sound outside the timeline: {contact['action']}")
        timeline[start:start + len(pulse)] += contact["peak"] * pulse
        contacts.append({**source, "frame": frame, "action": contact["action"],
                         "peak": contact["peak"], "outputStart": round(start / R, 6),
                         "visualAccent": round(frame / fps, 6)})
    return timeline, contacts


def main():
    plan = read_json(BASE / "edit-plan.json")
    fps = plan["fps"]
    narration, words, alignment, edits = conform_voice(plan)
    cue_frames = {event: round(words[index]["start"] * fps)
                  for event, index in plan["eventWords"].items()}
    cue_frames["submit"] = round((words[-1]["end"] + plan["submitAfterLastWord"]) * fps)
    frames = cue_frames["submit"] + round(plan["endAfterSubmit"] * fps)
    duration = frames / fps
    samples = round(duration * R)
    if samples < len(narration):
        raise ValueError("The Enter cut would overlap the selected narration")
    narration = np.pad(narration, (0, samples - len(narration)))
    effects, contacts = mix_effects(plan, frames, fps, cue_frames, words)
    wav(MEDIA / "narration.wav", narration)
    wav(MEDIA / "effects.wav", effects)
    wav(MEDIA / "music.wav", np.zeros_like(narration))
    with tempfile.TemporaryDirectory() as folder:
        premix = Path(folder) / "premix.wav"
        wav(premix, narration + effects)
        run(["ffmpeg", "-nostdin", "-v", "error", "-y", "-i", str(premix), "-af",
             "pan=stereo|c0=c0|c1=c0,loudnorm=I=-16:TP=-2:LRA=8", "-ar", str(R),
             "-c:a", "pcm_s24le", str(MEDIA / "mix.wav")])

    pose_cues = [
        {"pose": item["pose"], "start": round(words[item["word"]]["start"] * fps) if "word" in item else 0}
        for item in plan["poses"]
    ]
    assets = pose_assets(BASE / "sources/alex", MEDIA / "media/alex", REFERENCE_RIG, PUBLIC)
    samples_per_pose = R // 30
    speech = np.pad(narration, (0, -len(narration) % samples_per_pose)).reshape(-1, samples_per_pose)
    levels = np.sqrt(np.mean(speech ** 2, axis=1))
    mouth = np.searchsorted([0.012, 0.047, 0.115], levels).tolist()
    scene_keys = [
        ("incoming-ticket", "A dashboard request", 0, 0),
        ("build-dashboard", "Build the dashboard", cue_frames["open"], 10),
        ("preview-feedback", "The PM reviews the preview", cue_frames["preview"], 23),
        ("revise-dashboard", "Move the filters", cue_frames["revise"], 37),
        ("approval", "Looks good", cue_frames["approve"], 49),
        ("open-claude", "Alex asks for a dashboard", cue_frames["terminal"], 69),
    ]
    scenes = []
    for index, (name, label, start, word) in enumerate(scene_keys):
        end = scene_keys[index + 1][2] if index + 1 < len(scene_keys) else frames
        scenes.append({"id": name, "label": label, "set": "developer-ui", "action": "reveal",
                       "anchor": words[word]["text"], "start": start / fps, "duration": (end - start) / fps})
    audio = {name: f"episodes/{BASE.name}/{name}.wav" for name in ("narration", "music", "effects")}
    write_json(BASE / "episode.json", {
        "version": 1,
        "id": BASE.name,
        "project": "alex-astro",
        "title": "Product Managers Were the Original Vibe Coders",
        "premise": "A developer retells a dashboard feedback loop, then asks Claude Code for the same dashboard.",
        "fiction": True,
        "renderer": "remotion",
        "world": "alex-presenter",
        "closingFade": False,
        "duration": duration,
        "aspectRatio": "9:16",
        "fps": fps,
        "cast": ["alex"],
        "audio": {**audio, "narrationOffset": 0, "narrationTail": round(duration - words[-1]["end"], 6)},
        "scenes": scenes,
        "presenterEdit": {
            "dashboard": {**plan["dashboard"], "cues": cue_frames},
            "poses": {"assets": assets, "cues": pose_cues, "lift": 20},
            "words": words,
            "mouth": mouth,
            "accents": [],
            "blinks": [],
            "warmFrame": cue_frames["approve"],
        },
    })
    write_json(BASE / "captions.json", captions_for(words, plan["captionSizes"], duration))
    write_json(BASE / "sound-cues.json", contacts)
    write_json(BASE / "transcript-source.json", {
        "source": alignment["source"], "sourceSha256": alignment["sourceSha256"],
        "model": alignment["model"], "openingWord": {"start": 0.065, "end": 0.38},
        "edits": edits, "words": words,
    })
    print(f"Prepared {frames} frames, {len(words)} aligned words and {len(contacts)} effects.")


if __name__ == "__main__":
    main()
