"""Align the three original ElevenLabs takes before timing the picture or the echo."""
import hashlib
import json
import re
import subprocess
import sys
from pathlib import Path

import numpy as np
import torch
import torchaudio

ep = Path(__file__).resolve().parent
script = json.loads((ep / "opening.json").read_text())["lines"]
bundle = torchaudio.pipelines.WAV2VEC2_ASR_BASE_960H
torch.set_num_threads(3)
labels = bundle.get_labels()
model = bundle.get_model().eval()
result = {}
master = "--master" in sys.argv
full = "--full" in sys.argv
if full:
    body = json.loads((ep / "full/cut.json").read_text())["lines"]
    script = {line["id"]: line["text"] for line in body}
if master:
    sources = [{"key": "master", "source": "narration.wav"}]
    source_dir = ep.parents[1] / "public/episodes" / ep.name / ("full" if full else "")
    script["master"] = " ".join((ep/"narration.txt").read_text().splitlines()) if full else " ".join(script.values())
else:
    source_dir = (ep/"full" if full else ep) / "takes"
    sources = json.loads((source_dir / "provenance.json").read_text())["takes"]
for take in sources:
    name = take["key"]
    path = source_dir / take["source"]
    raw = subprocess.check_output(["ffmpeg", "-v", "error", "-i", str(path), "-ar", "16000", "-ac", "1", "-f", "f32le", "-"])
    wave = torch.from_numpy(np.frombuffer(raw, "<f4").copy()).unsqueeze(0)
    words = script[name].split()
    spelling = [re.sub("[^A-Z']", "", w.upper().replace("’", "'")) for w in words]
    letters = "|".join(spelling)
    target = torch.tensor([[labels.index(c) for c in letters]], dtype=torch.int32)
    with torch.inference_mode():
        emissions = model(wave)[0].log_softmax(-1)
        ids, scores = torchaudio.functional.forced_align(emissions, target)
        spans = torchaudio.functional.merge_tokens(ids[0], scores[0].exp())
    assert [labels[s.token] for s in spans] == list(letters)
    items, offset = [], 0
    for word, plain in zip(words, spelling):
        first, last = spans[offset], spans[offset + len(plain) - 1]
        items.append({"text": word, "start": round(first.start * .02 + .0025, 4), "end": round(last.end * .02 + .0025, 4)})
        offset += len(plain) + 1
    greedy = emissions[0].argmax(-1).unique_consecutive().tolist()
    result[name] = {"source": take["source"], "sha256": hashlib.sha256(path.read_bytes()).hexdigest(),
                    "independentCTC": "".join(labels[i] for i in greedy if i).replace("|", " ").strip(), "words": items}
destination = Path(sys.argv[sys.argv.index("--output")+1]) if "--output" in sys.argv else (ep if master else source_dir) / ("transcript-source.json" if master else "source-words.json")
output = {"model": "WAV2VEC2_ASR_BASE_960H", **result["master"]} if master else result
destination.write_text(json.dumps(output, indent=2, ensure_ascii=False) + "\n")
