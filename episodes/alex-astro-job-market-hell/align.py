"""Write word boundaries for the final, pitch-preserving dialogue edit."""
import hashlib
import json
import re
import subprocess
import sys
from pathlib import Path

import numpy as np
import torch
import torchaudio

path = Path(sys.argv[1])
episode = Path(__file__).resolve().parent
torch.set_num_threads(3)
decoded = subprocess.check_output([
    "ffmpeg", "-v", "error", "-i", str(path), "-ac", "1", "-ar", "16000", "-f", "f32le", "-",
])
waveform = torch.from_numpy(np.frombuffer(decoded, "<f4").copy()).unsqueeze(0)
bundle = torchaudio.pipelines.WAV2VEC2_ASR_BASE_960H
labels = bundle.get_labels()
if len(sys.argv) > 3:
    tokens = Path(sys.argv[3]).read_text().split()
else:
    tokens = " ".join((episode / "narration.txt").read_text().splitlines()[:3]).split()
spelling = [re.sub("[^A-Z']", "", t.upper().replace("’", "'")) for t in tokens]
letters = "|".join(spelling)
target = torch.tensor([[labels.index(c) for c in letters]], dtype=torch.int32)
with torch.inference_mode():
    emissions = bundle.get_model().eval()(waveform)[0].log_softmax(-1)
    path_ids, scores = torchaudio.functional.forced_align(emissions, target)
spans = torchaudio.functional.merge_tokens(path_ids[0], scores[0].exp())
assert [labels[s.token] for s in spans] == list(letters)
words = []
offset = 0
for token, plain in zip(tokens, spelling):
    selected = spans[offset:offset + len(plain)]
    words.append({"text": token, "start": round(selected[0].start * .02 + .0025, 4),
                  "end": round(selected[-1].end * .02 + .0025, 4)})
    offset += len(plain) + 1
greedy = emissions[0].argmax(-1).unique_consecutive().tolist()
transcript = {
    "model": "WAV2VEC2_ASR_BASE_960H", "source": path.name,
    "sha256": hashlib.sha256(path.read_bytes()).hexdigest(),
    "independentCTC": "".join(labels[i] for i in greedy if i).replace("|", " ").strip(),
    "words": words,
}
out = Path(sys.argv[2]) if len(sys.argv) > 2 else episode / "transcript-source.json"
out.write_text(json.dumps(transcript, indent=2, ensure_ascii=False) + "\n")
