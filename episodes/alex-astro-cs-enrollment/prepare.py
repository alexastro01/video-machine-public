"""Conform the recorded Alex takes, build just the two reflected words, and print the opening master."""
import hashlib
import json
import subprocess
import sys
import tempfile
from pathlib import Path

import numpy as np

ep = Path(__file__).resolve().parent
root = ep.parents[1]
sys.path.insert(0, str(ep.parent / "alex-astro-job-market-hell"))
from audio_tools import active_rms, audio_filter, meter, read, rms, save, sr, wav

pub = root / "public/episodes" / ep.name
pub.mkdir(parents=True, exist_ok=True)
plan = json.loads((ep / "opening.json").read_text())
source = json.loads((ep / "takes/source-words.json").read_text())
canonical = json.loads((ep / "episode.json").read_text())
picture = ep / "opening" if "--opening" in sys.argv or canonical.get("lectureFull") else ep
episode = json.loads((picture / "episode.json").read_text())
fps, frames = episode["fps"], plan["frames"]
block = sr // fps
dry = np.zeros(frames * block)
effects = np.zeros_like(dry)
echo = np.zeros_like(dry)


def put(track, part, at):
    begin = round(at * sr)
    size = min(len(part), len(track) - begin)
    track[begin:begin + size] += part[:size]


def taper(part, attack=.004, release=.010):
    value = part.copy()
    for ramp, tail in [(attack, False), (release, True)]:
        n = min(len(value), max(1, round(sr * ramp)))
        window = np.linspace(0, 1, n)
        if tail:
            value[-n:] *= window[::-1]
        else:
            value[:n] *= window
    return value


def at_level(part, level):
    return part * (10 ** (level / 20) / max(active_rms(part), .00001))


for name, edit in plan["voiceEdit"].items():
    take = read(ep / "takes" / source[name]["source"])
    kept = np.concatenate([taper(take[round(a*sr):round(b*sr)]) for a, b in edit["keep"]])
    target = round(len(kept) / edit["tempo"])
    clean = audio_filter(np.pad(kept, (0, sr//5)),
        f"highpass=f=60,atempo={edit['tempo']},acompressor=threshold=.18:ratio=2:attack=7:release=55")[:target]
    put(dry, at_level(taper(clean), edit["activeDb"]), edit["at"])

last_word = source["quiet"]["words"][-1]
spoken_word = dry[round((last_word["start"]-.20-.045)*sr):round((last_word["end"]-.20+.075)*sr)]
reflections = [(0, 1), (.029, .24), (.057, .14), (.089, .09), (.122, .055)]
for i, (at, db) in enumerate(zip(plan["echoEdit"]["times"], plan["echoEdit"]["levelsDb"])):
    speed = plan["echoEdit"].get("tempo", 1)
    word = audio_filter(np.pad(taper(spoken_word), (0, sr//8)),
                        f"highpass=f=200,lowpass=f={2950-i*700},atempo={speed}")[:round(len(spoken_word)/speed)]
    returning = np.zeros(len(word) + round(.127*sr))
    for delay, gain in reflections:
        put(returning, word * gain, delay)
    put(echo, returning * 10**(db/20), at)
voice = dry + echo
wav(pub / "narration.wav", voice)
digest = hashlib.sha256((pub / "narration.wav").read_bytes()).hexdigest()
timing = picture / "transcript-source.json"
if not timing.exists() or json.loads(timing.read_text())["sha256"] != digest:
    subprocess.run(["uv", "run", "--quiet", "--python", "3.11", "--with", "torch==2.8.0", "--with",
                    "torchaudio==2.8.0", "--with", "numpy", "python", str(ep / "align-takes.py"), "--master", "--output", str(timing)], check=True)
words = json.loads(timing.read_text())["words"]
assert [w["text"] for w in words] == " ".join(plan["lines"].values()).split()
starts = [round(w["start"] * fps) for w in words]
ends = [int(np.ceil(w["end"] * fps)) for w in words]

# Shape the fluorescent hum and the little party of parents from local FASTEDITOR sounds.
sfx_log = []
def cue(name, sound, at, voice_db, delta):
    sound = sound * 10**((voice_db + delta)/20) / max(rms(sound), .00001)
    put(effects, sound, at)
    sfx_log.append({"sound": name, "at": round(at, 4), "seconds": round(len(sound)/sr, 4), "relativeRmsDb": delta})

cut = plan["cutFrame"] / fps
t = np.arange(round(cut * sr)) / sr
rng = np.random.default_rng(2019)
room = audio_filter(rng.normal(size=len(t)), "highpass=f=140,lowpass=f=950")
hum = .49*np.sin(2*np.pi*119.8*t) + .19*np.sin(2*np.pi*239.6*t) + .15*np.sin(2*np.pi*359.4*t) + .21*room
hum *= 1 + .09*np.sin(t*2*np.pi*5.3)
cue("single ceiling lamp and room air", taper(hum, .008, .05), 0, -21, -12)
lamp = read(ep / "sfx/lamp.mp3")
click = taper(audio_filter(lamp[round(.385*sr):round(.52*sr)], "highpass=f=850,lowpass=f=5800"))
cue("lamp relay", click, .09, -21, -11)
cheer = read(ep / "sfx/cheer.mp3")[round(.14*sr):round(2.42*sr)]
cheer = audio_filter(cheer, "highpass=f=220,lowpass=f=5600,aresample=16000,aresample=48000")
cue("parents cheering", taper(cheer, .035, .65), cut, -18.7, -11.5)
clap = taper(read(ep / "sfx/clap.mp3")[:round(.13*sr)])
for n in (14, 16, 18, 20):
    cue("parents clap", clap, starts[n]/fps, -18.7, -11)
wav(pub / "effects.wav", effects)
wav(pub / "silence.wav", np.zeros_like(voice))

mix = voice + effects
gain = -14 - meter(mix)[0]
with tempfile.TemporaryDirectory() as temp:
    encoded = Path(temp) / "master.m4a"
    for _ in range(6):
        master = audio_filter(mix, f"volume={gain:.5f}dB,aresample=192000,alimiter=limit=.850:level=false:attack=4:release=65:latency=1,aresample=48000")[:len(mix)]
        wav(pub / "mix.wav", master)
        subprocess.run(["ffmpeg","-v","error","-y","-i",str(pub/"mix.wav"),"-c:a","aac","-b:a","256k","-ar",str(sr),"-ac","1",str(encoded)], check=True)
        integrated, peak = meter(read(encoded))
        if abs(integrated + 14) < .05:
            break
        gain += -14 - integrated
assert abs(integrated + 14) <= .11 and peak <= -1, (integrated, peak)

# The reflected words belong to the room. Their level never drives Alex's mouth.
band = audio_filter(dry, "highpass=f=170,lowpass=f=3300")
energy = np.sqrt(np.mean(band.reshape(frames, block)**2, axis=1))
mouth = np.zeros(frames, dtype=int)
for name, first, end in [("quiet",0,7), ("ceiling",9,11), ("flashback",11,21)]:
    a, b = max(0, starts[first]-2), min(frames, ends[end-1]+3)
    strong = max(float(np.percentile(energy[a:b], 76)), .001)
    for f in range(a, b, 2):
        strength = energy[f:min(f+2,b)].mean()/strong
        mouth[f:min(f+2,b)] = 2 if strength>.64 else 1 if strength>.15 else 0
captions = [{"text": (" " if i else "")+w["text"], "startMs": round(w["start"]*1000), "endMs": round(w["end"]*1000),
             "timestampMs": round(w["start"]*1000), "confidence": None} for i,w in enumerate(words)]
save(picture / "captions.json", captions)
episode["duration"] = frames/fps
episode["scenes"][0]["duration"] = plan["cutFrame"]/fps
episode["scenes"][1]["start"] = plan["cutFrame"]/fps
episode["scenes"][1]["duration"] = (frames-plan["cutFrame"])/fps
episode["lectureHall"] = {**{k:plan[k] for k in ["cutFrame","counter","year","banner","card","pages"]},
    "starts":starts,"ends":ends,"mouth":mouth.tolist(),
    "portraits":[{"frame":0,"role":"alex","pose":"quiet"},{"frame":starts[9]-2,"role":"alex","pose":"ceiling"},
                 {"frame":plan["cutFrame"],"role":"alex","pose":"flashback"}]}
save(picture/"episode.json",episode)
save(picture/"sound.json", {"sampleRate":sr,"music":False,"echo":{"word":"anymore","isolatedSource":source["quiet"]["source"],
    "placements":plan["echoEdit"],"reflectionsSecondsAndGains":reflections},"sources":{
    "cheer":"FASTEDITOR / 230 mixed sound effcts / Kids Cheering - Gaming Sound Effect (HD) (320 kbps).mp3",
    "clap":"FASTEDITOR / 450 cinematic sound effects / mix/clap-10-36723.mp3",
    "lamp":"FASTEDITOR / 450 cinematic sound effects / mix/lamp-click_on_off-104823.mp3"},"cues":sfx_log,
    "masterLufs":integrated,"aacTruePeakDbtp":peak,"timing":"Word alignment on conformed 48 kHz mono voice stem including the two echoes."})
print(f"{frames} frames, {len(words)} words, AAC {integrated:.1f} LUFS and {peak:.1f} dBTP.")
