"""Import word onsets from the selected takes or the conformed narration, without playback."""

import argparse
import hashlib
import itertools
import json
import re
import subprocess
from pathlib import Path
import numpy as np
import torch
import torchaudio

here = Path(__file__).resolve().parent
ep = here.parent
repo = ep.parents[1]
public = repo / "public" / "episodes" / ep.name
script = json.loads((ep / "script.json").read_text())
words = [word for beat in script for line in beat["lines"] for word in line.split()]
parser = argparse.ArgumentParser()
parser.add_argument("stage", choices=["takes", "master"])
stage = parser.parse_args().stage
torch.set_num_threads(3)
bundle = torchaudio.pipelines.WAV2VEC2_ASR_BASE_960H
model = bundle.get_model().eval()
labels = bundle.get_labels()
alphabet = {label: i for i, label in enumerate(labels)}


def align(file, tokens):
    decoded = subprocess.check_output(
        [
            "ffmpeg",
            "-v",
            "error",
            "-i",
            str(file),
            "-ac",
            "1",
            "-ar",
            "16000",
            "-f",
            "f32le",
            "-",
        ]
    )
    waveform = np.frombuffer(decoded, dtype="<f4").copy()
    with torch.inference_mode():
        emissions = (
            model(torch.from_numpy(waveform)[None, :])[0][0].log_softmax(-1).numpy()
        )
    stems = [re.sub("[^A-Z']", "", w.replace("’", "'").upper()) for w in tokens]
    ids = [0]
    for letter in "|".join(stems):
        ids.extend([alphabet[letter], 0])
    ids = np.array(ids)
    back = np.zeros((len(emissions), len(ids)), np.int8)
    scores = np.full(len(ids), -np.inf)
    scores[:2] = emissions[0, ids[:2]]
    invalid = (ids == 0) | (ids == np.roll(ids, 2))
    for i, row in enumerate(emissions[1:], 1):
        one = np.roll(scores, 1)
        one[0] = -np.inf
        two = np.roll(scores, 2)
        two[:2] = -np.inf
        two[invalid] = -np.inf
        candidates = np.stack([scores, one, two])
        back[i] = candidates.argmax(0)
        scores = candidates.max(0) + row[ids]
    pos = len(ids) - (1 if scores[-1] > scores[-2] else 2)
    trace = np.zeros(len(emissions), int)
    for i in range(len(trace) - 1, -1, -1):
        trace[i] = pos
        pos -= int(back[i, pos])
    offset = 0
    aligned = []
    for word, stem in zip(tokens, stems):
        frames = np.flatnonzero(
            (trace >= 2 * offset + 1) & (trace < 2 * (offset + len(stem)))
        )
        aligned.append(
            {
                "text": word,
                "start": round(frames[0] * 0.02 + 0.0025, 4),
                "end": round(frames[-1] * 0.02 + 0.0225, 4),
            }
        )
        offset += len(stem) + 1
    return {
        "file": str(file.relative_to(repo)),
        "sha256": hashlib.sha256(file.read_bytes()).hexdigest(),
        "words": aligned,
        "ctcText": "".join(
            labels[k] for k, _ in itertools.groupby(emissions.argmax(-1)) if k
        )
        .replace("|", " ")
        .strip(),
    }


if stage == "takes":
    take_list = json.loads((here / "takes.json").read_text())
    result = {
        t["take"]: align(repo / t["file"], words[t["first"] : t["last"] + 1])
        for t in take_list
    }
    output = here / "take-words.json"
else:
    result = align(public / "full/narration.wav", words)
    output = here / "transcript.json"
output.write_text(json.dumps(result, indent=2, ensure_ascii=False) + "\n")
print("Aligned", len(words), "words from", stage, flush=True)
