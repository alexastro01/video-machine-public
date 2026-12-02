"""Conform the selected voice takes and UI effects to the final timeline."""

import hashlib
import json
from pathlib import Path
import shutil
import sys
import tempfile

import numpy as np

base = Path(__file__).resolve().parent
sys.path.insert(0, str(base.parents[1] / "scripts"))
from dialogue_media import R, ROOT, pcm, run, wav


def read(file):
    return json.loads(file.read_text())


def save(file, data):
    file.write_text(json.dumps(data, indent=2, ensure_ascii=False) + "\n")


def sha256(file):
    return hashlib.sha256(file.read_bytes()).hexdigest()


def place_recording(narration, recording, edits, occupied, fps):
    file = ROOT / recording["source"]
    if sha256(file) != recording["sha256"]:
        raise ValueError("The voice take has changed since alignment")
    source = pcm(file)
    words = []
    for edit in edits:
        start, end = (round(edit[key] * R) for key in ("sourceIn", "sourceOut"))
        output = round(edit["start"] * R / fps)
        output_end = output + end - start
        if not (0 <= start < end <= len(source) and 0 <= output < output_end <= len(narration)):
            raise ValueError(f"Invalid voice cut {edit}")
        if any(output < other_end and other_start < output_end for other_start, other_end in occupied):
            raise ValueError(f"Overlapping voice cut {edit}")
        chunk = source[start:end].copy()
        fade = min(round(0.006 * R), len(chunk) // 2)
        chunk[:fade] *= np.linspace(0, 1, fade)
        chunk[-fade:] *= np.linspace(1, 0, fade)
        narration[output:output_end] = chunk
        occupied.append((output, output_end))
        first, last = edit["words"]
        for word in recording["words"][first:last]:
            if not edit["sourceIn"] <= word["start"] < word["end"] <= edit["sourceOut"]:
                raise ValueError(f"The cut crosses a spoken word: {word}")
            shift = (output - start) / R
            words.append({"text": word["text"], "start": round(word["start"] + shift, 6),
                          "end": round(word["end"] + shift, 6)})
    return words


def load_effect(sound, public):
    library_file = Path(sound["libraryFile"])
    local = public / "sfx" / library_file.name
    if not local.exists():
        root = Path(read(ROOT / "channel/references/fasteditor-cinematic-sfx.json")["libraryRoot"])
        local.parent.mkdir(exist_ok=True)
        shutil.copyfile(root / library_file, local)
    samples = pcm(local)[round(sound["sourceIn"] * R):round(sound["sourceOut"] * R)]
    samples /= np.max(np.abs(samples))
    lead = round((sound["sourceAccent"] - sound["sourceIn"]) * R)
    return samples, lead, {**sound, "sha256": sha256(local)}


def place_effect(effects, sample, frame, fps, peak, action):
    samples, lead, source = sample
    start = round(frame * R / fps) - lead
    if not 0 <= start <= len(effects) - len(samples):
        raise ValueError(f"The effect falls outside the edit: {action}")
    effects[start:start + len(samples)] += samples * peak
    return {**source, "action": action, "frame": frame, "peak": peak,
            "outputStart": round(start / R, 6), "visualAccent": round(frame / fps, 6)}


def mix_contacts(opening, ending, public, words, frames, fps):
    click = load_effect(opening["sound"], public)
    pop = load_effect(ending["replySound"], public)
    specs = [{**card, "tool": tool}
             for card, tool in zip(opening["cards"], ending["cardTools"], strict=True)]
    specs.append(ending["databaseCard"])
    effects = np.zeros(round(frames * R / fps), dtype=np.float32)
    cards, cues = [], []
    for index, card in enumerate(specs):
        end = specs[index + 1]["start"] if index + 1 < len(specs) else ending["reply"]["start"]
        clicks = []
        for event in card["clicks"]:
            frame = event["frame"] if "frame" in event else round(words[event["word"]]["start"] * fps) + event.get("offset", 0)
            if not card["start"] <= frame < end:
                raise ValueError(f"Click does not fit the card: {card['title']}")
            clicks.append(frame)
            cues.append(place_effect(effects, click, frame, fps, event["peak"], card["title"]))
        cards.append({**card, "clicks": clicks})
    cues.append(place_effect(effects, pop, ending["reply"]["start"], fps,
                             ending["replySound"]["peak"], "Opus reply"))
    backup = ending.get("backup")
    if backup:
        cues.append(place_effect(effects, pop, backup["reply"]["start"], fps,
                                 ending["replySound"]["peak"], "Opus backup reply"))
    save(base / "sound-cues.json", cues)
    return effects, cards


def captions_for(words, sizes, duration):
    captions = []
    first = 0
    for size in sizes:
        stop = first + size
        group = words[first:stop]
        next_start = words[stop]["start"] if stop < len(words) else duration
        start = round(1000 * group[0]["start"])
        end = (round(1000 * min(next_start, group[-1]["end"] + 0.22))
               if stop < len(words) else int(1000 * duration))
        captions.append({"text": " ".join(word["text"] for word in group),
                         "startMs": start, "endMs": end, "timestampMs": start, "confidence": None})
        first = stop
    return captions


def main():
    episode_file = base / "episode.json"
    episode = read(episode_file)
    fps, duration = episode["fps"], episode["duration"]
    frames = round(fps * duration)
    opening = read(base / "opening-edit.json")
    ending = read(base / "ending-edit.json")
    backup = ending.get("backup")
    recordings = [
        (read(base / "voices/opening-source.json"), opening["voiceEdits"]),
        (read(base / "voices/ending-source.json"), ending["voiceEdits"]),
    ]
    if backup:
        recordings.append((read(base / "voices/backup-source.json"), [backup["voiceEdit"]]))
    public = ROOT / "public/episodes" / episode["id"]
    narration = np.zeros(round(frames * R / fps), dtype=np.float32)
    words, occupied = [], []
    for recording, edits in recordings:
        words.extend(place_recording(narration, recording, edits, occupied, fps))
    words.sort(key=lambda word: word["start"])
    if [word["text"] for word in words] != (base / "narration.txt").read_text().split():
        raise ValueError("The selected voice cuts do not match the script")
    effects, cards = mix_contacts(opening, ending, public, words, frames, fps)
    wav(public / "narration.wav", narration)
    wav(public / "effects.wav", effects)
    wav(public / "music.wav", np.zeros_like(narration))
    with tempfile.TemporaryDirectory() as directory:
        premix = Path(directory) / "premix.wav"
        wav(premix, narration + effects)
        run(["ffmpeg", "-nostdin", "-v", "error", "-y", "-i", str(premix), "-af",
             "pan=stereo|c0=c0|c1=c0,loudnorm=I=-16:TP=-2:LRA=8", "-ar", str(R),
             "-c:a", "pcm_s24le", str(public / "mix.wav")])

    samples_per_pose = R // 30
    speech = np.pad(narration, (0, -len(narration) % samples_per_pose)).reshape(-1, samples_per_pose)
    levels = np.sqrt(np.mean(speech ** 2, axis=1))
    episode["presenterEdit"] = {
        "rigDirectory": opening["rigDirectory"], "approvalCards": cards, "words": words,
        "terminal": {
            "tally": ending["tally"], "handContact": cards[-1]["clicks"][0], "wake": ending["wake"],
            "reply": ending["reply"], "closeUp": ending["closeUp"],
            "pointDown": round(words[-1]["start"] * fps),
        },
        "mouth": np.searchsorted([0.011, 0.036, 0.074], levels).tolist(),
        "accents": [round(words[index]["start"] * fps)
                    for index in opening["accentWords"] + ending["accentWords"]],
        "blinks": opening["blinks"] + ending["blinks"], "warmFrame": ending["reply"]["start"],
    }
    if backup:
        episode["presenterEdit"]["terminal"]["followUp"] = backup["reply"]
    episode["audio"]["narrationTail"] = round(duration - words[-1]["end"], 6)
    save(episode_file, episode)
    save(base / "captions.json", captions_for(words, opening["captionSizes"] + ending["captionSizes"], duration))
    save(base / "transcript-source.json", {"sources": [recording["source"] for recording, _ in recordings],
         "sha256": sha256(public / "narration.wav"), "words": words})
    print(f"Prepared {frames} frames and {len(words)} aligned words.")


if __name__ == "__main__":
    main()
