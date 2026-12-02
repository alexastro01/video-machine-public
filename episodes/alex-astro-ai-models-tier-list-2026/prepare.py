"""Conform the selected opening takes and action sounds to the shot timeline."""

import hashlib
import json
import subprocess
from pathlib import Path


folder = Path(__file__).resolve().parent
episode = json.loads((folder / "episode.json").read_text())
voices = json.loads((folder / "voice-edit.json").read_text())["takes"]
media = folder.parents[1] / "public" / "episodes" / episode["id"]
media.mkdir(parents=True, exist_ok=True)
fps = episode["fps"]
seconds = episode["duration"]
rate = 48_000
audio_format = f"aformat=sample_fmts=fltp:sample_rates={rate}:channel_layouts=mono"


def save_json(name, value):
    (folder / name).write_text(json.dumps(value, indent=2, ensure_ascii=False) + "\n")


def mix(layers, name):
    args = ["ffmpeg", "-hide_banner", "-loglevel", "error", "-y"]
    filters = []
    for index, (source, filters_before_delay, frame) in enumerate(layers):
        args.extend(("-i", str(folder / source)))
        delay = round(frame * rate / fps)
        filters.append(f"[{index}:a]{filters_before_delay},{audio_format},asetpts=N/SR/TB,adelay={delay}S,asetpts=N/SR/TB[a{index}]")
    inputs = "".join(f"[a{i}]" for i in range(len(layers)))
    total_samples = round(seconds * rate)
    filters.append(f"{inputs}amix=inputs={len(layers)}:normalize=0,apad=whole_len={total_samples},atrim=end_sample={total_samples}")
    subprocess.run([*args, "-filter_complex", ";".join(filters), "-c:a", "pcm_s16le", str(media / name)], check=True)


narration = []
words = []
role_words = {}
for role, take in voices.items():
    digest = hashlib.sha256((folder / take["file"]).read_bytes()).hexdigest()
    if digest != take["sha256"]:
        raise ValueError(f"Align the replacement {role} take before preparing the opening")
    frame = take["startFrame"]
    narration.append((take["file"], f"atempo={take['tempo']},highpass=f=70,volume={take['gainDb']}dB", frame))
    timed = [
        {"text": word["text"], "start": round(word["start"] + frame / fps, 5),
         "end": round(word["end"] + frame / fps, 5), "speaker": role}
        for word in take["alignment"]["words"]
    ]
    role_words[role] = timed
    words.extend(timed)

mix(narration, "narration.wav")

first, second = (span[0] for span in episode["tierBoardOpening"]["wipePasses"])
mix([
    ("sfx/slide.mp3", "atrim=start=1.48:end=2.39,asetpts=PTS-STARTPTS,highpass=f=115,lowpass=f=1250,volume=-10dB,afade=t=out:st=0.76:d=0.15", 0),
    ("sfx/chalk.wav", "atrim=start=0.18:end=0.45,asetpts=PTS-STARTPTS,aresample=48000,asetrate=64800,highpass=f=800,lowpass=f=4900,volume=-17dB,afade=t=out:st=0.13:d=0.06", 5),
    ("sfx/chalk.wav", "atrim=start=0.03:end=0.40,asetpts=PTS-STARTPTS,highpass=f=260,volume=-8dB,afade=t=out:st=0.30:d=0.07", first),
    ("sfx/chalk.wav", "atrim=start=0.43:end=0.84,asetpts=PTS-STARTPTS,highpass=f=260,volume=-9dB,afade=t=out:st=0.34:d=0.07", second),
], "effects.wav")
subprocess.run([
    "ffmpeg", "-hide_banner", "-loglevel", "error", "-y", "-f", "lavfi", "-i",
    f"anullsrc=r={rate}:cl=mono", "-t", str(seconds), str(media / "silence.wav"),
], check=True)


def page(role, spans, end=None):
    take = role_words[role]
    display_words = [
        {"text": text or take[first]["text"], "start": take[first]["start"],
         "gold": gold}
        for first, text, gold in spans
    ]
    return {"speaker": role, "words": display_words, "start": display_words[0]["start"],
            "end": round(end if end is not None else take[-1]["end"] + 0.12, 5)}


alex = role_words["alex"]
opus = role_words["opus"]
pages = [
    page("alex", [(0, None, True), (1, None, True), (2, None, False), (3, None, False)], alex[4]["start"]),
    page("alex", [(4, "2026.", True)], alex[7]["start"]),
    page("alex", [(7, None, False), (8, None, True)]),
    page("opus", [(0, None, False), (1, None, True), (2, None, False)], opus[3]["start"]),
    page("opus", [(3, None, False), (4, None, True)]),
]

save_json("transcript-source.json", {"alignment": "wav2vec2 CTC after pitch-preserving tempo edit", "words": words, "pages": pages})
save_json("captions.json", [
    {"text": " ".join(word["text"] for word in item["words"]), "startMs": round(item["start"] * 1000),
     "endMs": round(item["end"] * 1000), "timestampMs": round(item["start"] * 1000), "confidence": None}
    for item in pages
])
