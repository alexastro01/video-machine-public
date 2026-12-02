"""Assemble reusable, exact-take multi-character dialogue and word timing."""
from pathlib import Path
import json, math, re, subprocess, wave
import numpy as np

ROOT = Path(__file__).resolve().parents[1]
R = 48000


def run(args):
    result = subprocess.run(args, capture_output=True)
    if result.returncode:
        raise RuntimeError(result.stderr.decode(errors='replace')[-5000:])
    return result.stdout


def pcm(file):
    return np.frombuffer(run(['ffmpeg', '-v', 'error', '-i', str(file), '-f', 'f32le', '-ac', '1', '-ar', str(R), '-']), '<f4').copy()


def wav(file, audio):
    with wave.open(str(file), 'wb') as f:
        f.setnchannels(1)
        f.setsampwidth(2)
        f.setframerate(R)
        f.writeframes((np.clip(audio, -.98, .98) * 32767).astype('<i2').tobytes())


def normal(text):
    return re.sub('[^a-z0-9]', '', text.lower())


def assemble(slug):
    base = ROOT / 'episodes' / slug
    public = ROOT / 'public/episodes' / slug
    public.mkdir(parents=True, exist_ok=True)
    spec = json.loads((base / 'dialogue.json').read_text())
    rate = spec.get('narrationSpeed', 1)
    if not .8 <= rate <= 1.2:
        raise RuntimeError('Dialogue speed must stay within the 20% retiming limit')
    sources = {}
    for speaker, voice in spec['voices'].items():
        file = public / f'source-{speaker}-take-{voice["take"]}.mp3'
        source = json.loads((base / voice['words']).read_text())
        words = [w.copy() for w in source['words'] if w.get('type', 'word') == 'word']
        skipped = words[:voice.get('skipLeadingTranscriptTokens', 0)]
        words = words[voice.get('skipLeadingTranscriptTokens', 0):]
        expected = [w for line in spec['lines'] if line['speaker'] == speaker for w in line['text'].split()]
        if len(words) != len(expected):
            raise RuntimeError(f'{speaker}: script has {len(expected)} words; transcript has {len(words)}')
        for word, text in zip(words, expected):
            if normal(word['text']) != normal(text):
                raise RuntimeError(f'{speaker}: transcript mismatch {word["text"]!r} / {text!r}')
            word['text'] = text
        sources[speaker] = {'file': str(file.relative_to(ROOT)), 'samples': pcm(file), 'words': words, 'cursor': 0, 'trim': voice.get('sourceTrimStart', 0), 'skipped': skipped}
    cursor = 0
    lines, segments, captions, edits = [], [], [], []
    for index, line in enumerate(spec['lines']):
        source = sources[line['speaker']]
        count, offset = len(line['text'].split()), source['cursor']
        words = source['words'][offset:offset + count]
        source['cursor'] += count
        first, last = words[0]['start'], words[-1]['end']
        prior = source['words'][offset - 1]['end'] if offset else source['trim']
        next_start = source['words'][offset + count]['start'] if offset + count < len(source['words']) else len(source['samples']) / R
        lo = (prior + first) / 2 if offset else source['trim']
        hi = (last + next_start) / 2
        chunk = source['samples'][round(lo * R):round(hi * R)]
        active = np.flatnonzero(np.abs(chunk) > .0032)
        if not len(active):
            raise RuntimeError(f'Silent line: {line["id"]}')
        a, z = max(0, int(active[0]) - round(.009 * R)), min(len(chunk), int(active[-1]) + round(.045 * R))
        start, end = lo + a / R, lo + z / R
        original = public / f'line-{index:02d}-source.wav'
        target = public / f'line-{index:02d}.wav'
        wav(original, chunk[a:z])
        run(['ffmpeg', '-v', 'error', '-y', '-i', str(original), '-af', f'atempo={rate}', '-ar', str(R), '-ac', '1', str(target)])
        audio = pcm(target)
        seconds = len(audio) / R
        rms = float(np.sqrt(np.mean(audio ** 2)))
        audio *= min(2.5, .13 / max(.001, rms))
        row = {**line, 'start': cursor, 'end': cursor + seconds, 'duration': seconds, 'words': []}
        for word in words:
            at = cursor + max(0, (word['start'] - start) / rate)
            finish = min(cursor + seconds, cursor + max(.012, (word['end'] - start) / rate))
            if finish <= at:
                raise RuntimeError(f'Word outside trimmed performance: {word["text"]}')
            row['words'].append({'text': word['text'], 'start': round(at, 6), 'end': round(finish, 6), 'speaker': line['speaker'], 'line': line['id']})
            display = spec.get('captionReplacements', {}).get(word['text'], word['text'])
            captions.append({'text': display, 'startMs': round(at * 1000), 'endMs': round(finish * 1000), 'timestampMs': round(at * 1000), 'confidence': None})
        lines.append(row)
        segments.extend([audio, np.zeros(round(line['afterPause'] * R))])
        edits.append({'line': line['id'], 'speaker': line['speaker'], 'source': source['file'], 'sourceStart': start, 'sourceEnd': end, 'outputStart': cursor, 'outputEnd': cursor + seconds, 'speed': rate, 'skippedLeadingTranscriptTokens': source['skipped'] if not offset else []})
        cursor += seconds + line['afterPause']
    fps = spec.get('fps', 30)
    duration = math.ceil(cursor * fps) / fps
    samples = round(duration * R)
    narration = np.concatenate(segments)
    narration = np.pad(narration, (0, max(0, samples - len(narration))))[:samples]
    wav(public / 'narration-raw.wav', narration)
    run(['ffmpeg', '-v', 'error', '-y', '-i', str(public / 'narration-raw.wav'), '-af', 'loudnorm=I=-16:TP=-2:LRA=8', '-ar', str(R), '-ac', '2', str(public / 'narration.wav')])
    result = {'id': slug, 'fps': fps, 'duration': duration, 'frames': round(duration * fps), 'narrationSpeed': rate, 'lines': lines}
    for file, data in [('dialogue-timeline.json', result), ('captions.json', captions), ('audio-edit.json', edits), ('transcript-source.json', {'sourceTake': {s: v['take'] for s, v in spec['voices'].items()}, 'words': [w for line in lines for w in line['words']]})]:
        (base / file).write_text(json.dumps(data, indent=2) + '\n')
    return spec, result, narration
