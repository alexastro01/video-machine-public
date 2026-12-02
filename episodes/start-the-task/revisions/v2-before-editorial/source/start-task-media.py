"""Exact-take preparation. No generation runs during media preparation or rendering."""
from pathlib import Path
import json,math,re,hashlib,shutil,wave
import numpy as np
from dialogue_media import ROOT,R,pcm,wav,run
B=ROOT/'episodes/start-the-task';P=ROOT/'public/episodes/start-the-task'
plan=json.loads((B/'plan.json').read_text());FPS=plan['fps'];TRIM=.04
def save(name,value):
    f=B/name;f.parent.mkdir(parents=True,exist_ok=True);f.write_text(json.dumps(value,indent=2)+'\n')
def norm(s):return re.sub('[^a-z0-9]','',s.lower())
source=P/'source-narrator-take-1.mp3';audio=pcm(source)[round(TRIM*R):]
scribe=json.loads((B/'transcript-scribe-take-1.json').read_text())['words']
independent=json.loads((B/'transcript-independent-take-1.json').read_text())['words']
expected=[s for l in plan['lines'] for s in l['text'].split()]
assert [norm(w['text']) for w in scribe]==[norm(w) for w in expected]
assert [norm(w['word']) for w in independent]==[norm(w) for w in expected]
words=[];lines={};cursor=0
for l in plan['lines']:
    ws=[]
    for text,w in zip(l['text'].split(),scribe[cursor:cursor+len(l['text'].split())]):
        a=max(0,w['start']-TRIM);z=w['end']-TRIM;assert z>a
        ws.append(dict(text=text.strip("'"),spokenText=text,start=a,end=z,line=l['id']))
    cursor+=len(ws);words.extend(ws);lines[l['id']]={**l,'start':ws[0]['start'],'end':ws[-1]['end'],'words':ws}
D=math.ceil((len(audio)/R+plan['endingHold'])*FPS)/FPS;N=round(D*R)
voice=np.zeros(N);voice[:len(audio)]=audio;wav(P/'narration-raw.wav',voice)
run(['ffmpeg','-v','error','-y','-i',str(P/'narration-raw.wav'),'-af','loudnorm=I=-16:TP=-3:LRA=8,aresample=48000','-ac','2',str(P/'narration.wav')])
def cue(line,word):return next(w['start'] for w in lines[line]['words'] if norm(w['text'])==norm(word))
events={k:v['start'] for k,v in lines.items()}
events.update(wipe=0,clean=cue('hook','desk'),coffeeIn=cue('hook','Made'),still=cue('hook','Still'),
 finish=cue('goal','Finish'),starter=cue('goal','Give'),graphics=lines['research']['start']-.28,
 locate=cue('research','people'),focus=cue('research','less'),concrete=cue('research','concretely'),
 file=cue('open','file'),rough=cue('write','rough'),sentence=cue('write','sentence'),
 action=cue('next','action'),take=cue('next','take'),returnDesk=lines['mine']['start']-.18,
 typing=cue('mine','writing'),one=cue('done','one'),coffeeEnd=lines['coffee']['start'],end=D)
captions=[]
for l in lines.values():
    for i in range(0,len(l['words']),2):
        ws=l['words'][i:i+2];captions.append(dict(text=' '.join(w['text'] for w in ws),startMs=round(ws[0]['start']*1000),endMs=round(ws[-1]['end']*1000),timestampMs=round(ws[0]['start']*1000),confidence=None))
shots=[dict(id=l['id'],start=0 if i==0 else l['start'],duration=(list(lines.values())[i+1]['start'] if i+1<len(lines) else D)-(0 if i==0 else l['start'])) for i,l in enumerate(lines.values())]
save('edit.json',dict(fps=FPS,duration=D,events=events,lines=lines,shots=shots))
save('captions.json',captions);save('transcript-source.json',dict(sourceTake=1,sourceSha256=hashlib.sha256(source.read_bytes()).hexdigest(),alignment='Same-take Scribe word boundaries. Independent Whisper confirms all 71 spoken words. Only 40ms of measured leading silence removed; no speed change or internal cuts.',words=words))
save('audio-edits.json',[dict(source=str(source.relative_to(ROOT)),sourceStart=TRIM,sourceEnd=TRIM+len(audio)/R,outputStart=0,outputEnd=len(audio)/R,speed=1,cutBasis='Initial silence ends at 51ms; preserve 11ms before the first audible speech. Complete source tail retained.')])

library=Path('/Users/robert/Downloads/1000+UR.FASTEDITOR SFX/1000+UR.FASTEDITOR SFX')
old=json.loads((ROOT/'episodes/ok-message-motion/assets/sfx-ledger.json').read_text());dest=P/'sfx';dest.mkdir(exist_ok=True)
sounds={};ledger=[];fx=np.zeros(N);motion=[]
for key in ['pop','swipe','tap','typing']:
    row=next(r for r in old if r['id']==key);src=ROOT/row['file'];dst=dest/src.name;shutil.copy2(src,dst)
    sounds[key]=pcm(dst);ledger.append({**row,'file':str(dst.relative_to(ROOT)),'copiedFrom':row['file']})
for key,relative in [('scrape','450 cinematic sound effects/mix/giridharani-knife-drag-on-wood-soft-scrape-asmr-428875.mp3'),('done','336 SFX/memes/Done Bell.mp3')]:
    src=library/relative;dst=dest/(key+src.suffix);shutil.copy2(src,dst);sounds[key]=pcm(dst)
    ledger.append(dict(id=key,file=str(dst.relative_to(ROOT)),source=str(src),sha256=hashlib.sha256(dst.read_bytes()).hexdigest(),provider='Robert local SFX library',licenseDocument=None))
def action(name,t,d,key,gain):
    t=max(0,t);s=round(t*R);n=min(round(d*R),len(sounds[key]),N-s)
    assert n>0
    a=sounds[key][:n].copy();a*=gain/max(.001,float(np.max(np.abs(a))))
    edge=min(round(.008*R),n//2);a[:edge]*=np.linspace(0,1,edge);a[-edge:]*=np.linspace(1,0,edge)
    fx[s:s+n]+=a;motion.append(dict(id=name,start=t,duration=d,sound=key,peakGain=gain))
action('cloth-across-desk',0,.75,'scrape',.055)
for i in range(3):action('paper-stack-'+str(i),i*.18,.40,'swipe',.035)
action('clean-edge-sweep',events['clean'],.38,'swipe',.04)
action('coffee-landing',events['coffeeIn'],.20,'tap',.08)
action('blank-page-reveal',events['still'],.40,'swipe',.07)
action('miko-facepalm-contact',events['still']+.8,.14,'tap',.035)
action('task-gets-heavy',events['goal'],.46,'swipe',.075)
action('task-weight-contact',events['finish'],.18,'pop',.11)
action('starting-point-appears',events['starter'],.40,'pop',.07)
action('first-file-pin',events['starter']+.18,.3,'swipe',.045)
action('world-becomes-canvas',events['graphics'],.6,'swipe',.06)
action('focus-brackets',events['locate'],.45,'swipe',.035)
action('task-focus-contracts',events['focus'],.45,'swipe',.045)
action('path-to-next-action',events['concrete'],.55,'swipe',.045)
action('instruction-edits',events['change'],.40,'typing',.045)
action('pointer-approaches-folder',events['open']-.28,.28,'swipe',.035)
action('pointer-contacts-folder',events['open'],.12,'tap',.10)
action('folder-opens',events['file'],.45,'swipe',.055)
action('document-unfolds',events['write'],.5,'swipe',.045)
for i in range(9):action('rough-sentence-key-'+str(i),events['rough']+i*.085,.07,'typing',.028)
action('page-becomes-first-action',events['try'],.45,'swipe',.05)
action('first-action-field-focus',events['next'],.24,'tap',.065)
action('next-action-highlight',events['action'],.45,'swipe',.04)
action('first-action-confirmed',events['take'],.2,'pop',.055)
action('return-to-desk',events['returnDesk'],.6,'swipe',.055)
action('miko-types-one-sentence',events['typing'],1.2,'typing',.035)
action('one-sentence-complete',events['one'],.5,'done',.055)
for i in range(3):action('coffee-callback-'+str(i),events['coffeeEnd']+i*.13,.12,'tap',.06)
# Two passing task lines have quiet typing feedback while the next step is found.
for i in range(4):action('task-detail-'+str(i),events['research']+.3+i*.78,.08,'tap',.022)
wav(P/'effects-mono.wav',fx)
run(['ffmpeg','-v','error','-y','-i',str(P/'effects-mono.wav'),'-af','pan=stereo|c0=c0|c1=c0',str(P/'effects.wav')])
save('motion-audio-cues.json',motion);save('assets/sfx-ledger.json',ledger)

music_source=ROOT/plan['musicSelection']['sourceFile']
music=np.frombuffer(run(['ffmpeg','-v','error','-i',str(music_source),'-f','f32le','-ar',str(R),'-ac','2','-']),'<f4').copy().reshape(-1,2)[:N]
assert len(music)==N
gain=.024/max(.001,float(np.sqrt(np.mean(music*music))));music*=gain
# A 240ms edge on the final held picture avoids an abrupt music cutoff.
edge=round(.004*R);music[:edge]*=np.linspace(0,1,edge)[:,None]
edge=round(.24*R);music[-edge:]*=np.linspace(1,0,edge)[:,None]
with wave.open(str(P/'music.wav'),'wb') as f:
    f.setnchannels(2);f.setsampwidth(2);f.setframerate(R);f.writeframes((np.clip(music,-.98,.98)*32767).astype('<i2').tobytes())
save('music-review.json',dict(source=str(music_source.relative_to(ROOT)),continuous=True,channels=2,targetRms=.024,fixedGainDb=20*math.log10(gain),gainAutomation='Fixed gain, 4ms leading declick and 240ms final tail only',minimumHalfSecondRms=min(float(np.sqrt(np.mean(music[i:i+R//2]**2))) for i in range(0,N-R//2,R//4))))
episode=json.loads((B/'episode.json').read_text())
episode.update(renderer='remotion',world='start-task',hook='none',closingFade=False,fiction=False,fps=FPS,duration=D,aspectRatio='9:16',cast=['miko'],audio=dict(narration='episodes/start-the-task/narration.wav',music='episodes/start-the-task/music.wav',effects='episodes/start-the-task/effects.wav',narrationOffset=0,narrationTrimStart=0,narrationTail=D-lines['coffee']['end'],pauses=[]),scenes=[{**s,'set':'study-graphics' if s['id'] in ['research','change','open','write','try','next'] else 'study-desk','action':'reveal','anchor':lines[s['id']]['text'],'label':s['id'],'timeOfDay':'evening'} for s in shots])
save('episode.json',episode)
print(json.dumps(dict(duration=D,frames=round(D*FPS),words=len(words),events=events),indent=2))
