"""Tighten the selected panic read and keep the rent line at its recorded pace."""

from pathlib import Path
import hashlib
import json
import sys
import tempfile

import numpy as np

BASE = Path(__file__).resolve().parent
sys.path.insert(0, str(BASE.parents[1] / "scripts"))
from dialogue_media import R, ROOT, pcm, run, wav

MEDIA = ROOT / "public/episodes" / BASE.name
SOURCE = MEDIA / "source-axolotl-take-1.mp3"
LEAD = 0.05
START = 0.012
RENT_CUT = 21.14
END = 22.50
PANIC_SPEED = 1.18
SILENCE_CUTS = ((.87, .94), (4.94, 5.05), (10.55, 10.73), (11.66, 11.77),
                (17.23, 17.34), (19.18, 19.34))


def save(file, data):
    file.write_text(json.dumps(data, indent=2, ensure_ascii=False) + "\n")


def main():
    source = pcm(SOURCE)
    alignment = json.loads((BASE / "voices/source-whisper.json").read_text())
    source_hash = hashlib.sha256(SOURCE.read_bytes()).hexdigest()
    if alignment["sourceSha256"] != source_hash:
        raise ValueError("The saved voice and source transcript differ")
    # The trims were selected on the actual waveform. Guard against cutting a word.
    for start, end in SILENCE_CUTS:
        quiet = source[round(start * R):round(end * R)]
        if float(np.sqrt(np.mean(quiet ** 2))) >= .01:
            raise ValueError(f"Speech in a pause trim at {start}s")
    kept = [(START, SILENCE_CUTS[0][0])]
    kept += [(a[1], b[0]) for a, b in zip(SILENCE_CUTS, SILENCE_CUTS[1:])]
    kept.append((SILENCE_CUTS[-1][1], RENT_CUT))
    rush = np.concatenate([source[round(a * R):round(b * R)] for a, b in kept])
    rent = source[round(RENT_CUT * R):round(END * R)]
    with tempfile.TemporaryDirectory() as directory:
        temporary = Path(directory)
        wav(temporary / "fast-source.wav", rush)
        run(["ffmpeg", "-nostdin", "-v", "error", "-y", "-i", str(temporary / "fast-source.wav"),
             "-af", f"atempo={PANIC_SPEED}", "-ar", str(R), "-ac", "1",
             str(temporary / "fast.wav")])
        fast = pcm(temporary / "fast.wav")
        full = np.concatenate([np.zeros(round(LEAD * R)), fast, rent, np.zeros(round(.26 * R))])
        wav(temporary / "voice.wav", full)
        run(["ffmpeg", "-nostdin", "-v", "error", "-y", "-i", str(temporary / "voice.wav"),
             "-af", "loudnorm=I=-16:TP=-2:LRA=8", "-ar", str(R), "-ac", "1",
             "-c:a", "pcm_s24le", str(MEDIA / "axolotl-master.wav")])
    duration = len(full) / R
    if duration > 20:
        raise ValueError("The master narration exceeds 20 seconds")

    def destination(time):
        if time >= RENT_CUT:
            return LEAD + len(fast) / R + time - RENT_CUT
        elapsed = sum(max(0, min(end, time) - start) for start, end in kept)
        return LEAD + elapsed * len(fast) / len(rush)

    indices = []
    total = 0
    for line in (BASE / "narration.txt").read_text().splitlines():
        total += len(line.split()) + line.count("ChatGPT") - line.count("five point five")
        indices.append(total)
    source_words = alignment["words"]
    if indices[-1] != len(source_words):
        raise ValueError("The voice transcript and approved lines differ")
    windows = [0]
    for i in indices[:-1]:
        boundary = (source_words[i - 1]["end"] + source_words[i]["start"]) / 2
        windows.append(round(destination(boundary), 6))
    windows.append(round(duration, 6))
    save(BASE / "narration-edit.json", {
        "source": str(SOURCE.relative_to(ROOT)),
        "sourceSha256": source_hash,
        "master": str((MEDIA / "axolotl-master.wav").relative_to(ROOT)),
        "masterDuration": round(duration, 6),
        "rushSpeed": PANIC_SPEED,
        "rentSpeed": 1,
        "sourceTrim": [START, END],
        "quietCuts": SILENCE_CUTS,
        "windows": windows,
    })
    print(f"Prepared {duration:.3f}s of axolotl narration. First five lines end near {windows[5]:.3f}s.")


if __name__ == "__main__":
    main()
