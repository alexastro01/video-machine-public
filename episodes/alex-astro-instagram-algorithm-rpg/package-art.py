"""Package the registered art, source sheets and sound one-shots for offline review."""

import argparse
import hashlib
import json
from pathlib import Path
from zipfile import ZIP_DEFLATED, ZipFile

episode = Path(__file__).resolve().parent
repo = episode.parents[1]
public = repo / "public" / "episodes" / episode.name
review = repo / "renders" / episode.name
parser = argparse.ArgumentParser()
parser.add_argument(
    "--full",
    action="store_true",
    help="Package the final quest and its additional cast poses",
)
full = parser.parse_args().full
registration = episode if full else episode / "opening"
inventory = json.loads((registration / "art.json").read_text())
provenance = json.loads((registration / "art-provenance.json").read_text())
archive = review / (
    "instagram-quest-production-art.zip" if full else "instagram-rpg-art-pack.zip"
)
sheets = ["party-and-portraits.jpg", "world-and-gates.jpg"]
if full:
    sheets += ["quest-character-poses.jpg", "quest-storyboard.jpg"]
    cue_files = [
        (episode / "full/timing.json", "word-cues.json"),
        (episode / "captions.srt", "captions.srt"),
        (episode / "full/sound.json", "chiptune-cues.json"),
    ]
else:
    sheets.append("compare-the-openings.jpg")
    cue_files = [
        (episode / "timing.json", "word-cues.json"),
        (registration / "captions.srt", "captions.srt"),
        (episode / "portrait-captions.srt", "portrait-captions.srt"),
    ]
guide = f"""# Instagram Algorithm RPG

The **preview** folder contains character and location contact sheets. The sprite manifest lists dimensions and SHA-256 digests for all {len(inventory)} production PNGs. Anchor the field characters at their feet and use nearest-neighbor filtering for the game art. The illustrated dialogue portraits use smooth filtering. The 85% neutral backdrop is composited over the moving game and its parameters are in dialogue-style.json.

The {len(provenance["sources"])} full-resolution OpenAI image sources are in **masters** with their prompts in **prompts**. The scene audio uses seven mono 48 kHz chiptune one-shots in **chiptune**. The typefaces and their licenses are in **type**. **timing** contains caption and cue timing at 60 fps.
"""


def checked_file(path, digest):
    if hashlib.sha256(path.read_bytes()).hexdigest() != digest:
        raise ValueError(f"Source changed since registration: {path.name}")


with ZipFile(archive, "w", compression=ZIP_DEFLATED, compresslevel=4) as pack:
    pack.writestr("README.md", guide)
    for data in inventory.values():
        source = public / "art" / data["file"]
        checked_file(source, data["sha256"])
        pack.write(source, "sprites/" + source.name)
    pack.write(registration / "art.json", "sprites/manifest.json")
    for data in provenance["sources"]:
        original, prompt = repo / data["source"], repo / data["prompt"]
        checked_file(original, data["sha256"])
        data["source"] = "masters/" + original.name
        data["prompt"] = "prompts/" + prompt.name
        pack.write(original, data["source"])
        pack.write(prompt, data["prompt"])
    pack.writestr("source-manifest.json", json.dumps(provenance, indent=2) + "\n")
    for f in sorted((public / "sfx").glob("*.wav")):
        pack.write(f, "chiptune/" + f.name)
    for f in sorted((public / "type").iterdir()):
        pack.write(f, "type/" + f.name)
    for name in ("dmsans.ttf", "dmsans-OFL.txt"):
        pack.write(repo / "public" / "fonts" / name, "type/" + name)
    pack.write(episode / "dialogue-style.json", "dialogue-style.json")
    for file, name in cue_files:
        pack.write(file, "timing/" + name)
    for name in sheets:
        pack.write(review / name, "preview/" + name)
with ZipFile(archive) as pack:
    assert pack.testzip() is None
    assert all(
        item["source"] in pack.namelist() and item["prompt"] in pack.namelist()
        for item in provenance["sources"]
    )
print(
    f"{archive.name}: {len(inventory)} production PNGs, {len(provenance['sources'])} source sheets, {archive.stat().st_size / 1_000_000:.1f} MB"
)
