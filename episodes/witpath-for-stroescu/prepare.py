"""Retiming for the selected Witpath narration and its saved screen captures."""
import hashlib
import json
import math
import struct
import subprocess
from array import array
from pathlib import Path

base = Path(__file__).resolve().parent
slug = base.name
public = base.parents[1] / 'public' / 'episodes' / slug
episode_file = base / 'episode.json'
episode = json.loads(episode_file.read_text())
source = json.loads((base / 'transcript-source.json').read_text())
words = source['words']
tokens = [word['text'] for word in words]
assert tokens == (base / 'narration.txt').read_text().split(), 'Script and selected take differ'
assert hashlib.sha256((public / 'narration.wav').read_bytes()).hexdigest() == source['sha256']
fps = episode['fps']
mix_duration = subprocess.check_output([
    'ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0',
    str(public / 'mix.wav'),
], text=True)
frames = round(float(mix_duration) * fps)
episode['duration'] = frames / fps
edit = episode['presenterEdit']
edit['words'] = words
starts = []
assert len(episode['scenes']) == len(edit['shots'])
for scene, shot in zip(episode['scenes'], edit['shots']):
    anchor = scene['anchor'].split()
    matches = [i for i in range(len(tokens)) if tokens[i:i + len(anchor)] == anchor]
    assert len(matches) == 1, scene['anchor']
    first = round(words[matches[0]]['start'] * fps) if starts else 0
    assert not starts or first > starts[-1]
    starts.append(first)
    scene['start'] = first / fps
    shot['start'] = first
    shot['camera'][0]['frame'] = first
    with (public / shot['file']).open('rb') as image:
        header = image.read(24)
    assert header.startswith(b'\x89PNG\r\n\x1a\n') and header[12:16] == b'IHDR'
    shot['pixels'] = list(struct.unpack('>II', header[16:24]))
for i, scene in enumerate(episode['scenes']):
    end = starts[i + 1] if i + 1 < len(starts) else frames
    scene['duration'] = (end - starts[i]) / fps
assert words[-1]['end'] <= episode['duration']
pcm = array('h', subprocess.check_output([
    'ffmpeg', '-v', 'error', '-i', str(public / 'narration.wav'),
    '-f', 's16le', '-ac', '1', '-ar', '12000', '-',
]))
edit['mouth'] = []
for frame in range(frames):
    samples = pcm[round(frame * 12000 / fps):round((frame + 1) * 12000 / fps)]
    rms = math.sqrt(sum(sample * sample for sample in samples) / max(1, len(samples)))
    edit['mouth'].append(sum(rms > threshold for threshold in (220, 950, 2400)))

phrases = (base / 'caption-lines.txt').read_text().splitlines()
assert ' '.join(phrases).split() == tokens, 'Captions must cover the spoken script'
captions = []
index = 0
for phrase in phrases:
    first = index
    index += len(phrase.split())
    start = round(words[first]['start'] * 1000)
    last = words[index - 1]['end']
    end = min(last + 0.32, words[index]['start']) if index < len(words) else episode['duration']
    captions.append(dict(text=phrase, startMs=start, endMs=round(end * 1000),
                         timestampMs=start, confidence=None))

def save(name, value):
    (base / name).write_text(json.dumps(value, indent=2, ensure_ascii=False) + '\n')

save('episode.json', episode)
save('captions.json', captions)
save('studio-props.json', dict(episodeId=slug, episode=episode, captions=captions,
                              portrait=True, showCaptions=True, audioEnabled=False))
print(f"{frames} frames, {len(starts)} shots, {len(tokens)} aligned words")
