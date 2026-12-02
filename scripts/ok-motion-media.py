"""Align the complete performances, UI events, captions and Foley on one frame clock."""
from pathlib import Path
import json,re,math,shutil,hashlib,subprocess,sys
import numpy as np
from dialogue_media import ROOT,R,pcm,wav,run
SLUG=sys.argv[1] if len(sys.argv)>1 else 'ok-message-motion'
if SLUG not in ['ok-message-motion','ok-message-motion-teen']:raise RuntimeError('Unsupported OK narration variant')
B=ROOT/'episodes'/SLUG;P=ROOT/'public/episodes'/SLUG;FPS=60
plan=json.loads((B/'motion-plan.json').read_text());raw=json.loads((B/'transcript-narrator.json').read_text());actual=[dict(w) for w in raw['words']];source=pcm(P/'source-narrator-take-1.mp3');expected=[w for l in plan['lines'] for w in l['text'].split()]
def norm(s):return re.sub('[^a-z]','',s.lower()).replace('ok','okay') if s.lower().strip('.,!?')=='ok' else re.sub('[^a-z]','',s.lower())
if len(actual)!=len(expected) or any(norm(a['word'])!=norm(b) for a,b in zip(actual,expected)):raise RuntimeError('Narration and independently transcribed take differ')
def save(name,obj):
    dest=B/name;dest.parent.mkdir(parents=True,exist_ok=True);dest.write_text(json.dumps(obj,indent=2)+'\n')
silence_log=subprocess.run(['ffmpeg','-hide_banner','-i',str(P/'source-narrator-take-1.mp3'),'-af','silencedetect=noise=-40dB:d=0.07','-f','null','-'],capture_output=True,check=True).stderr.decode()
silences=[];silence_start=None
for line in silence_log.splitlines():
    a=re.search(r'silence_start: ([\d.]+)',line);b=re.search(r'silence_end: ([\d.]+)',line)
    if a:silence_start=float(a.group(1))
    if b and silence_start is not None:silences.append({'start':silence_start,'end':float(b.group(1))});silence_start=None
boundaries=[];index=0;adjustments=[]
for i,line in enumerate(plan['lines']):
    if i:
        prior=actual[index-1];first=actual[index];target=(prior['end']+first['start'])/2
        candidates=[s for s in silences if s['end']-s['start']>=.17 and s['start']>=prior['start'] and s['end']<=first['end']+.2 and abs((s['start']+s['end'])/2-target)<.8]
        if not candidates:raise RuntimeError('No safe recorded pause before '+line['id'])
        pause=min(candidates,key=lambda s:abs((s['start']+s['end'])/2-target));boundaries.append(pause)
        adjustments.append({'wordIndex':index,'text':first['word'],'asrStart':first['start'],'alignedStart':pause['end'],'basis':'end of measured -40dB recorded pause'});first['start']=pause['end'];first['end']=max(first['end'],first['start']+.025)
    index+=len(line['text'].split())
for i,w in enumerate(actual):
    if w['end']-w['start']<.015:
        candidates=[s for s in silences if s['end']<=w['end'] and 0<w['end']-s['end']<.55 and (i==0 or s['start']>=actual[i-1]['start'])]
        if candidates:
            pause=max(candidates,key=lambda s:s['end']);adjustments.append({'wordIndex':i,'text':w['word'],'asrStart':w['start'],'alignedStart':pause['end'],'basis':'zero-duration ASR token aligned to preceding recorded pause'});w['start']=pause['end']
save('alignment-adjustments.json',{'method':'independent ASR labels plus measured recorded pauses, no text-conditioned re-transcription','silences':silences,'lineBoundaries':boundaries,'adjustments':adjustments})
segments=[];words=[];lines={};cursor=0;at=0;edits=[]
for n,line in enumerate(plan['lines']):
    count=len(line['text'].split());ws=actual[cursor:cursor+count];prior=actual[cursor-1]['end'] if cursor else 0;later=actual[cursor+count]['start'] if cursor+count<len(actual) else len(source)/R
    start=0 if n==0 else boundaries[n-1]['end']-.09
    end=len(source)/R if n==len(plan['lines'])-1 else boundaries[n]['start']+.10
    audio=source[round(start*R):round(end*R)].copy();at=round(at*FPS)/FPS
    line_words=[{'text':t,'start':round(at+max(0,w['start']-start),5),'end':round(at+w['end']-start,5),'line':line['id']} for t,w in zip(line['text'].split(),ws)]
    lines[line['id']]={**line,'start':at,'end':at+len(audio)/R,'words':line_words};words+=line_words;segments.append((at,audio));edits.append({'line':line['id'],'source':f'public/episodes/{SLUG}/source-narrator-take-1.mp3','sourceStart':start,'sourceEnd':end,'outputStart':at,'outputEnd':at+len(audio)/R,'playbackRate':1})
    at+=len(audio)/R+.10;cursor+=count
    if line['id']=='reading':
        at+=.07;angry=pcm(P/'source-angry-okay.mp3');angry_start=round(at*FPS)/FPS;segments.append((angry_start,angry));angry_end=angry_start+len(angry)/R
        transcript=json.loads((B/'transcript-message.json').read_text());w=transcript['words'][0];words.append({'text':'Okay.','start':angry_start+w['start'],'end':angry_start+w['end'],'line':'imagined'})
        edits.append({'line':'imagined','source':f'public/episodes/{SLUG}/source-angry-okay.mp3','sourceStart':0,'sourceEnd':len(angry)/R,'outputStart':angry_start,'outputEnd':angry_end,'playbackRate':1});at=angry_end+.20
D=math.ceil((at+.85)*FPS)/FPS;N=round(D*R);voice=np.zeros(N)
for start,a in segments:
    a=a.copy();a*=min(3,.12/max(.001,float(np.sqrt(np.mean(a*a)))));edge=min(round(.004*R),len(a)//2);a[:edge]*=np.linspace(0,1,edge);a[-edge:]*=np.linspace(1,0,edge);s=round(start*R);voice[s:s+len(a)]+=a
wav(P/'narration-raw.wav',voice);run(['ffmpeg','-v','error','-y','-i',str(P/'narration-raw.wav'),'-af','loudnorm=I=-16:TP=-2.5:LRA=8,aresample=48000','-ar',str(R),'-ac','2',str(P/'narration.wav')])
caps=[]
for line in [*lines.values(),{'words':[w for w in words if w['line']=='imagined']}]:
    ws=line['words']
    for i in range(0,len(ws),2):
        group=ws[i:i+2];caps.append({'text':' '.join(w['text'] for w in group),'startMs':round(group[0]['start']*1000),'endMs':round(group[-1]['end']*1000),'timestampMs':round(group[0]['start']*1000),'confidence':None})
caps.sort(key=lambda c:c['startMs']);save('captions.json',caps);save('audio-edits.json',edits);save('transcript-source.json',{'sourceTake':1,'words':sorted(words,key=lambda w:w['start'])})
def cue(line,word):return next(w['start'] for w in lines[line]['words'] if norm(w['text'])==norm(word))
events={'incoming':.32,'introPush':cue('hook','relationship')-.22,'reading':lines['reading']['start'],'imagined':angry_start,'imaginedEnd':angry_end,'cues':lines['cues']['start'],'voice':cue('cues','voice'),'face':cue('cues','face'),'argument':cue('cues','entire'),'study':lines['study']['start'],'studyTransfer':cue('study','overestimated'),'reconsider':lines['reconsider']['start'],'reveal':cue('reconsider','consider'),'sender':lines['sender']['start'],'bite':cue('sender','sandwich'),'finger':cue('sender','finger')-.45,'payoff':lines['payoff']['start'],'napkins':cue('payoff','napkins'),'end':D}
shots=[('hook',0,'reveal','One word'),('reading',events['reading'],'warn','You read'),('imagined',angry_start,'warn','Okay'),('cues',events['cues'],'reveal','Text gives'),('argument',events['argument'],'puzzle','entire argument'),('study',events['study'],'reveal','In an email'),('reconsider',events['reconsider'],'recover','So before'),('sender',events['sender'],'eat',"She's eating"),('payoff',events['payoff'],'recover',"You're planning")]
shotlist=[{'id':id,'start':s,'duration':(shots[i+1][1] if i+1<len(shots) else D)-s,'action':a,'anchor':anchor} for i,(id,s,a,anchor) in enumerate(shots)]
save('edit.json',{'duration':D,'fps':FPS,'events':events,'lines':lines,'shots':shotlist});episode=json.loads((B/'episode.json').read_text());episode.update(duration=D,fps=FPS,audio={'narration':f'episodes/{SLUG}/narration.wav','music':f'episodes/{SLUG}/music.wav','effects':f'episodes/{SLUG}/effects.wav','narrationOffset':0,'narrationTail':D-edits[-1]['outputEnd'],'narrationTrimStart':0,'pauses':[]},scenes=[{**s,'set':'ok-room','label':s['id'],'timeOfDay':'evening'} for s in shotlist]);save('episode.json',episode)
library=Path('/Users/robert/Downloads/1000+UR.FASTEDITOR SFX/1000+UR.FASTEDITOR SFX');fxdir=P/'sfx';fxdir.mkdir(exist_ok=True)
choices={'receive':'230 mixed sound effcts/Notifikasi iphone.mp3','pop':'450 cinematic sound effects/mix/floraphonic-ui-pop-up-5-197889.mp3','swipe':'450 cinematic sound effects/mix/Fast whip.wav','tap':'450 cinematic sound effects/Clicks/Click_02.wav','typing':'336 SFX/MIX/typing_keyboard.mp3','bite':'336 SFX/memes/Cartoon Bite Sound Effect.mp3'}
fx=np.zeros(N);ledger=[];fxevents=[];sources={}
for key,relative in choices.items():
    src=library/relative;dest=fxdir/(key+src.suffix.lower());shutil.copyfile(src,dest);sources[key]=dest;ledger.append({'id':key,'source':str(src),'file':str(dest.relative_to(ROOT)),'sha256':hashlib.sha256(dest.read_bytes()).hexdigest(),'provider':'Robert local SFX library','licenseDocument':None})
def sound(key,at,length,peak):
    a=pcm(sources[key])[:round(length*R)];a*=peak/max(.001,float(np.max(np.abs(a))));edge=min(round(.01*R),len(a)//2);a[:edge]*=np.linspace(0,1,edge);a[-edge:]*=np.linspace(1,0,edge);s=round(at*R);count=min(len(a),N-s)
    if count<=0:return
    fx[s:s+count]+=a[:count];fxevents.append({'id':key,'start':at,'duration':count/R,'peakGain':peak})
sound('pop',0,.18,.12);sound('receive',events['incoming'],.7,.16);sound('swipe',events['introPush'],.35,.08)
for key in ['reading','cues','study','reconsider','sender','payoff']:sound('swipe',events[key],.32,.085)
sound('tap',angry_start,.16,.12)
for key in ['voice','face']:sound('pop',events[key],.18,.10)
for i in range(3):sound('pop',events['argument']+i*.23,.15,.095)
sound('pop',events['studyTransfer']+.5,.15,.08);sound('typing',events['reconsider']+.3,1.15,.055);sound('tap',events['reveal'],.12,.10)
sound('bite',events['bite']+.05,.28,.055);sound('tap',events['finger']+plan['motionTiming']['tapApproachSeconds'],.12,.075);sound('receive',events['napkins']-.05,.65,.16)
wav(P/'effects-raw.wav',fx);run(['ffmpeg','-v','error','-y','-i',str(P/'effects-raw.wav'),'-i',str(P/'narration.wav'),'-filter_complex',f'[0:a][1:a]sidechaincompress=threshold=.09:ratio=2.2:attack=3:release=70,apad=whole_len={N},atrim=end_sample={N}[o]','-map','[o]','-ar',str(R),'-ac','2',str(P/'effects.wav')])
music=pcm(P/'source-music.mp3')
if len(music)<N:
    cross=round(.8*R);music=np.concatenate([music[:-cross],music[-cross:]*np.linspace(1,0,cross)+music[:cross]*np.linspace(0,1,cross),music[cross:]])
music=music[:N];music*=.015/max(.001,float(np.sqrt(np.mean(music*music))));music[:round(.1*R)]*=np.linspace(0,1,round(.1*R));music[-round(.8*R):]*=np.linspace(1,0,round(.8*R));wav(P/'music.wav',music)
save('assets/sfx-ledger.json',ledger);save('audio-events.json',fxevents)
print(json.dumps({'duration':D,'words':len(words),'shots':len(shots),'events':events},indent=2))
