"""Prepare one exact Kai take, finite action cues and portable local media."""
from pathlib import Path
import hashlib,json,math,re,shutil,subprocess,wave
import numpy as np
from dialogue_media import ROOT,R,pcm,wav,run

B=ROOT/'episodes/profile-checks'
P=ROOT/'public/episodes/profile-checks'
plan=json.loads((B/'plan.json').read_text())
FPS=plan['fps']
def save(name,value):
    p=B/name;p.parent.mkdir(parents=True,exist_ok=True)
    p.write_text(json.dumps(value,indent=2)+'\n')
def norm(s):
    s=re.sub('[^a-z0-9]','',s.lower())
    return {'eightyeight':'88','ninetythree':'93','okay':'ok'}.get(s,s)

source=P/'source-narrator-take-4.mp3'
audio=pcm(source)
detected=subprocess.run(['ffmpeg','-hide_banner','-nostats','-i',str(source),'-af','silencedetect=noise=-40dB:d=0.04','-f','null','-'],capture_output=True,check=True).stderr.decode()
silences=[];quiet_start=None
for line in detected.splitlines():
    start=re.search(r'silence_start: ([\d.]+)',line);end=re.search(r'silence_end: ([\d.]+)',line)
    if start:quiet_start=float(start[1])
    if end and quiet_start is not None:
        silences.append({'start':quiet_start,'end':float(end[1])});quiet_start=None
independent=json.loads((B/'transcript-independent-take-4.json').read_text())
scribewords=[w for w in json.loads((B/'transcript-scribe-take-4.json').read_text())['words'] if not w['text'].startswith('[')]
ws=[dict(text=w['word'],start=w['start'],end=w['end']) for w in independent['words']]
# Whisper omitted the repeated second Delete. A separate, unprompted crop heard it.
crop=json.loads((B/'transcript-delete2-check.json').read_text())['words']
assert [norm(w['word']) for w in crop]==['delete']
insert=next(i for i,w in enumerate(ws) if norm(w['text'])=='now')
ws[insert:insert]=[dict(text=w['word'],start=w['start']+12.5,end=w['end']+12.5) for w in crop]
expected=[t for line in plan['lines'] for t in line['text'].split()]
assert [norm(w['text']) for w in ws]==[norm(t) for t in expected], 'Independent speech differs from the script'
assert [norm(w['text']) for w in scribewords]==[norm(t) for t in expected]
for i,(w,s,text) in enumerate(zip(ws,scribewords,expected)):
    if w['end']<=w['start']:
        w['start'],w['end']=s['start'],s['end']
    w['spokenText']=text
    w['text']=text.replace('eighty-eight','88').replace('ninety-three','93').replace('"','')
for i,w in enumerate(ws[:-1]):
    w['end']=min(w['end'],ws[i+1]['start'])
    assert w['end']>w['start'],w

# All cuts sit in measured recorded pauses with quiet handles around complete words.
windows=[(0.06,2.94),(3.23,4.65),(4.90,6.36),(6.56,8.82),(9.04,10.89),
         (10.97,11.61),(11.74,12.64),(12.66,13.32),(13.49,14.88),
         (15.05,16.94),(17.00,18.86),(19.02,21.54),(21.63,len(audio)/R)]
lines={};segments=[];allwords=[];captions=[];edits=[];cursor=0;at=0
for row,(lo,hi) in zip(plan['lines'],windows):
    at=round(at*FPS)/FPS
    count=len(row['text'].split());words=ws[cursor:cursor+count];cursor+=count
    clip=audio[round(lo*R):round(hi*R)].copy()
    edge=round(.004*R);clip[:edge]*=np.linspace(0,1,edge);clip[-edge:]*=np.linspace(1,0,edge)
    # Keep natural delivery. No atempo processing at unity.
    line={**row,'start':at,'end':at+len(clip)/R,'words':[]}
    for w in words:
        start=at+max(0,w['start']-lo)
        end=at+min(hi-lo,w['end']-lo)
        assert end>start,(row['id'],w)
        word={**w,'start':start,'end':end,'line':row['id']}
        line['words'].append(word);allwords.append(word)
    lines[row['id']]=line;segments.append((at,clip))
    edits.append({'line':row['id'],'source':str(source.relative_to(ROOT)),
                  'sourceStart':lo,'sourceEnd':hi,'outputStart':at,'outputEnd':line['end'],
                  'speed':1,'cutBasis':'Recorded pause, complete speech and quiet handles'})
    for i in range(0,len(words),2):
        group=line['words'][i:i+2]
        captions.append({'text':' '.join(w['text'] for w in group),'startMs':round(group[0]['start']*1000),
                         'endMs':round(group[-1]['end']*1000),'timestampMs':round(group[0]['start']*1000),'confidence':None})
    at=line['end']+(.12 if row['id'] in ['delete1','delete2','typing'] else .05)

D=math.ceil((at+1.15)*FPS)/FPS
N=round(D*R)
voice=np.zeros(N)
for start,clip in segments:
    s=round(start*R);voice[s:s+len(clip)]+=clip
wav(P/'narration-raw.wav',voice)
run(['ffmpeg','-v','error','-y','-i',str(P/'narration-raw.wav'),'-af','loudnorm=I=-16:TP=-2.5:LRA=8,aresample=48000','-ac','2',str(P/'narration.wav')])
def cue(line,word):return next(w['start'] for w in lines[line]['words'] if norm(w['text'])==norm(word))
events={k:v['start'] for k,v in lines.items()}
events.update(counterTap=.78,disclose=cue('hook','see'),closePress=cue('close','close'),
              notice=lines['close']['end']+.08,chat=lines['glitch']['start']-.12,
              draft1=cue('glitch','My'),draft2=lines['research']['words'][0]['start'],
              plane=cue('escape','moving'),incoming=cue('screenshot','sends'),
              number=cue('reveal','93'),mutual=lines['payoff']['start']+.24,
              loop=plan.get('ending',{}).get('returnStart',D-.64),end=D)
shots=[{'id':line['id'],'start':line['start'],
        'duration':(list(lines.values())[i+1]['start'] if i+1<len(lines) else D)-line['start']}
       for i,line in enumerate(lines.values())]
save('edit.json',{'fps':FPS,'duration':D,'events':events,'lines':lines,'shots':shots})
save('captions.json',captions)
save('transcript-source.json',{'sourceTake':4,'alignment':'Independent Whisper words, repeated Delete verified with its local crop; zero-duration tokens use same-take Scribe boundaries.','words':allwords})
save('audio-edits.json',edits)
save('alignment.json',{'source':str(source.relative_to(ROOT)),'silences':silences,
                       'lexicalCheck':'Independent whole-take transcription plus the repeated Delete crop.',
                       'boundaryCheck':'Each edit boundary is inside a recorded pause; complete quiet word tails retained.'})

library=Path('/Users/robert/Downloads/1000+UR.FASTEDITOR SFX/1000+UR.FASTEDITOR SFX')
dest=P/'sfx';dest.mkdir(exist_ok=True)
old=json.loads((ROOT/'episodes/ok-message-motion/assets/sfx-ledger.json').read_text())
sounds={};ledger=[];fx=np.zeros(N);motion=[];audioevents=[]
for key in ['receive','pop','swipe','tap','typing']:
    row=next(x for x in old if x['id']==key);src=ROOT/row['file'];dst=dest/src.name;shutil.copy2(src,dst)
    sounds[key]=pcm(dst);ledger.append({**row,'file':str(dst.relative_to(ROOT)),'copiedFrom':row['file']})
src=library/'230 mixed sound effcts/Camera Shutter.mp3';dst=dest/'shutter.mp3';shutil.copy2(src,dst)
sounds['shutter']=pcm(dst);ledger.append({'id':'shutter','file':str(dst.relative_to(ROOT)),'source':str(src),'sha256':hashlib.sha256(dst.read_bytes()).hexdigest(),'provider':'Robert local SFX library','licenseDocument':None})
def action(name,start,duration,key,gain):
    start=max(0,start);size=min(round(duration*R),len(sounds[key]),N-round(start*R))
    assert size>0
    clip=sounds[key][:size].copy();clip*=gain/max(.001,float(np.max(np.abs(clip))))
    edge=min(round(.007*R),size//2);clip[:edge]*=np.linspace(0,1,edge);clip[-edge:]*=np.linspace(1,0,edge)
    s=round(start*R);fx[s:s+size]+=clip
    motion.append({'id':name,'start':start,'duration':duration,'sound':key})
    audioevents.append({'movement':name,'start':start,'duration':size/R,'sound':key,'peakGain':gain})
action('opening-card-settle',0,.4,'swipe',.075)
action('counter-pointer-approach',events['counterTap']-.25,.25,'swipe',.025)
action('counter-contact',events['counterTap'],.12,'tap',.10)
action('counter-roll',events['counterTap']+.035,.22,'pop',.065)
action('eye-becomes-notification',events['disclose'],.42,'swipe',.04)
action('close-pointer-approach',events['closePress']-.25,.25,'swipe',.035)
action('close-contact',events['closePress'],.12,'tap',.075)
action('profile-compresses',events['closePress']+.06,.42,'swipe',.06)
action('notification-received',events['notice'],.42,'receive',.095)
action('miko-panic',events['notice']+.02,.28,'pop',.035)
action('receipt-to-chat',events['chat'],.48,'swipe',.055)
for line,first in [('glitch',2),('research',0)]:
    for i,w in enumerate(lines[line]['words'][first:]):
        action('draft-'+line+'-'+str(i),w['start'],.11,'typing',.03)
for name in ['delete1','delete2']:
    action(name,events[name],.2,'swipe',.05)
    for i in range(3):action(name+'-key-'+str(i),events[name]+i*.065,.06,'tap',.028)
action('typing-bubble-enters',events['typing'],.28,'receive',.065)
for i in range(6):action('typing-dot-'+str(i),events['typing']+.3+i*.18,.13,'pop',.018)
action('reply-becomes-ticket',events['escape'],.45,'swipe',.06)
action('plane-follows-route',events['plane'],.58,'swipe',.045)
action('incoming-screenshot',events['incoming'],.40,'receive',.09)
action('screenshot-capture',events['incoming']+.20,.23,'shutter',.035)
action('screenshot-expands',events['reveal']-.14,.52,'swipe',.05)
action('93-reveal',events['number'],.28,'pop',.075)
action('paired-counters',events['mutual'],.48,'swipe',.045)
action('mutual-recognition',events['mutual']+.26,.3,'receive',.035)
action('return-to-profile',events['loop'],plan.get('ending',{}).get('returnDuration',.6),'swipe',.035)
wav(P/'effects.wav',fx)
save('motion-audio-cues.json',motion);save('audio-events.json',audioevents);save('assets/sfx-ledger.json',ledger)

selection=plan.get('musicSelection')
music_source=ROOT/selection['sourceFile'] if selection else ROOT/'public/episodes/time-speeds-up/music-takes/take-2.mp3'
music_offset=selection.get('sourceOffset',0) if selection else 8
music_target=selection.get('targetRms',.019) if selection else .019
stereo=bool(selection and selection.get('preserveStereo'))
shutil.copy2(music_source,P/('source-music'+music_source.suffix))
music=np.frombuffer(run(['ffmpeg','-v','error','-i',str(music_source),'-f','f32le','-ar',str(R),'-ac','2','-']),'<f4').copy().reshape(-1,2) if stereo else pcm(music_source)
music=music[round(music_offset*R):]
if len(music)<N:music=np.tile(music,(math.ceil(N/len(music)),1) if stereo else math.ceil(N/len(music)))
music=music[:N];music_gain=music_target/max(.001,float(np.sqrt(np.mean(music*music))));music*=music_gain
if stereo:
    edge=round(.004*R);music[:edge]*=np.linspace(0,1,edge)[:,None];music[-edge:]*=np.linspace(1,0,edge)[:,None]
    with wave.open(str(P/'music.wav'),'wb') as f:
        f.setnchannels(2);f.setsampwidth(2);f.setframerate(R)
        f.writeframes((np.clip(music,-.98,.98)*32767).astype('<i2').tobytes())
else:wav(P/'music.wav',music)
save('music-review.json',{'source':str(music_source.relative_to(ROOT)),
     'sourceProvenance':selection.get('provenance','episodes/profile-checks/assets/music-mylovin.json') if selection else 'episodes/time-speeds-up/music-provenance.json',
     'sourceOffset':music_offset,'selection':selection,'channels':2 if stereo else 1,
     'continuous':True,'duration':D,'targetRms':music_target,'fixedGainDb':20*math.log10(music_gain),
     'gainAutomation':'none','edgeDeclickMilliseconds':4 if stereo else 0,
     'minimumHalfSecondRms':min(float(np.sqrt(np.mean(music[i:i+R//2]**2))) for i in range(0,N-R//2,R//4))})

episode=json.loads((B/'episode.json').read_text())
episode.update(duration=D,fps=FPS,aspectRatio='9:16',renderer='remotion',world='profile-motion',
    audio={'narration':'episodes/profile-checks/narration.wav','music':'episodes/profile-checks/music.wav',
           'effects':'episodes/profile-checks/effects.wav','narrationOffset':0,
           'narrationTrimStart':0,'narrationTail':D-lines['payoff']['end'],'pauses':[]},
    scenes=[{**s,'set':'profile-room','action':'reveal','anchor':lines[s['id']]['text'],
             'label':s['id'],'timeOfDay':'evening'} for s in shots])
save('episode.json',episode)
print(json.dumps({'duration':D,'frames':round(D*FPS),'words':len(allwords),'events':events},indent=2))
