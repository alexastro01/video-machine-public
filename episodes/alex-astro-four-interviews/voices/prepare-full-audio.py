"""Assemble all four interviews from the saved opening and recorded role takes.

From the video-machine repository root:
    .cache/sfx-finder-venv/bin/python episodes/alex-astro-four-interviews/voices/prepare-full-audio.py

Use --output /path/to/empty/folder to replay into a separate directory.
The selected opening mix and stems live beside the full mix in public/episodes;
the opening timing remains in its episode folder and voice originals are in voices/.
"""
from pathlib import Path
import argparse
import difflib
import importlib.util
import json
import math
import re
import subprocess
import tempfile

import numpy as np

parser = argparse.ArgumentParser()
parser.add_argument("--work", type=Path, help="Flat staging directory containing all selected inputs")
parser.add_argument("--output", type=Path, help="Optional flat output directory for an independent replay")
parser.add_argument("--repo", type=Path, default=Path.cwd())
args = parser.parse_args()
voice_dir = Path(__file__).resolve().parent
staging = args.work or (None if voice_dir.name == "voices" else voice_dir)
episode_dir = staging or voice_dir.parent
source_dir = staging or voice_dir
opening_media = staging or (args.repo / "public" / "episodes" / episode_dir.name)
media_out = args.output or opening_media
edit_out = args.output or episode_dir
media_out.mkdir(parents=True,exist_ok=True)
edit_out.mkdir(parents=True,exist_ok=True)
temporary = tempfile.TemporaryDirectory(prefix="interview-audio-")
intermediate = Path(temporary.name)
spec = importlib.util.spec_from_file_location("opening_audio", Path(__file__).with_name("prepare-opening-audio.py"))
o = importlib.util.module_from_spec(spec)
spec.loader.exec_module(o)
R, FPS, SPF = o.RATE, o.FPS, o.SPF

# Each bar marks a caption phrase. The actor's uninterrupted delivery supplies the timing.
roles = {
    "axo": [
        ("next", "At least I got | the next steps."),
        ("real", "Are you for real?"),
        ("third", "Okay. Third stage. | That’s gotta | mean something."),
        ("okay", "Yeah. It’s okay. | I get it."),
        ("coding", "Okay. Coding interview. | I can do this."),
        ("asksAI", "But you guys use AI | in your day job, | right?"),
        ("job", "Oh my God. | I made it through | all four. | This is it. | I’m getting a JOB!"),
    ],
    "human": [
        ("hello", "Yeah, sorry, man. | We get thousands | of applications. | Gotta filter them | somehow. | Anyway, let’s get | to know each other."),
        ("project", "Please implement | an end-to-end | backend system. | No AI allowed."),
        ("twoYears", "Oh, yeah. | We haven’t written | code by hand | in two years."),
    ]
}
sources, audio, by_line, inputs, matches = {}, {}, {}, {}, {}
edits, fxlog = [], []
opening = o.info(episode_dir/"timing.json")
first = int(opening["durationFrames"])
words = [dict(w) for w in opening["words"]]
beats, clips, effects = {}, [], []

def normal(text):
    return re.sub("[^a-z0-9]", "", text.casefold())

def align(name, source_words):
    role = roles[name]
    spoken = []
    for line, text in role:
        for i, phrase in enumerate(text.split("|")):
            for token in phrase.split():
                spoken.append({"line":line,"text":token,"group":f"{line}-{i+1}"})
    reference = "".join(normal(w["text"]) for w in spoken)
    chars, starts, ends = [], [], []
    for w in source_words:
        text = normal(w.get("word",w.get("text","")))
        if not text:
            continue
        bounds = np.linspace(w["start"], w["end"], len(text)+1)
        chars.extend(text); starts.extend(bounds[:-1]); ends.extend(bounds[1:])
    actual = "".join(chars)
    # Align letters rather than space-delimited tokens so Whisper's "end to end"
    # and the caption "end-to-end" share the same complete spoken interval.
    sequence = difflib.SequenceMatcher(None,reference,actual,autojunk=False)
    anchors, corresponding = [], []
    for left,right,n in sequence.get_matching_blocks():
        anchors.extend(range(left,left+n))
        corresponding.extend(range(right,right+n))
    ratio = len(anchors)/len(reference)
    if ratio < .88:
        raise ValueError(f"{name} take differs from script ({ratio:.1%} aligned). Recheck the edited lines.")
    onset = np.interp(np.arange(len(reference)),anchors,np.array(starts)[corresponding])
    offset = np.interp(np.arange(len(reference)),anchors,np.array(ends)[corresponding])
    pos=0
    for w in spoken:
        n=len(normal(w["text"]))
        w.update(start=float(onset[pos]),end=float(offset[pos+n-1]))
        pos+=n
    matches[name]={"characterMatchFraction":round(ratio,4),"transcript":" ".join(w.get("word",w.get("text","")) for w in source_words)}
    return spoken

for name in roles:
    file=source_dir/f"{name}-full.mp3"
    receipt=source_dir/f"{name}-full-asr.json"
    audio[name]=o.pcm(file)
    doc=o.info(receipt)
    wordlist=doc["words"] if isinstance(doc,dict) else doc
    speech=align(name, wordlist)
    sources[name]={"source":file.name,"sourceSha256":o.sha(file),"asr":receipt.name,"asrSha256":o.sha(receipt)}
    ordered=[]
    for key,_ in roles[name]:
        lst=[w for w in speech if w["line"]==key]
        ordered.append(lst)
        by_line[key]=lst
    boundaries=[0.] + [o.split_at_silence(audio[name],previous[-1],following[0]) for previous,following in zip(ordered,ordered[1:])] + [len(audio[name])/R]
    for (key,_),lo,hi in zip(roles[name],boundaries,boundaries[1:]):
        lo,hi=o.voiced_edges(audio[name],lo,hi)
        inputs[key]=(name,round(lo*R),round(hi*R))

def add(key,frame,target_rms):
    who,begin,end=inputs[key]
    signal=audio[who][begin:end].copy()
    rms=float(np.sqrt(np.mean(signal**2)))
    level=min(2.8,target_rms/max(rms,.001),.92/max(float(np.abs(signal).max()),.001))
    clips.append((frame*SPF,o.ramp(signal*level,4)))
    slot=by_line[key]
    previous=frame/FPS
    for i,w in enumerate(slot):
        lo=max(previous,frame/FPS+max(0,w["start"]-begin/R)) if i else frame/FPS
        hi=min((frame*SPF+len(signal))/R,frame/FPS+max(0,w["end"]-begin/R)) if i<len(slot)-1 else (frame*SPF+len(signal))/R
        if hi <= lo:
            raise ValueError(f"Voiced timing error on {key} {w['text']} {lo} {hi}")
        words.append({"text":w["text"],"speaker":"axolotl" if who=="axo" else "human",
                      "group":w["group"],"start":round(lo,5),"end":round(hi,5)})
        previous=hi
    edits.append({"line":key,"source":who,"sourceStartSample":begin,"sourceEndSample":end,
                  "timelineStartFrame":frame,"gain":round(level,5)})
    return frame+math.ceil(len(signal)/SPF)

library=Path(o.info(args.repo/"channel/references/fasteditor-cinematic-sfx.json")["libraryRoot"])
def effect(kind,frame,action):
    name,lo,hi,accent,gain=(
        ("mix/floraphonic-ui-pop-up-5-197889.mp3",.010,.088,.025,.19) if kind=="ping" else
        ("Clicks/Click_07.wav",0,.061354,.005021,.15))
    source=library/name
    if not source.exists():
        source=args.repo/"public/episodes/alex-astro-rent-is-due/sfx"/Path(name).name
    signal=o.pcm(source)[round(lo*R):round(hi*R)]
    at=frame*SPF-round((accent-lo)*R)
    effects.append((at,signal*(gain/np.abs(signal).max())))
    fxlog.append({"action":action,"frame":frame,"startSample":at,"source":name,"sha256":o.sha(source),
                  "sourceIn":lo,"sourceOut":hi,"sourceAccent":accent})

# Round two uses the original robot recording, including its internal mechanical pause.
narration0=o.pcm(opening_media/"narration.wav"); effects0=o.pcm(opening_media/"effects.wav")
assert len(narration0)==len(effects0)==first*SPF
beats["nextSteps"]=first+2
effect("ping",beats["nextSteps"],"Next steps inbox")
end=add("next",beats["nextSteps"]+13,.123)
beats["round2"]=end+17
effect("click",beats["round2"],"Join second interview")
beats["secondQuestion"]=beats["round2"]+22
robot_words=[w for w in opening["words"] if w["speaker"]=="ai"]
robot_start=opening["question"]*SPF; robot_end=round(robot_words[-1]["end"]*R)
robot=narration0[robot_start:robot_end]
clips.append((beats["secondQuestion"]*SPF,robot))
shift=(beats["secondQuestion"]-opening["question"])/FPS
for w in robot_words:
    words.append(dict(w,start=round(w["start"]+shift,5),end=round(w["end"]+shift,5),group="round2-"+w["group"]))
edits.append({"line":"secondQuestion","source":"opening narration.wav","sourceStartSample":robot_start,
              "sourceEndSample":robot_end,"timelineStartFrame":beats["secondQuestion"],"gain":1})
beats["disbelief"]=beats["secondQuestion"]+math.ceil(len(robot)/SPF)+14
end=add("real",beats["disbelief"],.14)
beats["stage3"]=end+26
effect("ping",beats["stage3"],"Third interview invitation")
end=add("third",beats["stage3"]+14,.126)
beats["humanCall"]=end+15
effect("click",beats["humanCall"],"Join human interview")
beats["human3"]=beats["humanCall"]+17
end=add("hello",beats["human3"],.115)
beats["understands"]=end+10
end=add("okay",beats["understands"],.12)
beats["stage4"]=end+24
effect("click",beats["stage4"],"Coding screen shared")
beats["coding"]=beats["stage4"]+20
end=add("coding",beats["coding"],.129)
beats["assignment"]=end+14
end=add("project",beats["assignment"],.115)
beats["asksAI"]=end+17
end=add("asksAI",beats["asksAI"],.133)
beats["admission"]=end+12
end=add("twoYears",beats["admission"],.116)
beats["silence"]=end
# The P1's attack starts 15 ms before its visual crest. Leave 120 clean frames.
beats["decision"]=end+121
effect("ping",beats["decision"],"Hiring decision inbox")
beats["celebrates"]=beats["decision"]+21
end=add("job",beats["celebrates"],.145)
beats["rejection"]=end+23
effect("click",beats["rejection"],"Open cousin email")
beats["coffee"]=beats["rejection"]+105
beats["finalCaption"]=beats["coffee"]+47
total=beats["finalCaption"]+108

narration=np.zeros(total*SPF,np.float32); narrative_fx=np.zeros_like(narration)
narration[:len(narration0)]=narration0; narrative_fx[:len(effects0)]=effects0
for at,x in clips: narration[at:at+len(x)]+=x
for at,x in effects: narrative_fx[at:at+len(x)]+=x
assert all(w["start"]<w["end"] and 0<=w["start"]<total/FPS for w in words)
assert all(a["end"]<=b["start"]+.00001 for a,b in zip(words,words[1:]))
assert not np.any((narration+narrative_fx)[beats["silence"]*SPF:(beats["silence"]+120)*SPF])

o.wav(media_out/"narration-full.wav",narration)
o.wav(media_out/"effects-full.wav",narrative_fx)
offset=first*SPF
o.wav(intermediate/"premix-full-tail.wav",narration[offset:]+narrative_fx[offset:])
tail_samples=(total-first)*SPF
subprocess.run(["ffmpeg","-nostdin","-v","error","-y","-i",str(intermediate/"premix-full-tail.wav"),
    "-af",f"pan=stereo|c0=c0|c1=c0,loudnorm=I=-16:TP=-2:LRA=8,aresample={R},apad=whole_len={tail_samples},atrim=end_sample={tail_samples}",
    "-c:a","pcm_s24le",str(intermediate/"mix-full-tail.wav")],check=True)
subprocess.run(["ffmpeg","-nostdin","-v","error","-y","-i",str(opening_media/"mix.wav"),"-i",str(intermediate/"mix-full-tail.wav"),
    "-filter_complex","[0:a][1:a]concat=n=2:v=0:a=1[mix]","-map","[mix]","-c:a","pcm_s24le",str(media_out/"mix-full.wav")],check=True)
o.save(edit_out/"timing-full.json",{**opening,"durationFrames":total,"beats":beats,"words":words})
o.save(edit_out/"full-audio-provenance.json",{"rate":R,"fps":FPS,"openingSamplesPreservedPerChannel":offset,
       "openingMixSha256":o.sha(opening_media/"mix.wav"),"sources":sources,"asrAlignment":matches,"edits":edits,
       "additionalSfx":fxlog,"openingSfx":"sound-cues.json","durationFrames":total,"finalHolds": {
       "awkwardSilenceFrames":120,"emailBeforeCoffeeFrames":105,"finalCaptionFrames":108}})
temporary.cleanup()
print(json.dumps({"seconds":total/FPS,"frames":total,"beats":beats,"sources":matches}))
