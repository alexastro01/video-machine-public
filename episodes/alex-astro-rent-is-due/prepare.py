"""Conform the full reaction cut to the selected narration and local assets."""

from pathlib import Path
import hashlib
import json
import math
import re
import shutil
import sys
import tempfile

import numpy as np

BASE = Path(__file__).resolve().parent
sys.path.insert(0, str(BASE.parents[1] / "scripts"))
from dialogue_media import R, ROOT, pcm, run, wav

MEDIA = ROOT / "public" / "episodes" / BASE.name
ART = MEDIA / "media/axolotl"
FX = {
    "pop": ("mix/floraphonic-ui-pop-up-5-197889.mp3", .010, .088, .025),
    "click": ("Clicks/Click_07.wav", 0, .061354, .005021),
}


def read(file):
    return json.loads(file.read_text())


def save(file, data):
    file.write_text(json.dumps(data, indent=2, ensure_ascii=False) + "\n")


def digest(file):
    return hashlib.sha256(file.read_bytes()).hexdigest()


def public_path(file):
    return str(file.relative_to(ROOT / "public"))


def authored_words():
    doc = read(BASE / "voices/master-aligned.json")
    audio = ROOT / doc["source"]
    if digest(audio) != doc["sha256"]:
        raise ValueError("The master narration has changed since alignment")
    lines = doc["lines"]
    expected = (BASE / "narration.txt").read_text().splitlines()
    if [" ".join(word["text"] for word in line) for line in lines] != expected:
        raise ValueError("The master alignment omits spoken lines")
    # Aligners sometimes merge adjacent short words. Keep the independently
    # transcribed words and split the measured compound timing at their onsets.
    lines[4][5].update(start=7.249, end=7.322)
    lines[4][6].update(start=7.322)
    lines[11][3].update(start=18.12, end=18.24)
    lines[11][4].update(start=18.24)
    if any(word["start"] >= word["end"] for line in lines for word in line):
        raise ValueError("A spoken word has no duration")
    # The audio says the version number in three syllables. Use the numeral
    # in the captions, with the onset of the first spoken part.
    lines[4][1:4] = [{"text": "5.5", "start": lines[4][1]["start"], "end": lines[4][3]["end"]}]
    return audio, lines


def word_start(line, text):
    normalized = text.casefold()
    return next(word["start"] for word in line
                if re.sub(r"[^a-z]", "", word["text"].casefold()) == normalized)


def caption_groups(lines, groups, frames, fps):
    captions = []
    for line, sizes in zip(lines, groups, strict=True):
        if sum(sizes) != len(line):
            raise ValueError("Caption sizes differ from the selected words")
        start = 0
        for size in sizes:
            following = start + size
            words = line[start:following]
            ms = round(words[0]["start"] * 1000)
            limit = line[following]["start"] if following < len(line) else frames / fps
            end_ms = min(math.floor(frames / fps * 1000),
                         round(1000 * min(limit, words[-1]["end"] + .11)))
            captions.append({
                "text": " ".join(word["text"] for word in words), "startMs": ms,
                "endMs": end_ms, "timestampMs": ms, "confidence": None,
            })
            start = following
    for before, after in zip(captions, captions[1:]):
        before["endMs"] = min(before["endMs"], after["startMs"])
    return captions


def sound_mix(narration, contacts, fps):
    library = Path(read(ROOT / "channel/references/fasteditor-cinematic-sfx.json")["libraryRoot"])
    directory = MEDIA / "sfx"
    directory.mkdir(exist_ok=True)
    effects = np.zeros_like(narration)
    cues = []
    for name, frame, sound, level in contacts:
        relative, start, end, accent = FX[sound]
        file = directory / Path(relative).name
        if not file.exists():
            shutil.copyfile(library / relative, file)
        audio = pcm(file)[round(start * R):round(end * R)]
        output = round(frame * R / fps) - round((accent - start) * R)
        if not 0 <= output <= len(effects) - len(audio):
            raise ValueError(f"Effect outside the episode: {name}")
        effects[output:output + len(audio)] += audio * (level / np.max(np.abs(audio)))
        cues.append({"action": name, "frame": frame, "source": relative,
                     "sourceIn": start, "sourceOut": end, "sourceAccent": accent,
                     "outputStart": round(output / R, 6), "sha256": digest(file)})
    wav(MEDIA / "narration.wav", narration)
    wav(MEDIA / "music.wav", np.zeros_like(narration))
    wav(MEDIA / "effects.wav", effects)
    with tempfile.TemporaryDirectory() as root:
        premix = Path(root) / "mix.wav"
        wav(premix, narration + effects)
        run(["ffmpeg", "-nostdin", "-v", "error", "-y", "-i", str(premix),
             "-af", "pan=stereo|c0=c0|c1=c0,loudnorm=I=-16:TP=-2:LRA=8", "-ar", str(R),
             "-c:a", "pcm_s24le", str(MEDIA / "mix.wav")])
    return cues


def main():
    plan = read(BASE / "full-plan.json")
    fps = plan["fps"]
    source, lines = authored_words()
    words = [word for line in lines for word in line]
    original_voice = pcm(source)
    frames = math.ceil(len(original_voice) * fps / R)
    duration = frames / fps
    if not words[-1]["end"] < duration <= 20:
        raise ValueError("The cut must contain every word and stay within 20 seconds")
    n = round(duration * R)
    narration = np.pad(original_voice, (0, n - len(original_voice)))

    def frame_at(entry):
        line = lines[entry["line"]]
        if entry["line"] == 0 and "word" not in entry:
            return 0
        at = word_start(line, entry["word"]) if "word" in entry else line[0]["start"]
        return round(at * fps) + entry.get("offset", 0)

    cards, contacts = [], []
    for entry in plan["cards"]:
        start = frame_at(entry)
        graphics = [{**graphic, "file": public_path(MEDIA / "media" / graphic["file"])}
                    for graphic in entry["graphics"]]
        cards.append({"start": start, "label": entry["label"], "accent": entry["accent"],
                      "graphics": graphics, "resetStack": entry.get("resetStack", False)})
        sound = entry.get("sound", "click")
        contacts.append((entry["label"], max(1, start), sound, .15 if sound == "pop" else .12))
    poses = [{"start": frame_at(entry), "pose": entry["pose"],
              **({"gesture": entry["gesture"]} if "gesture" in entry else {})}
             for entry in plan["reactions"]]
    assets = {name: {"image": public_path(ART / f"{name}.png")}
              for name in sorted({cue["pose"] for cue in poses})}
    accents = [frame_at(entry) for entry in plan["bounces"]]
    effects = sound_mix(narration, contacts, fps)
    scenes = []
    for i, card in enumerate(cards):
        end = cards[i + 1]["start"] if i + 1 < len(cards) else frames
        scenes.append({"id": f"advice-{i + 1}", "label": card["label"], "set": "developer-ui",
                       "action": "reveal", "anchor": lines[i][0]["text"], "start": card["start"] / fps,
                       "duration": (end - card["start"]) / fps})
    save(BASE / "episode.json", {
        "version": 1, "id": BASE.name, "project": "alex-astro", "title": "Rent Is Due",
        "premise": "The axolotl races through contradictory career advice before a bill comes due.",
        "fiction": True, "renderer": "remotion", "world": "alex-presenter", "closingFade": False,
        "aspectRatio": "9:16", "fps": fps, "duration": duration, "cast": ["axolotl"],
        "audio": {**{stem: f"episodes/{BASE.name}/{stem}.wav" for stem in ("narration", "effects", "music")},
                  "narrationOffset": 0, "narrationTail": round(duration - words[-1]["end"], 6)},
        "scenes": scenes,
        "presenterEdit": {
            "advice": {"cards": cards},
            "poses": {"assets": assets, "cues": poses, "motion": "reaction-bounce",
                      "lift": plan["bounceHeight"]},
            "words": words, "mouth": [], "accents": accents, "blinks": [], "warmFrame": cards[3]["start"],
        },
    })
    save(BASE / "captions.json", caption_groups(lines, plan["captionSizes"], frames, fps))
    save(BASE / "transcript-source.json", {"source": str(source.relative_to(ROOT)), "words": words})
    save(BASE / "full-narration-words.json", {"source": str(source.relative_to(ROOT)), "lines": lines})
    save(BASE / "sound-cues.json", effects)
    print(f"Prepared {duration:.3f}s with {len(cards)} cards and {len(poses)} reaction cues.")


if __name__ == "__main__":
    main()
