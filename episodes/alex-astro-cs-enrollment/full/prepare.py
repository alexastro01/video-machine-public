"""Conform the approved opening and the three recorded roles to the complete picture."""
import hashlib
import json
import math
import subprocess
import sys
import tempfile
from pathlib import Path

import numpy as np

full = Path(__file__).resolve().parent
ep = full.parent
root = ep.parents[1]
sys.path.insert(0,str(ep.parent/"alex-astro-job-market-hell"))
from audio_tools import active_rms, audio_filter, meter, read, rms, save, sr, wav

plan = json.loads((full/"cut.json").read_text())
subprocess.run([sys.executable, str(ep/"prepare.py"), "--opening"], check=True)
opening = json.loads((ep/"opening/episode.json").read_text())
first = opening["lectureHall"]
pub = root/"public/episodes"/ep.name
stems = pub/"full"
stems.mkdir(parents=True,exist_ok=True)
fps = opening["fps"]
block = sr//fps
frames = round(plan["seconds"]*fps)
voice = np.zeros(frames*block)
effects = np.zeros_like(voice)
opening_voice = read(pub/"narration.wav")
opening_fx = read(pub/"effects.wav")
voice[:len(opening_voice)] = opening_voice
effects[:len(opening_fx)] = opening_fx

def taper(data, attack=.004, release=.009):
    x = data.copy()
    for t, tail in [(attack,False),(release,True)]:
        n = min(len(x), max(1,round(t*sr)))
        ramp = np.linspace(0,1,n)
        if tail: x[-n:] *= ramp[::-1]
        else: x[:n] *= ramp
    return x

lines = plan["lines"]
cursor = plan["dinnerStartFrame"]*block
loop_frame = frames-plan["loopHoldFrames"]
body_seconds = (loop_frame*block-cursor)/sr - sum(line["gap"] for line in lines) - .015
tempo = sum(b-a for line in lines for a,b in line["keep"])/body_seconds
cuts = {}
for line in lines:
    name = line["id"]
    take = read(full/"takes"/(name+".mp3"))
    raw = np.concatenate([taper(take[round(a*sr):round(b*sr)]) for a,b in line["keep"]])
    size = round(len(raw)/tempo)
    clean = audio_filter(np.pad(raw,(0,sr//4)),f"highpass=f=65,atempo={tempo:.7f},acompressor=threshold=.19:ratio=1.8:attack=7:release=50")[:size]
    level = {"between":-20.1,"allegedly":-20,"rehook":-19.9,"trophy":-17.3,"class":-19.6}.get(name,-18.8)
    clean = taper(clean) * 10**(level/20)/active_rms(clean)
    cursor += round(line["gap"]*sr)
    voice[cursor:cursor+len(clean)] += clean
    cuts[name] = {"in":round(cursor/sr,5),"out":round((cursor+len(clean))/sr,5),"activeDb":level}
    cursor += len(clean)
wav(stems/"narration.wav",voice)
sha = hashlib.sha256((stems/"narration.wav").read_bytes()).hexdigest()
timing = ep/"transcript-source.json"
if not timing.exists() or json.loads(timing.read_text()).get("sha256") != sha:
    subprocess.run(["uv","run","--offline","--quiet","--python","3.11","--with","torch==2.8.0","--with","torchaudio==2.8.0","--with","numpy","python",str(ep/"align-takes.py"),"--full","--master","--output",str(timing)],check=True)
aligned = json.loads(timing.read_text())
archived = json.loads((ep/"opening/transcript-source.json").read_text())["words"]
# The unaltered opening stem is identical through "life". Its short-window alignment resolves the
# quiet second reflection, which whole-episode CTC can confuse with the first.
words = archived + aligned["words"][len(archived):]
aligned["words"] = words
aligned["openingAlignment"] = "opening/transcript-source.json"
save(timing,aligned)
assert [w["text"] for w in words] == (ep/"narration.txt").read_text().split()
starts = [round(w["start"]*fps) for w in words]
ends = [math.ceil(w["end"]*fps) for w in words]
pages = list(first["pages"])
portraits = list(first["portraits"])
scene_starts = {"empty":0,"flashback":first["cutFrame"],"dinner":plan["dinnerStartFrame"]}
indices = {}
i = len(first["starts"])
for line in lines:
    indices[line["id"]] = i
    scene = line["scene"]
    if scene not in scene_starts:
        scene_starts[scene] = max(ends[i-1]+1,starts[i]-5)
    cue_frame = scene_starts[scene] if line is next(l for l in lines if l["scene"]==scene) else max(ends[i-1]+1,starts[i]-3)
    portraits.append({"frame":cue_frame,"role":line["role"],"pose":line["pose"]})
    for count in line["pages"]:
        pages.append([i,i+count-1])
        i += count
assert i==len(words)
def at(name,j=0):
    return starts[indices[name]+j]
events = {
    "empty":{"echo1":starts[7],"echo2":starts[8],"why":starts[9]},
    "flashback":{"learn":starts[14],"life":starts[20]},
    "dinner":{"turn":scene_starts["dinner"]+5,"ask":at("aunt",1),"now":at("aunt",5),"answer":at("between"),"jobs":at("between",2)},
    "board":{"zip1":at("robots",1),"zip2":at("robots",4),"zip3":at("robots",5)+7,"shrug":at("allegedly")},
    "study":{"wave1":scene_starts["study"]+1,"slam1":at("left",2)+8,"wave2":at("left",3)+9,"slam2":at("nurse",0)+2,"nurse":at("nurse",4),"thriving":at("nurse",7)},
    "rehook":{"lean":at("rehook",0),"dark":at("rehook",3),"look":at("rehook",4)},
    "portal":{"arrival1":at("graduates",0),"arrival2":at("graduates",1),"arrival3":at("graduates",2),
        "offer1":at("graduates",3),"offer2":at("graduates",5),"offer3":at("graduates",6),
        "soon":at("rare",0),"rare":at("rare",3),"printer":at("printer",3),"works":at("printer",5)},
    "payoff":{"counter":scene_starts["payoff"]+1,"land":at("trophy",1),"shine":at("trophy",4),"class":at("class",0),"punch":at("class",2),"loop":loop_frame},
}
scenes, manifest_scenes = [], []
for n,spec in enumerate(plan["scenes"]):
    key = spec["id"]
    start = scene_starts[key]
    stop = scene_starts[plan["scenes"][n+1]["id"]] if n+1<len(plan["scenes"]) else frames
    scenes.append({"id":key,"start":start,"frames":stop-start,"events":events[key]})
    word = {"empty":"No one","flashback":"They told us"}.get(key)
    if word is None: word = next(l["text"] for l in lines if l["scene"]==key)
    manifest_scenes.append({**spec,"start":start/fps,"duration":(stop-start)/fps,"anchor":word})
# Track mouth energy on the conformed audio. Keep the room reflections out of Alex's performance.
band = audio_filter(voice,"highpass=f=160,lowpass=f=3400")
energy = np.sqrt(np.mean(band.reshape(frames,block)**2,axis=1))
mouth = np.zeros(frames,dtype=int)
mouth[:scene_starts["dinner"]] = first["mouth"][:scene_starts["dinner"]]
for line in lines:
    i = indices[line["id"]]
    a,b = max(0,starts[i]-2),min(loop_frame,ends[i+len(line["text"].split())-1]+3)
    strong = max(.001,float(np.percentile(energy[a:b],75)))
    for f in range(a,b,2):
        amount = energy[f:min(b,f+2)].mean()/strong
        mouth[f:min(b,f+2)] = 2 if amount>.63 else 1 if amount>.14 else 0
captions = [{"text":(" " if i else "")+w["text"],"startMs":round(w["start"]*1000),
             "endMs":round(w["end"]*1000),"timestampMs":round(w["start"]*1000),"confidence":None} for i,w in enumerate(words)]
save(ep/"captions.json",captions)
episode = {**opening,"premise":"Alex follows his missing classmates from an empty lecture hall to the future, then wins first place in a class of one.",
    "duration":frames/fps,"cast":["alex","opus","aunt"],"scenes":manifest_scenes,
    "audio":{**opening["audio"],**{k:f"episodes/{ep.name}/full/{v}.wav" for k,v in {"narration":"narration","effects":"effects","music":"silence"}.items()}},
    "lectureHall":{**first,"starts":starts,"ends":ends,"pages":pages,"mouth":mouth.tolist(),"portraits":portraits},
    "lectureFull":{"scenes":scenes,"labels":plan["labels"],"loopFrame":loop_frame}}
save(ep/"episode.json",episode)

# Foley cues use the same frame events as the picture. Set each against its speaker's active level.
sources = {name:read(full/"sfx"/(name+".wav")) for name in ["scratch","zip","slam","rush","blip"]}
cue_log = []
def cue(name,sample,fr,line,delta=-11,attack=.003,release=.023):
    part=taper(sample,attack,release)
    part*=10**((cuts[line]["activeDb"]+delta)/20)/max(rms(part),1e-6)
    a=round(fr*block)
    effects[a:a+len(part)]+=part
    cue_log.append({"cue":name,"frame":int(fr),"seconds":round(len(part)/sr,3),"relativeRmsDb":delta,"line":line})
def chip(sample,rate,eq):
    return audio_filter(sample,f"asetrate={round(sr*rate)},aresample=16000,{eq},aresample=48000")
scratch=chip(sources["scratch"],2.75,"highpass=f=420,lowpass=f=5400")
cue("record scratch",scratch,events["dinner"]["turn"]-2,"aunt",-11.5)
for i in range(3):
    cue(f"robot zip {i+1}",chip(sources["zip"],1.45+i*.22,"highpass=f=460,lowpass=f=5600"),events["board"][f"zip{i+1}"]-3,"robots",-11.5)
for i,line in enumerate(["left","nurse"]):
    cue(f"door slam {i+1}",chip(sources["slam"],1.12-i*.15,"highpass=f=90,lowpass=f=3900"),events["study"][f"slam{i+1}"]-2,line,-11)
for i,(event,off) in enumerate([("arrival1",0),("arrival1",10),("arrival2",0),("arrival2",9),("arrival3",1),("offer1",0)]):
    stomp=chip(sources["rush"],2.42+(i%3)*.33,"highpass=f=74,lowpass=f=1050")
    cue("recruiter stampede",stomp,events["portal"][event]+off,"graduates",-11.5)
# One short game reward sound. Three tiny square-wave pitches share the library pop's attack.
parts=[]
for i,hz in enumerate([523.25,659.25,1046.50]):
    duration = [.078,.081,.17][i]
    t = np.arange(round(sr*duration))/sr
    square = sum(np.sin(2*np.pi*hz*k*t)/k for k in (1,3,5))
    env = np.minimum(1,t/.004)*np.exp(-t/(duration*.47))
    parts.append(taper(square*env,.003,.014))
blip=np.concatenate(parts); blip[:min(len(blip),len(sources["blip"]))]+=.4*sources["blip"][:min(len(blip),len(sources["blip"]))]
cue("trophy fanfare blip",blip,events["payoff"]["land"],"trophy",-11)
# Rejoin the lamp at a zero crossing just before frame zero; its repeating relay stays in the opening.
tail = len(effects)-loop_frame*block
ambient = opening_fx[round(.8*sr):round(.8*sr)+tail].copy()
effects[-tail:] += taper(ambient,.012,.012)
wav(stems/"effects.wav",effects)
wav(stems/"silence.wav",np.zeros_like(voice))
mix = voice+effects
gain=-14-meter(mix)[0]
limit=.852
with tempfile.TemporaryDirectory() as tmp:
    aac=Path(tmp)/"master.m4a"
    for _ in range(8):
        master=audio_filter(mix,f"volume={gain:.6f}dB,aresample=192000,alimiter=limit={limit}:level=false:attack=4:release=62:latency=1,aresample=48000")[:len(mix)]
        wav(stems/"mix.wav",master)
        subprocess.run(["ffmpeg","-v","error","-y","-i",str(stems/"mix.wav"),"-c:a","aac","-b:a","256k","-ar","48000","-ac","1",str(aac)],check=True)
        integrated,peak=meter(read(aac))
        if abs(integrated+14)<.05 and peak<=-1: break
        gain+=-14-integrated
        if peak>-1: limit*=10**((-1.10-peak)/20)
assert abs(integrated+14)<=.1 and peak<=-1,(integrated,peak)
save(full/"sound.json",{"sampleRate":sr,"music":False,"masterLufs":integrated,"aacTruePeakDbtp":peak,
    "sourceOpening":"../opening/sound.json","sources":"sfx/sources.json","cues":cue_log,"globalBodyTempo":round(tempo,7),"takes":cuts,
    "timing":"Full conformed narration independently aligned to the words; the two processed reflections are in the opening stem."})
save(ep/"sound.json",{**json.loads((full/"sound.json").read_text()),"sourceOpening":"opening/sound.json","sources":"full/sfx/sources.json"})
print(f"{frames} frames, {len(words)} words, {len(scenes)} scenes, body tempo {tempo:.3f}, AAC {integrated:.1f} LUFS and {peak:.1f} dBTP.")
