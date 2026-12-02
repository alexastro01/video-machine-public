"""Build the reel soundtrack from the saved take, the selected effect trims and an original score."""

import json
import math
import subprocess
import tempfile
import wave
from array import array
from pathlib import Path

EP = Path(__file__).resolve().parent
MEDIA = EP.parents[1] / "public" / "episodes" / EP.name
FPS = 30
INTRO_FRAMES = 90
BODY_FRAMES = 1005
FRAMES = INTRO_FRAMES + BODY_FRAMES
INTRO_SECONDS = INTRO_FRAMES / FPS
DURATION = FRAMES / FPS
SAMPLE_RATE = 48000


def ffmpeg(*args):
    subprocess.run(["ffmpeg", "-nostdin", "-hide_banner", "-loglevel", "error", "-y", *map(str, args)], check=True)


def write_score(path, final_reveal):
    rate = 24000
    output = array("f", [0]) * (int(DURATION * rate) * 2)
    beat = 60 / 112

    def pluck(when, midi, length, amplitude, bass=False, pan=0.0):
        pitch = math.tau * 440 * 2 ** ((midi - 69) / 12)
        start = round(when * rate)
        length = min(length, DURATION - when)
        if length <= 0:
            return
        partials = ((1, 1), (2, .52), (3, .16)) if bass else ((1, 1), (3, .26), (4.02, .16))
        for index in range(round(length * rate)):
            t = index / rate
            attack = min(1, t / .006)
            decay = math.exp(-t * (7 if bass else 12))
            release = min(1, (length - t) / .05)
            sample = sum(power * math.sin(mult * pitch * t) for mult, power in partials)
            value = sample * attack * decay * release * amplitude
            pos = 2 * (start + index)
            output[pos] += value * (1 - pan)
            output[pos + 1] += value * (1 + pan)

    # Three soft roots and the chromatic approach back to F, with room between the attacks.
    pluck(.04, 53, .36, .35, True)
    pluck(.79, 69, .29, .22, pan=-.20)
    pluck(1.76, 72, .25, .18, pan=.19)
    pluck(2.34, 67, .20, .13, pan=-.10)
    harmony = [(41, 48, (57, 64)), (38, 45, (53, 60)), (43, 50, (58, 65)), (36, 43, (52, 58))]
    for bar in range(15):
        root, fifth, chord = harmony[bar % 4]
        start = INTRO_SECONDS + bar * beat * 4
        if start >= final_reveal - .55:
            break
        for step, note, length, level, low, pan in [
            (0, root + 12, .42, .49, True, -.08),
            (1.58, chord[0] + 12, .32, .24, False, -.25),
            (2, fifth + 12, .32, .32, True, -.08),
            (3.12, chord[1] + 12, .28, .19, False, .23),
        ]:
            onset = start + step * beat
            # Leave space around the delete and under-desk punchlines.
            if 26.1 < onset - INTRO_SECONDS < 27.6 or onset > final_reveal - .42:
                continue
            pluck(onset, note, length, level, low, pan)
        if bar % 4 == 3:
            pluck(start + beat * 3.58, 64, .17, .20, True)
    pluck(final_reveal + .50, 53, .48, .39, True)
    pluck(final_reveal + .73, 69, .62, .26, pan=.15)
    pcm = array("h", (round(max(-1, min(1, v)) * 24000) for v in output))
    with wave.open(str(path), "wb") as stream:
        stream.setparams((2, 2, rate, 0, "NONE", "not compressed"))
        stream.writeframes(pcm)


def write_effects(words, path):
    def word_time(phrase):
        terms = phrase.lower().split()
        tokens = [w["text"].lower().strip(".,’'!?") for w in words]
        for i in range(len(tokens) - len(terms) + 1):
            if tokens[i:i + len(terms)] == terms:
                return words[i]["start"]
        raise ValueError(f"Unknown audio anchor: {phrase}")

    # Seconds deducted from a contact place the clip's accent on the visible action.
    anchored_actions = [
        ("sunglasses", "rustle", .02, -30),
        ("tuna backup", "metal-tap", .04, -24),
        ("tuna cat picks", "metal-tap", .04, -21),
        ("two weeks in", "select", .015, -29),
        ("half a friday", "key", .007, -31),
        ("one week one", "select", .015, -27),
        ("friday deletes", "select", .015, -28),
        ("deletes friday", "key", .007, -21),
        ("under the desk", "reframe", .15, -31),
    ]
    actions = [(word_time(phrase), clip, accent, peak_db)
               for phrase, clip, accent, peak_db in anchored_actions]
    actions.append((85 / FPS, "intro-zoom", .115, -17))
    output = array("f", [0]) * (SAMPLE_RATE * FRAMES // FPS)
    for when, clip, accent, peak_db in actions:
        with wave.open(str(EP / "assets" / "sfx" / f"{clip}.wav"), "rb") as stream:
            assert stream.getnchannels() == 1 and stream.getframerate() == SAMPLE_RATE
            pcm = array("h", stream.readframes(stream.getnframes()))
        start = round((when - accent) * SAMPLE_RATE)
        gain = (32767 * 10 ** (peak_db / 20)) / max(abs(v) for v in pcm)
        for i, value in enumerate(pcm, start):
            output[i] += value * gain
    with wave.open(str(path), "wb") as stream:
        stream.setparams((1, 2, SAMPLE_RATE, 0, "NONE", "not compressed"))
        stream.writeframes(array("h", (round(v) for v in output)))


def write_narration(tmp):
    intro = tmp / "intro.wav"
    body = tmp / "body.wav"
    intro_samples = SAMPLE_RATE * INTRO_FRAMES // FPS
    body_samples = SAMPLE_RATE * BODY_FRAMES // FPS
    ffmpeg("-i", MEDIA / "intro-take-1.mp3", "-af",
           "atrim=end=3.15,atempo=1.12,aresample=48000,volume=4.2dB,"
           f"alimiter=limit=0.79:level=0:latency=1,apad=whole_len={intro_samples}",
           "-ac", 1, "-ar", SAMPLE_RATE, intro)
    ffmpeg("-i", MEDIA / "source-take-1.mp3", "-af",
           f"loudnorm=I=-16:TP=-2.1:LRA=7,aresample={SAMPLE_RATE},apad=whole_len={body_samples}",
           "-ac", 1, "-ar", SAMPLE_RATE, body)
    with wave.open(str(MEDIA / "narration.wav"), "wb") as dest:
        dest.setparams((1, 2, SAMPLE_RATE, 0, "NONE", "not compressed"))
        for clip, samples in [(intro, intro_samples), (body, body_samples)]:
            with wave.open(str(clip), "rb") as src:
                assert src.getnframes() == samples
                dest.writeframes(src.readframes(samples))


def main():
    body = json.loads((EP / "voice-alignment.json").read_text())
    intro = json.loads((EP / "intro-alignment.json").read_text())
    words = intro["words"] + [
        {"text": w["text"], "start": round(w["start"] + INTRO_SECONDS, 3),
         "end": round(w["end"] + INTRO_SECONDS, 3)} for w in body["words"]
    ]
    assert [w["text"] for w in words] == (EP / "narration.txt").read_text().split()
    assert all(0 <= w["start"] < w["end"] <= DURATION for w in words)
    doc = {"sourceTake": 1, "bodyShiftFrames": INTRO_FRAMES, "fps": FPS, "words": words,
           "sources": ["intro-alignment.json", "voice-alignment.json"]}
    (EP / "transcript-source.json").write_text(json.dumps(doc, ensure_ascii=False, indent=2) + "\n")
    with tempfile.TemporaryDirectory() as tmp:
        raw_score = Path(tmp) / "score.wav"
        reveal = next(w["start"] for w in words if w["text"] == "under")
        write_score(raw_score, reveal)
        ffmpeg("-i", raw_score, "-af", "loudnorm=I=-31:TP=-9:LRA=6", "-ar", SAMPLE_RATE,
               "-ac", 2, "-t", DURATION, MEDIA / "music.wav")
        write_narration(Path(tmp))
    write_effects(words, MEDIA / "effects.wav")
    # Duplicate the centered mono voice explicitly to avoid a stereo upmix's -3dB pad.
    ffmpeg("-i", MEDIA / "narration.wav", "-i", MEDIA / "music.wav", "-i", MEDIA / "effects.wav",
           "-filter_complex",
           "[0:a]pan=stereo|c0=c0|c1=c0[v];[2:a]pan=stereo|c0=c0|c1=c0[f];"
           "[v][1:a][f]amix=inputs=3:normalize=0,alimiter=limit=0.88:level=0:latency=1[out]",
           "-map", "[out]", "-ar", SAMPLE_RATE, "-t", DURATION, MEDIA / "mix.wav")
    print(f"Prepared {len(words)} words, {FRAMES} frames and four {DURATION:.2f}s local audio tracks.")


if __name__ == "__main__":
    main()
