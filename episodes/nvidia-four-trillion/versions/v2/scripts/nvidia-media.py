"""Build the exact-take Nvidia timeline and a local, unclipped audio master."""
from pathlib import Path
import hashlib
import json
import math
import re
import shutil
import subprocess
import numpy as np

ROOT = Path(__file__).resolve().parents[1]
SLUG = "nvidia-four-trillion"
B = ROOT / "episodes" / SLUG
P = ROOT / "public/episodes" / SLUG
RATE = 48000


def run(args):
    return subprocess.run([str(x) for x in args], check=True, capture_output=True)


def pcm(path):
    return np.frombuffer(run(["ffmpeg", "-v", "error", "-i", path, "-f", "f32le", "-ac", "1", "-ar", RATE, "-"]).stdout, dtype="<f4").astype(np.float64)


def save(path, audio):
    subprocess.run(["ffmpeg", "-y", "-v", "error", "-f", "f32le", "-ar", str(RATE), "-ac", "1", "-i", "-", "-c:a", "pcm_s24le", str(path)], input=audio.astype("<f4").tobytes(), check=True)


source = json.loads((B / "transcript-source.json").read_text())
words = source["words"]
voice = pcm(P / "source-take-1.mp3")
voice_duration = len(voice) / RATE
duration = math.ceil((max(voice_duration, words[-1]["end"]) + .72) * 30) / 30
assert 30 <= duration <= 60, duration
size = round(duration * RATE)


def plain(value):
    return re.sub(r"[^a-z0-9]", "", value.lower())


def anchor(phrase):
    tokens = [plain(x) for x in phrase.split()]
    starts = [i for i in range(len(words) - len(tokens) + 1) if [plain(w["text"]) for w in words[i:i+len(tokens)]] == tokens]
    if len(starts) != 1:
        raise ValueError(f"Expected one anchor for {phrase!r}: {starts}")
    return words[starts[0]]["start"]


specs = [
    ("hook", "Jensen Huang's", "workshop", "worried", "Nvidia's near-bankruptcy begins on a visibly failing chip and Jensen's reaction."),
    ("stakes", "before it", "workshop", "receive", "Move into the failed board and the nearly empty cash drawer."),
    ("diner", "In nineteen", "diner", "seated", "Three founders sit over coffee and a green-chip sketch in a warm diner."),
    ("coffee", "over diner", "diner", "seated", "Push toward the three coffee cups and Jensen's idea on the tabletop."),
    ("gaming", "They wanted", "workshop", "point", "A CRT displays an animated low-poly racing scene beside the graphics board."),
    ("failure", "But their early", "workshop", "worried", "The demonstration stalls and the early chip emits a small failure spark."),
    ("cash", "Cash was", "workshop", "worried", "The drawer opens fully, visibly empty, as the deadline becomes immediate."),
    ("sega", "Huang told", "workshop", "point", "Jensen reaches toward a desk phone with Sega on its contact display."),
    ("request", "then asked", "workshop", "receive", "A contract sheet slides toward the phone while Jensen waits with open hands."),
    ("agreement", "They agreed", "workshop", "relieved", "The phone changes to a green confirmation and Jensen settles from one relieved gesture."),
    ("redesign", "That bought", "workshop", "seated", "The failed board moves into the drawer and a fresh green board is assembled."),
    ("riva", "Their new", "workshop", "receive", "The new RIVA 128 board locks together with a visible successful screen response."),
    ("shipping", "took off", "workshop", "relieved", "Pull back to completed boards and shipping cartons with the successful product retained."),
    ("cuda", "Years later", "compute", "point", "Carry the same chip into a clean cutaway of its parallel processing cells."),
    ("parallel", "to other kinds", "compute", "point", "Separate the work into eight simultaneously moving calculation lanes."),
    ("learning", "That helped", "compute", "point", "The lanes feed a neural network that lights in connected layers."),
    ("ai", "When the AI", "servers", "receive", "Pull from one green board into a growing hall of GPUs."),
    ("platform", "already had", "servers", "relieved", "A ready CUDA terminal and lit server bays show hardware and software together."),
    ("milestone", "In July", "servers", "neutral", "A market display establishes July 2025 while the server hall remains visible."),
    ("value", "four trillion dollars in market", "servers", "relieved", "The historical market-value display resolves to $4 TRILLION and holds through the ending."),
]
shots = []
for index, (name, phrase, stage, pose, description) in enumerate(specs):
    start = anchor(phrase)
    end = anchor(specs[index+1][1]) if index+1 < len(specs) else duration
    shots.append({"id": name, "start": start, "duration": end-start, "set": "nvidia-" + stage, "stage": stage, "pose": pose, "action": "reveal", "anchor": phrase, "label": name, "description": description, "timeOfDay": "evening"})

events = {x["id"]: x["start"] for x in shots}
events.update(impact=.28, fail=anchor("dead end"), drawer=anchor("Cash was"), confirm=anchor("They agreed")+.14, boardLock=anchor("fresh design")+.1, rivaReveal=anchor("Riva"), laneStart=anchor("calculations"), networkStart=anchor("train artificial"), valueStart=anchor("four trillion dollars in market"), speechEnd=words[-1]["end"], end=duration)
edit = {"id": SLUG, "duration": duration, "fps": 60, "worldFps": 60, "worldFrames": round(duration*60), "width": 1080, "height": 1920, "worldWidth": 1080, "worldHeight": 1920, "shots": shots, "events": events, "worldModel": f"episodes/{SLUG}/nvidia-sets-v1.glb", "audioMaster": f"episodes/{SLUG}/mix.wav"}
(B / "edit.json").write_text(json.dumps(edit, indent=2) + "\n")
episode = json.loads((B / "episode.json").read_text())
episode.update(renderer="remotion", world="nvidia", fiction=False, fps=60, duration=duration, closingFade=False, cast=["miko"])
episode["audio"].update(narrationOffset=0, narrationTail=duration-voice_duration, narrationTrimStart=0, pauses=[])
episode["scenes"] = [{k:v for k,v in s.items() if k not in ("stage", "pose", "description")} for s in shots]
(B / "episode.json").write_text(json.dumps(episode, indent=2) + "\n")

captions, chunk = [], []
for i, word in enumerate(words):
    proposed = " ".join(w["text"] for w in chunk + [word])
    if chunk and (len(chunk) == 2 or len(proposed) > 21 or word["start"] - chunk[-1]["end"] > .26):
        captions.append(chunk)
        chunk = []
    chunk.append(word)
    if word["text"].endswith((".", "?", "!")) or i == len(words)-1:
        captions.append(chunk)
        chunk=[]
out=[]
for i, group in enumerate(captions):
    end=min(group[-1]["end"]+.1, captions[i+1][0]["start"] if i+1<len(captions) else duration)
    text=re.sub(r"\b(four|two)\b",lambda m:{"four":"4","two":"2"}[m[0].lower()]," ".join(w["text"] for w in group),flags=re.I)
    out.append({"text":text, "startMs":round(group[0]["start"]*1000), "endMs":round(end*1000), "timestampMs":round(group[0]["start"]*1000), "confidence":None})
(B / "captions.json").write_text(json.dumps(out, indent=2) + "\n")

narration = np.zeros(size)
# Uniform gain, with headroom before any mix. Do not clamp intermediate speech.
gain=min(.155 / max(float(np.sqrt(np.mean(voice**2))),1e-6), .72/max(float(np.abs(voice).max()),1e-6))
narration[:len(voice)]=voice*gain
save(P / "narration.wav", narration)

music_origin=ROOT / "public/episodes/brain-upload/source-music.mp3"
music_source=P / "source-music.mp3"
shutil.copy2(music_origin,music_source)
raw=pcm(music_source)
raw=raw[RATE:49*RATE]
raw/=max(float(np.sqrt(np.mean(raw**2))),1e-6)
overlap=RATE
music=np.zeros(size)
for start in range(0,size,len(raw)-overlap):
    count=min(len(raw),size-start)
    clip=raw[:count].copy()
    if start:
        blend=min(overlap,count)
        clip[:blend]*=np.linspace(0,1,blend)
        music[start:start+blend]*=np.linspace(1,0,blend)
    music[start:start+count]+=clip
music*=.018
for i in range(0,size,RATE//10):
    if i/RATE >= events["cash"] and i/RATE < events["sega"]:
        music[i:i+RATE//10]*=.42
music[:round(.16*RATE)]*=np.linspace(.3,1,round(.16*RATE))
fade=round(.6*RATE)
music[-fade:]*=np.linspace(1,0,fade)
save(P / "music.wav", music)

library=Path('/Users/robert/Downloads/1000+UR.FASTEDITOR SFX/1000+UR.FASTEDITOR SFX')
choices={"tap":"450 cinematic sound effects/Clicks/Click_02.wav", "swipe":"450 cinematic sound effects/mix/Fast whip.wav", "pop":"450 cinematic sound effects/mix/floraphonic-ui-pop-up-5-197889.mp3", "typing":"336 SFX/MIX/typing_keyboard.mp3", "cash":"450 cinematic sound effects/mix/dragon-studio-cash-register-kaching-376867.mp3", "success":"336 SFX/MIX/Apple Pay Success Sound Effect.mp3"}
bank={key:pcm(library/name) for key,name in choices.items()}
fx=np.zeros(size)
sound_events=[]


def sound(name, key, at, length=.25, peak=.055):
    begin=round(at*RATE)
    count=min(round(length*RATE),len(bank[key]),size-begin)
    if count<=0:return
    audio=bank[key][:count].copy()
    audio*=peak/max(float(np.abs(audio).max()),1e-6)
    ramp=min(round(.007*RATE),count//2)
    audio[:ramp]*=np.linspace(0,1,ramp)
    audio[-ramp:]*=np.linspace(1,0,ramp)
    fx[begin:begin+count]+=audio
    sound_events.append({"id":name,"source":key,"at":at,"duration":count/RATE,"peak":peak})


sound("opening-contact","tap",0,.15,.08)
sound("failed-chip-impact","pop",events["impact"],.24,.065)
for shot in shots:
    if shot["id"] in ("diner","gaming","redesign","cuda","ai","milestone"):
        sound(shot["id"]+"-handoff","swipe",shot["start"],.26,.035)
sound("empty-drawer","tap",events["drawer"]+.2,.2,.065)
sound("phone-contact","tap",events["sega"]+.25,.16,.055)
sound("receiver-return","tap",events["redesign"]+.3,.16,.04)
sound("contract-request","swipe",events["request"]+.2,.25,.03)
sound("sega-confirmation","success",events["confirm"],.55,.055)
sound("new-board-lock","tap",events["boardLock"],.15,.07)
sound("drawer-closes","tap",events["boardLock"]+.6,.15,.04)
for i in range(3):sound(f"assembly-contact-{i}","tap",events["redesign"]+.3+i*.44,.1,.024)
sound("working-demo","success",events["rivaReveal"]+.2,.5,.05)
sound("redesign-keyboard","typing",events["redesign"]+.3,1.5,.022)
for i in range(8):sound(f"lane-{i}","tap",events["parallel"]+.2+i*.075,.11,.018)
sound("network-contact","pop",events["networkStart"],.2,.04)
sound("value-resolves","cash",events["valueStart"]+.18,.65,.055)
save(P / "effects.wav", fx)
mix=narration+music+fx
if float(np.abs(mix).max())>.94:mix*=.94/float(np.abs(mix).max())
save(P / "mix-pre-master.wav",mix)
run(["ffmpeg","-y","-v","error","-i",P/"mix-pre-master.wav","-af","loudnorm=I=-16:TP=-1.5:LRA=8","-ar",RATE,"-c:a","pcm_s24le",P/"mix.wav"])
# Remotion duplicates mono into left and right channels. Measure that actual
# layout, then save a stereo master so the editor and encoded delivery agree.
measurement=run(["ffmpeg","-hide_banner","-i",P/"mix.wav","-af","pan=stereo|c0=c0|c1=c0,loudnorm=I=-16:TP=-1.5:LRA=8:print_format=json","-f","null","-"])
loudness=json.loads(re.findall(r'\{\s*"input_i"[\s\S]*?\}',measurement.stderr.decode())[-1])
delivery_gain=-16-float(loudness["input_i"])
run(["ffmpeg","-y","-v","error","-i",P/"mix.wav","-af",f"pan=stereo|c0=c0|c1=c0,volume={delivery_gain}dB","-ar",RATE,"-c:a","pcm_s24le",P/"mix-stereo.wav"])
(P/"mix-stereo.wav").replace(P/"mix.wav")
(B / "audio-events.json").write_text(json.dumps({"events":sound_events,"voiceUniformGain":gain,"musicSource":str(music_source.relative_to(ROOT)),"musicReuse":{"origin":str(music_origin.relative_to(ROOT)),"provenance":"episodes/brain-upload/music-source.json","sha256":hashlib.sha256(music_source.read_bytes()).hexdigest(),"sourceIntervalSeconds":[1,49],"loopCrossfadeSeconds":1},"deliveryMaster":{"channels":2,"targetIntegratedLUFS":-16,"uniformGainAfterStereoMeasurementDb":delivery_gain},"sourceDuration":voice_duration,"mixPeakBeforeMaster":float(np.abs(mix).max()),"sources":{key:{"path":str(library/name),"sha256":hashlib.sha256((library/name).read_bytes()).hexdigest()} for key,name in choices.items()}},indent=2)+"\n")
production=json.loads((B/"production.json").read_text())
production.update(mediaPrepared={"durationSeconds":duration,"sourceTake":1,"narrationRetimed":False,"exactTakeWords":len(words),"captionChunks":len(out),"scenes":len(shots)},approval={"userApproved":False})
(B/"production.json").write_text(json.dumps(production,indent=2)+"\n")
print(json.dumps({"duration":duration,"shots":len(shots),"words":len(words),"sourceDuration":voice_duration,"worldFrames":edit["worldFrames"]}))
