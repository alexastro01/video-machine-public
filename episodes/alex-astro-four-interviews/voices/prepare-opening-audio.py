"""Conform selected reads, realign dialogue captions and mix the opening at 60 fps."""
from pathlib import Path
import argparse
import hashlib
import json
import math
import re
import subprocess
import wave

import numpy as np

FPS, RATE = 60, 48000
SPF = RATE // FPS


def info(path):
    return json.loads(path.read_text())


def save(path, value):
    path.write_text(json.dumps(value, indent=2, ensure_ascii=False) + "\n")


def sha(path):
    return hashlib.sha256(path.read_bytes()).hexdigest()


def pcm(path):
    raw = subprocess.check_output(["ffmpeg", "-nostdin", "-v", "error", "-i", str(path),
        "-ac", "1", "-ar", str(RATE), "-f", "f32le", "-"])
    return np.frombuffer(raw, "<f4").copy()


def wav(path, signal):
    with wave.open(str(path), "wb") as out:
        out.setnchannels(1)
        out.setsampwidth(2)
        out.setframerate(RATE)
        out.writeframes(np.rint(np.clip(signal, -.999, .999) * 32767).astype("<i2").tobytes())


def normalized(word):
    return re.sub(r"[^a-z0-9]", "", word.lower())


def voiced_edges(audio, lo, hi):
    """Bound actual voice energy within a cut, retaining low fricatives."""
    start = max(0, round(lo * RATE))
    end = min(len(audio), round(hi * RATE))
    hop = 240
    samples = audio[start:end]
    padded = np.pad(samples, (0, (-len(samples)) % hop))
    rms = np.sqrt((padded.reshape(-1, hop)**2).mean(axis=1))
    active = np.flatnonzero(rms > max(.0015, rms.max()*.008))
    if not len(active):
        raise ValueError(f"No audible speech between {lo} and {hi}")
    return max(lo, (start + active[0]*hop)/RATE-.012), min(hi, (start + (active[-1]+1)*hop)/RATE+.025)


def split_at_silence(audio, previous, following):
    center = (previous["end"] + following["start"]) / 2
    start = max(previous["start"] + .035, center-.48)
    end = min(following["end"] - .035, center+.48)
    if end <= start + .04:
        return center
    times = np.arange(start, end, .005)
    levels = []
    for t in times:
        ix = round(t*RATE)
        section = audio[max(0,ix-720):ix+720]
        levels.append(np.sqrt(np.mean(section**2)) + abs(t-center)*.0005)
    return float(times[int(np.argmin(levels))])


def ramp(audio, milliseconds=5):
    if len(audio):
        n = min(round(milliseconds*RATE/1000), len(audio)//2)
        if n:
            fade = np.sin(np.linspace(0, np.pi/2, n))**2
            audio[:n] *= fade
            audio[-n:] *= fade[::-1]
    return audio


def compress_robot(samples):
    # Fixed ring modulation and two short reflections add the molded call-speaker tone.
    t = np.arange(len(samples))/RATE
    s = samples * (.77 + .23*np.cos(2*np.pi*68*t))
    for delay, gain in ((.004,.13),(.009,-.10)):
        n = round(delay*RATE)
        s[n:] += gain*samples[:-n]
    return s


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("--work", type=Path, default=Path(__file__).resolve().parent)
    parser.add_argument("--repo", type=Path, default=Path.cwd())
    args = parser.parse_args()
    root, repo = args.work, args.repo
    samples, words, sources = {}, {}, {}
    for name in ("axo","robot"):
        media = root / f"{name}.mp3"
        receipt = root / f"{name}-asr.json"
        aligned = info(receipt)
        samples[name] = pcm(media)
        words[name] = [{"text": str(w.get("word",w.get("text",""))).strip(),
                        "start": float(w["start"]), "end": float(w["end"])}
                       for w in (aligned["words"] if isinstance(aligned,dict) else aligned)]
        sources[name] = {"source": media.name, "sha256": sha(media),
                         "transcript": receipt.name, "transcriptSha256": sha(receipt)}
    segments, entries, line_spans = [], [], []
    a, r = words["axo"], words["robot"]
    if not any("final" in normalized(w["text"]) for w in a):
        # Whisper recovered "Finally!" from the isolated excerpt. The full-take pass
        # had joined the two quiet pauses around it; these bounds follow the waveform.
        if not (len(a) == 8 and normalized(a[-2]["text"]).startswith("callback") and a[-1]["start"] >= 6):
            raise ValueError("Missing relief line; check the selected voice and its transcript.")
        a.insert(-1, {"text":"Finally!", "start":4.284, "end":5.257})
        a[-1].update(start=6.057, text="F—")
        sources["axo"]["alignmentNotes"] = "Isolated relief clip ASR confirms Finally. Amplitude envelope starts at 4.284 s and ends at 5.257 s. Whispered final F onset at 6.057 s."
    finally_index = next(i for i,w in enumerate(a) if "final" in normalized(w["text"]))
    curse = finally_index+1
    if len(a) <= curse:
        raise ValueError("The selected axolotl take lacks an aligned final expletive")
    why = next(i for i,w in enumerate(r) if normalized(w["text"]) == "why")
    boundary1 = split_at_silence(samples["axo"],a[finally_index-1],a[finally_index])
    boundary2 = split_at_silence(samples["axo"],a[finally_index],a[curse])
    rb = split_at_silence(samples["robot"],r[why-1],r[why])
    def add(name, start_frame, lo, hi, sequence, kind, level):
        source = samples[name]
        begin, end = voiced_edges(source,lo,hi)
        if kind == "swear":
            # Keep only the initial unvoiced /f/. The vowel and final stop never enter the dialogue stem.
            begin = max(begin, float(sequence[0]["start"]) - .003)
            end = min(end, begin+.095)
        start_sample, end_sample = round(begin*RATE), round(end*RATE)
        signal = source[start_sample:end_sample].copy()
        if name == "robot":
            signal = compress_robot(signal)
        sample_rms = np.sqrt(np.mean(signal**2))
        gain = min(18.0 if kind == "swear" else 2.8,level / max(.001,sample_rms),.91 / max(.001,float(np.max(np.abs(signal)))))
        signal = ramp(signal*gain, 3)
        segments.append((start_frame*SPF,signal))
        firsts = []
        speaker = "axolotl" if name == "axo" else "ai"
        for i,word in enumerate(sequence):
            token = normalized(word["text"])
            if kind == "intro":
                group = "applications" if i <= next(j for j,w in enumerate(sequence) if "application" in normalized(w["text"])) else "callbacks"
                cap = word["text"].strip(".,!?").upper()
                if token.isdigit() and int(token) == 1000: cap = "ONE THOUSAND"
                if token == "damn": cap = "DAAAAMN"
                if i == len(sequence)-1: cap += "?!"
            elif kind == "finally":
                group,cap = "invite","Finally!"
            elif kind == "swear":
                group,cap = "censored","F—"
            else:
                group = kind if kind == "tell" or i < 3 else "work-here"
                cap = word["text"].lower().strip(".,!?")
                if i == 0: cap = cap.capitalize()
                if i == len(sequence)-1: cap += "." if kind == "tell" else "?"
            word_begin = np.clip(word["start"],begin,end)
            word_end = np.clip(word["end"],word_begin,end)
            firsts.append({"text":cap, "start": round(start_frame/FPS+word_begin-begin,5),
                           "end":round(start_frame/FPS+word_end-begin,5),
                           "speaker":speaker,"group":group})
        firsts[0]["start"] = round(start_frame/FPS,5)
        firsts[-1]["end"] = round(start_frame/FPS + (end_sample-start_sample)/RATE,5)
        entries.extend(firsts)
        line_spans.append({"line":kind,"source":name,"sourceStartSample":start_sample,
                           "sourceEndSample":end_sample,"timelineStartFrame":int(start_frame),
                           "gain":round(float(gain),5),"processing":"68 Hz ring and 4/9 ms comb" if name=="robot" else "gain and edge fade"})
        return int(start_frame + math.ceil(len(signal)/SPF))
    intro_end = add("axo", 3, 0, boundary1, a[:finally_index],"intro", .165)
    invite = intro_end + 9
    finally_end = add("axo", invite+17,boundary1,boundary2,a[finally_index:curse],"finally",.132)
    join = finally_end+27
    ai = join+12
    question = ai+31
    tell_end = add("robot",question,0,rb,r[:why],"tell",.102)
    question_end = add("robot",tell_end+12,rb,len(samples["robot"])/RATE,r[why:],"why",.102)
    swear = question_end+22
    beep = add("axo",swear,boundary2,len(samples["axo"])/RATE,a[curse:curse+1],"swear",.085)
    censor_frames = 24
    duration_frames = beep + censor_frames + 39
    narration = np.zeros(duration_frames*SPF, dtype=np.float32)
    sfx = np.zeros_like(narration)
    for at, signal in segments:
        narration[at:at+len(signal)] += signal
    library = Path(info(repo / "channel/references/fasteditor-cinematic-sfx.json")["libraryRoot"])
    effects = []
    for title, name, frame, inpoint, outpoint, accent, volume in (
        ("Interview invitation","mix/floraphonic-ui-pop-up-5-197889.mp3",invite,.010,.088,.025,.19),
        ("Join Zoom","Clicks/Click_07.wav",join,0,.061354,.005021,.15)):
        item = library / name
        if not item.exists():
            item = repo / "public/episodes/alex-astro-rent-is-due/sfx" / Path(name).name
        signal = pcm(item)[round(inpoint*RATE):round(outpoint*RATE)]
        signal = signal*(volume/np.abs(signal).max())
        at = frame*SPF-round((accent-inpoint)*RATE)
        sfx[at:at+len(signal)] += signal
        effects.append({"action":title,"file":name,"sourceSha256":sha(item),"startSample":at,
                        "sourceIn":inpoint,"sourceOut":outpoint,"accent":accent,"frame":frame})
    t = np.arange(censor_frames*SPF)/RATE
    tone = ramp(.19*np.sin(2*np.pi*1000*t),5)
    sfx[beep*SPF:(beep+censor_frames)*SPF] += tone
    effects.append({"action":"censor","source":"synthesized 1000 Hz sine","frame":beep,
                    "durationFrames":censor_frames,"peakAmplitude":.19,"edgeFadeMs":5})
    entries[-1]["end"] = round((beep+censor_frames)/FPS,5)
    wav(root/"narration.wav",narration)
    wav(root/"effects.wav",sfx)
    wav(root/"premix.wav",narration+sfx)
    n = len(narration)
    subprocess.run(["ffmpeg","-nostdin","-v","error","-y","-i",str(root/"premix.wav"),
                    "-af",f"pan=stereo|c0=c0|c1=c0,loudnorm=I=-16:TP=-2:LRA=8,aresample={RATE},apad=whole_len={n},atrim=end_sample={n}",
                    "-c:a","pcm_s24le",str(root/"mix.wav")],check=True)
    timing = dict(fps=FPS, durationFrames=duration_frames, invite=invite, join=join,
                  ai=ai, question=question, swear=swear, beep=beep,words=entries)
    save(root/"timing.json",timing)
    save(root/"sound-cues.json",effects)
    save(root/"opening-audio-provenance.json",{"sampleRate":RATE,"fps":FPS,"sources":sources,
          "edits":line_spans,"soundEffects":effects,"mixLoudnessTargetLUFS":-16})
    print(json.dumps({k:v for k,v in timing.items() if k!="words"}))

if __name__=="__main__":
    main()
