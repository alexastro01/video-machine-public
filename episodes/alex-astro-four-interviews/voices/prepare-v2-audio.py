"""Build V2 from the retained V1 stems, selected replacement take and Whisper words.

Run from the video-machine root with .cache/sfx-finder-venv/bin/python
episodes/alex-astro-four-interviews/voices/prepare-v2-audio.py
Add --output /path/to/new/folder for an independent replay.
"""
from pathlib import Path
import argparse
import importlib.util
import math
import subprocess
import tempfile

import numpy as np

parser=argparse.ArgumentParser()
parser.add_argument("--work",type=Path,help="Optional flat staging directory")
parser.add_argument("--output",type=Path,help="Optional separate output directory")
parser.add_argument("--repo",type=Path,default=Path.cwd())
args=parser.parse_args()
recipe=Path(__file__).resolve()
spec=importlib.util.spec_from_file_location("opening",recipe.with_name("prepare-opening-audio.py"))
o=importlib.util.module_from_spec(spec); spec.loader.exec_module(o)
stage=args.work or (None if recipe.parent.name=="voices" else recipe.parent)
source=stage or recipe.parent
episode=stage or source.parent
public=stage or (args.repo/"public"/"episodes"/episode.name)
media_out=args.output or public
edit_out=args.output or episode
for folder in (media_out,edit_out): folder.mkdir(parents=True,exist_ok=True)
R,FPS,SPF=o.RATE,o.FPS,o.SPF
speed=1.2
timing=o.info(episode/"timing-full.json")
beats=timing["beats"]
new=dict(beats)
nframes=timing["durationFrames"]

def pcm(path,ch):
    raw=subprocess.check_output(["ffmpeg","-nostdin","-v","error","-i",str(path),
        "-ac",str(ch),"-ar",str(R),"-f","f32le","-"])
    return np.frombuffer(raw,"<f4").reshape(-1,ch)

def tempo(data, rate):
    if np.max(np.abs(data))==0:
        return np.zeros((round(len(data)/rate),data.shape[1]),np.float32)
    raw=subprocess.check_output(["ffmpeg","-nostdin","-v","error","-f","f32le","-ar",str(R),
        "-ac",str(data.shape[1]),"-i","pipe:0","-af",f"atempo={rate}","-f","f32le","pipe:1"],
        input=np.ascontiguousarray(data,dtype="<f4").tobytes())
    return np.frombuffer(raw,"<f4").reshape(-1,data.shape[1])

def write_audio(path,data):
    ch=data.shape[1]
    subprocess.run(["ffmpeg","-nostdin","-v","error","-y","-f","f32le","-ar",str(R),"-ac",str(ch),
        "-i","pipe:0","-c:a","pcm_s24le" if ch==2 else "pcm_s16le",str(path)],
        input=np.ascontiguousarray(data,dtype="<f4").tobytes(),check=True)

def fit(data,n):
    data=data[:n]
    return np.pad(data,((0,n-len(data)),(0,0)))

names=("narration","effects","mix")
original={name:pcm(public/f"{name}-full.wav",2 if name=="mix" else 1) for name in names}
assert all(len(track)==nframes*SPF for track in original.values())
chunks={name:[] for name in names}
wordlist=[]; changes=[]; cursor=0

def append(parts, frames):
    global cursor
    for name in names: chunks[name].append(fit(parts[name],frames*SPF))
    cursor+=frames

def copy(left,right,tag,with_words=True):
    start=cursor
    append({k:v[left*SPF:right*SPF] for k,v in original.items()},right-left)
    if with_words:
        for w in timing["words"]:
            if left/FPS-.000001<=w["start"]<right/FPS-.000001:
                wordlist.append(dict(w,start=round(w["start"]+(start-left)/FPS,5),end=round(w["end"]+(start-left)/FPS,5)))
    changes.append({"kind":"copy","part":tag,"sourceFrames":[left,right],"targetFrame":start})
    return start-left

def zeros(frames):
    append({k:np.zeros((0,v.shape[1]),np.float32) for k,v in original.items()},frames)

v2voice=source/"axo-v2.mp3"; receipt=source/"axo-v2-asr.json"
take=o.pcm(v2voice)
aligned=o.info(receipt)
tokens=[{"text":w.get("word",w.get("text")),"start":w["start"],"end":w["end"]}
        for w in (aligned["words"] if isinstance(aligned,dict) else aligned)]
groups=[["Not again!"],["Oh my God.","I made it through","all three.","This is it.","I’m getting a JOB!"]]
specs=[[word for group in part for word in group.split()] for part in groups]
captions=sum(specs,[])
expected="".join(map(o.normalized,captions))
heard="".join(o.normalized(w["text"]) for w in tokens)
if heard!=expected:
    raise ValueError(f"Replacement take differs from script: {heard} versus {expected}")
# Match word times by character to cover contractions joined or split by ASR.
letter_start=[];letter_end=[]
for tok in tokens:
    edges=np.linspace(tok["start"],tok["end"],len(o.normalized(tok["text"]))+1)
    letter_start.extend(edges[:-1]);letter_end.extend(edges[1:])
times=[]; pos=0
for token in captions:
    count=len(o.normalized(token))
    times.append({"text":token,"start":float(letter_start[pos]),"end":float(letter_end[pos+count-1])})
    pos+=count
split=o.split_at_silence(take,times[1],times[2])

def new_voice(which,scale,reference_frames):
    begin,end=o.voiced_edges(take,0 if which==0 else split,split if which==0 else len(take)/R)
    sample_start,sample_end=round(begin*R),round(end*R)
    dry=o.ramp(take[sample_start:sample_end].copy(),4)[:,None]
    signal=tempo(dry,scale) if scale!=1 else dry
    # Match the outgoing performance's level on both the stem and the mastered channel.
    old_slice=slice(reference_frames[0]*SPF,reference_frames[1]*SPF)
    ref_stem=original["narration"][old_slice]
    ref_mix=original["mix"][old_slice]
    rms=lambda x:float(np.sqrt(np.mean(x**2)))
    gain=min(3,rms(ref_stem)/max(.001,rms(signal)),.92/max(.001,float(np.max(np.abs(signal)))))
    signal=signal*gain
    master_gain=min(rms(ref_mix)/max(.001,rms(ref_stem)),.79/max(.001,float(np.max(np.abs(signal)))))
    stereo=np.repeat(signal*master_gain,2,axis=1)
    start=cursor
    append({"narration":signal,"effects":np.zeros_like(signal),"mix":stereo},math.ceil(len(signal)/SPF))
    utterance=times[:2] if which==0 else times[2:]
    counter=0; previous=start/FPS
    for grp,phrase in enumerate(groups[which]):
        for token in phrase.split():
            w=utterance[counter];counter+=1
            left=start/FPS+max(0,w["start"]-begin)/scale if counter>1 else start/FPS
            right=start/FPS+min(len(signal)/R,max(0,w["end"]-begin)/scale)
            if counter==len(utterance): right=start/FPS+len(signal)/R
            left=max(previous,left);assert right>left,(token,left,right)
            wordlist.append({"text":token,"speaker":"axolotl","group":"not-again" if which==0 else f"job-v2-{grp+1}",
                             "start":round(left,5),"end":round(right,5)})
            previous=right
    changes.append({"kind":"selected-replacement","line":"Not again!" if which==0 else "All three",
        "input":"axo-v2.mp3","sourceSamples":[sample_start,sample_end],"targetFrame":start,"durationSamples":len(signal),
        "tempo":scale,"stemGain":gain,"masterGain":master_gain})

copy(0,beats["round2"],"opening and next steps")
new["round2"]=cursor
left,right=beats["round2"],beats["disbelief"]
frames=math.floor((right-left)/speed+.5)
# Render clicks independently so the 1.2x edit preserves their contact and attack.
parts={k:tempo(x[left*SPF:right*SPF],speed) for k,x in original.items()}
append(parts,frames)
new["secondQuestion"]=left+round((beats["secondQuestion"]-left)/speed)
for w in timing["words"]:
    if left/FPS <= w["start"] < right/FPS:
        wordlist.append(dict(w,start=round(left/FPS+(w["start"]-left/FPS)/speed,5),
                            end=round(left/FPS+(w["end"]-left/FPS)/speed,5)))
changes.append({"kind":"pitch-preserving-speed","part":"second call join, question and response gap",
                "sourceFrames":[left,right],"targetFrame":left,"frames":frames,"tempo":speed,"filter":"ffmpeg atempo"})
new["round2Beep"]=cursor
beep_frames=20
tone=o.ramp(np.sin(2*np.pi*1000*np.arange(beep_frames*SPF)/R),5)[:,None]
beep_center=(timing["beep"]+10)*SPF
def level(name):
    return float(np.max(np.abs(original[name][beep_center:beep_center+SPF])))
append({"narration":np.zeros_like(tone),"effects":tone*level("effects"),
        "mix":np.repeat(tone*level("mix"),2,axis=1)},beep_frames)
zeros(2)
changes.append({"kind":"censor","frame":new["round2Beep"],"durationFrames":beep_frames,"frequencyHz":1000,"fadeMs":5})
new["disbelief"]=cursor
new_voice(0,speed,(beats["disbelief"],beats["stage3"]-26))
# The previous take landed 26 frames before the next notification; retain that breathing space at 1.2x.
hold=round(26/speed)
delta=copy(beats["stage3"]-hold,beats["silence"],"third and fourth interviews")
for key in ("stage3","humanCall","human3","understands","stage4","coding","assignment","asksAI","admission"):
    new[key]=beats[key]+delta
delta=copy(beats["decision"]-1,beats["celebrates"],"decision ping immediately after speech")
new["decision"]=beats["decision"]+delta
new["silence"]=new["decision"]
new["celebrates"]=cursor
new_voice(1,1,(beats["celebrates"],beats["rejection"]-23))
delta=copy(beats["rejection"]-23,nframes,"open rejection, coffee reaction and final caption")
for key in ("rejection","coffee","finalCaption"): new[key]=beats[key]+delta

assert all(w["start"]<w["end"] for w in wordlist)
assert all(a["end"]<=b["start"]+.00002 for a,b in zip(wordlist,wordlist[1:]))
for name in names:
    write_audio(media_out/f"{name}-full-v2.wav",np.concatenate(chunks[name]))
o.save(edit_out/"timing-full-v2.json",{**timing,"durationFrames":cursor,"beats":new,"words":wordlist})
o.save(edit_out/"v2-audio-provenance.json",{"rate":R,"fps":FPS,"durationFrames":cursor,"sourceFiles":{
    "replacementTake":o.sha(v2voice),"replacementASR":o.sha(receipt),
    **{name:o.sha(public/f"{name}-full.wav") for name in names}},
    "changes":changes,"oldBeats":beats,"newBeats":new})
print("V2 frames",cursor,"seconds",cursor/FPS,"beats",new)
