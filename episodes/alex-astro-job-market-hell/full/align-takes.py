"""Import recorded word boundaries, retaining the display spelling from Robert's script."""
import hashlib
import json
import re
import subprocess
import sys
from pathlib import Path

import numpy as np
import torch
import torchaudio

here = Path(__file__).resolve().parent
lines = (here.parent / "narration.txt").read_text().splitlines()
scripts = dict(zip(("castle", "tavern", "dungeon", "ghost", "tower", "forge", "sword", "letter"),
                   [" ".join(lines[3:5]), *lines[5:]]))
source = Path(sys.argv[1]) if len(sys.argv) > 1 else here / "takes"
out = Path(sys.argv[2]) if len(sys.argv) > 2 else here / "source-words.json"
torch.set_num_threads(3)
bundle = torchaudio.pipelines.WAV2VEC2_ASR_BASE_960H
labels = bundle.get_labels()
model = bundle.get_model().eval()
result = {}
for name, script in scripts.items():
    file = next(p for p in source.glob(name + ".*") if p.suffix in (".wav", ".mp3"))
    pcm = subprocess.check_output(["ffmpeg", "-v", "error", "-i", str(file), "-ar", "16000", "-ac", "1", "-f", "f32le", "-"])
    wave = torch.from_numpy(np.frombuffer(pcm, "<f4").copy()).unsqueeze(0)
    words = script.split()
    spelling = []
    for word in words:
        if word == "71%":
            spelling.append("SEVENTY|ONE|PERCENT")
        else:
            spelling.append(re.sub("[^A-Z'|]", "", word.strip("'‘’").upper().replace("-", "|").replace("’", "'")).strip("'"))
    letters = "|".join(spelling)
    target = torch.tensor([[labels.index(c) for c in letters]], dtype=torch.int32)
    with torch.inference_mode():
        emissions = model(wave)[0].log_softmax(-1)
        ids, scores = torchaudio.functional.forced_align(emissions, target)
        spans = torchaudio.functional.merge_tokens(ids[0], scores[0].exp())
    assert [labels[s.token] for s in spans] == list(letters)
    items, offset = [], 0
    for text, plain in zip(words, spelling):
        a = spans[offset].start * .02 + .0025
        b = spans[offset + len(plain) - 1].end * .02 + .0025
        items.append(dict(text=text, start=round(a, 4), end=round(b, 4)))
        offset += len(plain) + 1
    greedy = emissions[0].argmax(-1).unique_consecutive().tolist()
    result[name] = {"file": file.name, "sha256": hashlib.sha256(file.read_bytes()).hexdigest(),
                    "independentCTC": "".join(labels[i] for i in greedy if i).replace("|", " ").strip(),
                    "words": items}
out.write_text(json.dumps(result, ensure_ascii=False, indent=2) + "\n")

