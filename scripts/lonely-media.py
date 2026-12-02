"""Build the exact-take dialogue, captions, Foley and scene clock."""
from pathlib import Path
import json,math,re,shutil,subprocess,hashlib
import numpy as np
from dialogue_media import ROOT,R,pcm,wav,run
B=ROOT/'episodes/lonely-around-people';P=ROOT/'public/episodes/lonely-around-people'
plan=json.loads((B/'plan.json').read_text());FPS=plan['fps']
def save(name,value):
    p=B/name;p.parent.mkdir(parents=True,exist_ok=True);p.write_text(json.dumps(value,indent=2)+'\n')
def norm(s):return re.sub('[^a-z]','',s.lower())
def quiet(file):
    result=subprocess.run(['ffmpeg','-hide_banner','-nostats','-i',str(file),'-af','silencedetect=noise=-40dB:d=0.06','-f','null','-'],capture_output=True,check=True).stderr.decode()
    out=[];start=None
    for line in result.splitlines():
        a=re.search(r'silence_start: ([\d.]+)',line);z=re.search(r'silence_end: ([\d.]+)',line)
        if a:start=float(a[1])
        if z and start is not None:out.append({'start':start,'end':float(z[1])});start=None
    return out
source=P/'source-narrator-take-1.mp3';raw=pcm(source)
timing_file=B/'transcript-narrator-scribe.json'
if not timing_file.exists():timing_file=B/'transcript-narrator.json'
words=json.loads(timing_file.read_text())['words']
words=[w for w in words if not re.fullmatch(r'\[.*\]',w['word'])]
alignment_crop=B/'transcript-more-crop.json'
if alignment_crop.exists():
    crop=json.loads(alignment_crop.read_text())['words']
    replacement=[{**w,'start':w['start']+13.75,'end':w['end']+13.75} for w in crop]
    first=next(i for i,w in enumerate(words) if norm(w['word'])=='more')
    assert [norm(w['word']) for w in replacement]==[norm(w['word']) for w in words[first:first+7]]
    if timing_file.name=='transcript-narrator.json':words[first:first+7]=replacement
    else:words[first+6]=replacement[6]
narrator=[x for x in plan.get('sourceLines',plan['lines']) if x['speaker']=='miko']
assert [norm(w['word']) for w in words]==[norm(w) for row in narrator for w in row['text'].split()], 'Narrator does not match script'
pauses=quiet(source);bounds=[];cursor=0
for i,row in enumerate(narrator):
    if i:
        prior,first=words[cursor-1],words[cursor];mid=(prior['end']+first['start'])/2
        options=[q for q in pauses if q['end']-q['start']>=.15 and q['start']>=prior['start'] and q['end']<=first['end']+.2 and abs((q['start']+q['end'])/2-mid)<.85]
        if not options:raise RuntimeError('No recorded pause before '+row['id'])
        q=min(options,key=lambda q:abs((q['start']+q['end'])/2-mid));bounds.append(q)
        first['start']=q['end'];first['end']=max(first['end'],first['start']+.025)
    cursor+=len(row['text'].split())
clips={};cursor=0
for i,row in enumerate(narrator):
    count=len(row['text'].split());ws=words[cursor:cursor+count]
    start=0 if i==0 else bounds[i-1]['end']-.09
    end=len(raw)/R if i==len(narrator)-1 else bounds[i]['start']+.10
    clips[row['id']]={'pcm':raw[round(start*R):round(end*R)].copy(),'start':start,'end':end,'words':ws,'source':str(source.relative_to(ROOT))};cursor+=count
friend=P/'source-friend-take-1.mp3';fw=json.loads((B/'transcript-friend.json').read_text())['words'];ft=next(x['text'] for x in plan['lines'] if x['speaker']=='mia')
assert [norm(w['word']) for w in fw]==[norm(w) for w in ft.split()], 'Friend does not match script'
clips['snacks']={'pcm':pcm(friend),'start':0,'end':len(pcm(friend))/R,'words':fw,'source':str(friend.relative_to(ROOT))}
hook=P/'source-hook-v3-take-1.mp3';hw=json.loads((B/'transcript-hook-v3.json').read_text())['words']
assert [norm(w['word']) for w in hw]==['why','do','you','feel','alone']
ha=pcm(hook);clips['hook']={'pcm':ha,'start':0,'end':len(ha)/R,'words':hw,'source':str(hook.relative_to(ROOT))}
lines={};segments=[];edits=[];allwords=[];caps=[];at=0
for row in plan['lines']:
    clip=clips[row['id']];a=clip['pcm'];a*=min(3,.12/max(.001,float(np.sqrt(np.mean(a*a)))))
    edge=round(.004*R);a[:edge]*=np.linspace(0,1,edge);a[-edge:]*=np.linspace(1,0,edge)
    at=round(at*FPS)/FPS;out={**row,'start':at,'end':at+len(a)/R,'words':[]}
    for text,w in zip(row['text'].split(),clip['words']):
        onset=at+max(0,w['start']-clip['start'])
        offset=max(onset+.025,min(out['end']-.01,at+w['end']-clip['start']))
        out['words'].append({'text':text,'start':onset,'end':offset,'line':row['id']})
    lines[row['id']]=out;allwords+=out['words'];segments.append((at,a));edits.append({'line':row['id'],'source':clip['source'],'sourceStart':clip['start'],'sourceEnd':clip['end'],'outputStart':at,'outputEnd':out['end']})
    chunk=1 if row['id']=='hook' else 2
    for i in range(0,len(out['words']),chunk):
        ws=out['words'][i:i+chunk];caps.append({'text':' '.join(w['text'] for w in ws),'startMs':round(ws[0]['start']*1000),'endMs':round(ws[-1]['end']*1000),'timestampMs':round(ws[0]['start']*1000),'confidence':None})
    at=out['end']+(.28 if row['id']=='hook' else .60 if row['id']=='honest' else .18 if row['id']=='snacks' else .10)
D=math.ceil((at+.8)*FPS)/FPS;N=round(D*R);voice=np.zeros(N)
for at,a in segments:s=round(at*R);voice[s:s+len(a)]+=a
wav(P/'narration-raw.wav',voice);run(['ffmpeg','-v','error','-y','-i',str(P/'narration-raw.wav'),'-af','loudnorm=I=-16:TP=-2.5:LRA=8,aresample=48000','-ar',str(R),'-ac','2',str(P/'narration.wav')])
def cue(line,word):return next(w['start'] for w in lines[line]['words'] if norm(w['text'])==norm(word))
events={k:v['start'] for k,v in lines.items()};events.update(alone=cue('hook','alone'),gapWord=cue('gap','gap'),fineWord=cue('fine','fine'),invisibleWord=cue('fine','invisible'),trustContact=cue('trust','trust'),send=lines['honest']['words'][-1]['end']+.09,bite=lines['snacks']['words'][-1]['end']+.18,end=D)
events['sent']=events['send']+.42
events['feelConnection']=lines['gap']['words'][-3]['start']
events['feelConnectionEnd']=lines['gap']['words'][-1]['end']
shots=[{'id':r['id'],'start':r['start'],'duration':(list(lines.values())[i+1]['start'] if i+1<len(lines) else D)-r['start']} for i,r in enumerate(lines.values())]
save('edit.json',{'fps':FPS,'duration':D,'events':events,'lines':lines,'shots':shots});save('captions.json',caps);save('audio-edits.json',edits);save('transcript-source.json',{'sourceTake':1,'words':allwords});save('alignment.json',{'silences':pauses,'boundaries':bounds})
existing=ROOT/'public/episodes/ok-message-motion/sfx';dest=P/'sfx';dest.mkdir(exist_ok=True);fx=np.zeros(N);sounds={};ledger=[];fxevents=[]
for key in ['pop','swipe','tap','receive','typing','bite']:
    src=next(existing.glob(key+'.*'));dst=dest/src.name;shutil.copy2(src,dst);sounds[key]=pcm(dst);ledger.append({'id':key,'file':str(dst.relative_to(ROOT)),'copiedFrom':str(src.relative_to(ROOT)),'originalLibrary':'/Users/robert/Downloads/1000+UR.FASTEDITOR SFX/1000+UR.FASTEDITOR SFX','sourceLedger':'episodes/ok-message-motion/assets/sfx-ledger.json'})
sparkle_source=Path('/Users/robert/Downloads/1000+UR.FASTEDITOR SFX/1000+UR.FASTEDITOR SFX/450 cinematic sound effects/mix/liecio-magic-sparkle-190030.mp3');sparkle_file=dest/'sparkle.mp3';shutil.copy2(sparkle_source,sparkle_file);sounds['sparkle']=pcm(sparkle_file);ledger.append({'id':'sparkle','file':str(sparkle_file.relative_to(ROOT)),'source':str(sparkle_source),'sha256':hashlib.sha256(sparkle_file.read_bytes()).hexdigest(),'provider':'Robert local SFX library','licenseDocument':None})
def sound(key,time,length,gain,movement):
    a=sounds[key][:round(length*R)].copy();a*=gain/max(.001,float(np.max(np.abs(a))));edge=min(round(.008*R),len(a)//2);a[:edge]*=np.linspace(0,1,edge);a[-edge:]*=np.linspace(1,0,edge);s=round(time*R);size=min(len(a),N-s)
    if size>0:fx[s:s+size]+=a[:size];fxevents.append({'id':key,'start':time,'duration':size/R,'movement':movement,'peakGain':gain})
movements=[]
def motion(name,time,duration,sfx,gain):
    movements.append({'id':name,'start':time,'duration':duration,'sound':sfx})
    sound(sfx,time,duration,gain,name)
for w in lines['hook']['words']:
    motion('hook-'+norm(w['text']),w['start'],.14,'pop',.07 if norm(w['text'])=='alone' else .045)
motion('alone-shake-and-darken',events['alone'],.32,'swipe',.065)
motion('miko-dark-reveal',events['alone'],.26,'receive',.025)
for i in range(12):motion('crowd-arrival-'+str(i),events['alone']+i*.025,.16,'pop',.019)
motion('crowd-fold-and-background-return',events['included'],.48,'swipe',.055)
motion('message-form',events['included'],.42,'swipe',.035)
motion('message-settle',events['included']+.42,.12,'pop',.026)
motion('message-to-connection',events['gap']-.04,.54,'swipe',.045)
motion('diagram-avatars',events['gap']+.10,.30,'receive',.027)
motion('connection-gap',events['gapWord'],.25,'swipe',.043)
motion('felt-connection-shimmer',events['feelConnection'],events['feelConnectionEnd']-events['feelConnection']+plan['diagram']['shineTailSeconds'],'sparkle',.045)
for i in range(6):motion('signal-travel-'+str(i),events['gapWord']+.08+i*.7,.48,'swipe',.021)
for i in range(8):motion('extra-person-'+str(i),events['more']+i*.065,.24,'pop',.023)
motion('fold-into-fine',events['fine'],.40,'swipe',.05)
motion('miko-invisible',events['invisibleWord']-.1,.3,'swipe',.028)
motion('friend-chat-arrives',events['trust'],.4,'receive',.047)
motion('honest-answer-and-send-button',events['honest'],.25,'pop',.025)
for i,w in enumerate(lines['honest']['words'][1:]):motion('honest-word-'+str(i),w['start'],.09,'typing',.024)
motion('pointer-approach',events['send']-.36,.36,'swipe',.025)
motion('send-contact',events['send'],.09,'tap',.055)
motion('send-flight',events['send'],.42,'swipe',.043)
motion('seated-pair-reveal',events['sent'],.30,'pop',.038)
motion('friend-reply-arrives',events['snacks'],.30,'receive',.043)
for i,w in enumerate(lines['snacks']['words'][1:]):motion('reply-word-'+str(i),w['start'],.07,'typing',.017)
motion('sandwich-bite',events['bite'],.24,'bite',.046)
motion('sandwich-return',events['bite']+.58,.1,'swipe',.018)
motion('closing-bubble-settle',events['payoff']-.12,.42,'swipe',.03)
# Captions replace in place without tweening. Authored moving objects are listed above.
save('motion-audio-cues.json',movements)
wav(P/'effects.wav',fx);save('audio-events.json',fxevents);save('assets/sfx-ledger.json',ledger)
music_source=ROOT/'public/episodes/time-speeds-up/music-takes/take-2.mp3';shutil.copy2(music_source,P/'source-music-v3.mp3');music=pcm(music_source)[8*R:]
if len(music)<N:music=np.tile(music,math.ceil(N/len(music)))
music=music[:N];music*=.017/max(.001,float(np.sqrt(np.mean(music*music))));wav(P/'music.wav',music)
save('music-review.json',{'continuous':True,'gainAutomation':'none','targetRms':.017,'duration':D,'minimumHalfSecondRms':min(float(np.sqrt(np.mean(music[i:i+R//2]**2))) for i in range(0,N-R//2,R//4)),'source':str(music_source.relative_to(ROOT)),'sourceOffset':8,'sourceProvenance':'episodes/time-speeds-up/music-provenance.json','generationId':'55Uymm7eM5d59hOcXSaT','selection':'Continuous instrumental passage, avoiding the original cue\u2019s outro and long rests.'})
episode=json.loads((B/'episode.json').read_text());episode.update(renderer='remotion',world='lonely-motion',hook='none',closingFade=False,fiction=True,duration=D,fps=FPS,aspectRatio='9:16',cast=['miko','mia'],premise='A fictional party illustrates loneliness as a gap in felt connection. One conversation is a possible starting point for Miko, not a universal remedy.',audio={'narration':'episodes/lonely-around-people/narration.wav','music':'episodes/lonely-around-people/music.wav','effects':'episodes/lonely-around-people/effects.wav','narrationOffset':0,'narrationTail':D-lines['payoff']['end'],'narrationTrimStart':0,'pauses':[]},scenes=[{**s,'set':'lonely-room','action':'reveal','anchor':lines[s['id']]['text'],'label':s['id'],'timeOfDay':'evening'} for s in shots]);save('episode.json',episode)
print(json.dumps({'duration':D,'frames':round(D*FPS),'words':len(allwords),'events':events},indent=2))
