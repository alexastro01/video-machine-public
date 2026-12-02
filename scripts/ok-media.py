"""Rebuild the 9s calibration stems and captions from saved, transcribed takes."""
from pathlib import Path
import json, re, shutil, hashlib
import numpy as np
from dialogue_media import ROOT,R,pcm,wav,run
B=ROOT/'episodes/ok-message';P=ROOT/'public/episodes/ok-message'
episode=json.loads((B/'episode.json').read_text());cues=episode['sampleEdit']['timings'];N=round(episode['duration']*R)
spoken_lines=(B/'narration.txt').read_text().strip().split('\n\n')
def save(name,data):(B/name).write_text(json.dumps(data,indent=2)+'\n')
sources=[('narrator',1,0,spoken_lines[0]),('message',5,cues['imaginedVoice'],spoken_lines[1])]
spoken=np.zeros(N);words=[];edits=[]
for key,take,at,text in sources:
    source=P/f'source-take-{take}.mp3';transcript=json.loads((B/f'transcript-{key}.json').read_text())
    expected=text.split();actual=transcript['words'];norm=lambda x:re.sub('[^a-z]','',x.lower())
    if len(expected)!=len(actual) or any(norm(a['word'])!=norm(b) for a,b in zip(actual,expected)):raise RuntimeError('Selected take does not match '+key)
    audio=pcm(source);edge=round(.004*R);audio[:edge]*=np.linspace(0,1,edge);audio[-edge:]*=np.linspace(1,0,edge)
    audio*=min(3,.12/max(.001,float(np.sqrt(np.mean(audio*audio)))))
    start=round(at*R);spoken[start:start+len(audio)]+=audio
    for w,t in zip(actual,expected):words.append({'text':t,'start':round(at+w['start'],4),'end':round(at+w['end'],4)})
    edits.append({'speaker':key,'sourceFile':str(source.relative_to(ROOT)),'sourceSha256':hashlib.sha256(source.read_bytes()).hexdigest(),'sourceStart':0,'sourceEnd':len(audio)/R,'outputStart':at,'outputEnd':at+len(audio)/R,'playbackRate':1})
wav(P/'narration-raw.wav',spoken)
run(['ffmpeg','-v','error','-y','-i',str(P/'narration-raw.wav'),'-af','loudnorm=I=-16:TP=-3:LRA=8,aresample=48000','-ar',str(R),'-ac','2',str(P/'narration.wav')])
caps=[]
for i in range(0,10,2):
    ws=words[i:i+2];caps.append({'text':' '.join(w['text'] for w in ws),'startMs':round(ws[0]['start']*1000),'endMs':round(ws[-1]['end']*1000),'timestampMs':round(ws[0]['start']*1000),'confidence':None})
caps.append({'text':'OK.','startMs':round(cues['imaginedVoice']*1000),'endMs':round(words[-1]['end']*1000),'timestampMs':round(cues['imaginedVoice']*1000),'confidence':None})
save('captions.json',caps);save('transcript-source.json',{'sourceTake':1,'words':words});save('audio-edits.json',edits)
library=Path('/Users/robert/Downloads/1000+UR.FASTEDITOR SFX/1000+UR.FASTEDITOR SFX')
choices={
    'received':'230 mixed sound effcts/Notifikasi iphone.mp3',
    'sent':'450 cinematic sound effects/mix/floraphonic-ui-pop-up-5-197889.mp3',
    'lift':'450 cinematic sound effects/mix/Fast whip.wav',
    'impact':'450 cinematic sound effects/Epic Cinematic Trailer Impact - Pack 2/Epic Cinematic Trailer Impact - 03.wav',
    'bounce':'450 cinematic sound effects/Clicks/Click_02.wav',
}
fxdir=P/'sfx';fxdir.mkdir(exist_ok=True);ledger=[];files={};effects=np.zeros(N);events=[]
for key,relative in choices.items():
    src=library/relative;dest=fxdir/(key+src.suffix.lower());shutil.copyfile(src,dest);files[key]=dest
    ledger.append({'id':key,'source':str(src),'localFile':str(dest.relative_to(ROOT)),'sha256':hashlib.sha256(dest.read_bytes()).hexdigest(),'provider':'Robert-provided local library','licenseDocument':None})
def sound(key,at,length,gain,offset=0):
    a=pcm(files[key])[round(offset*R):round((offset+length)*R)];a*=gain/max(.001,float(np.max(np.abs(a))))
    edge=min(round(.007*R),len(a)//2);a[:edge]*=np.linspace(0,1,edge);a[-edge:]*=np.linspace(1,0,edge)
    start=round(at*R);count=min(len(a),N-start);effects[start:start+count]+=a[:count]
    events.append({'id':key,'start':at,'duration':count/R,'sourceOffset':offset,'peakGain':gain})
sound('sent',0,.21,.12);sound('received',cues['incoming'],.72,.16)
sound('lift',cues['depth'],.58,.10);sound('lift',cues['cameraStart']+.03,.32,.10)
sound('impact',cues['impact'],.80,.25);sound('bounce',cues['impact']+.30,.12,.08)
sound('received',cues['imaginedVoice']-.16,.40,.07)
wav(P/'effects.wav',effects)
src=ROOT/'public/episodes/girlfriend-spy-test/source-music.mp3';shutil.copyfile(src,P/'source-music.mp3')
music=pcm(P/'source-music.mp3')[:N]
if len(music)<N:raise RuntimeError('Score source is shorter than the sample')
music*=.018/max(.001,float(np.sqrt(np.mean(music*music))))
music[:round(.1*R)]*=np.linspace(0,1,round(.1*R));music[-round(.65*R):]*=np.linspace(1,0,round(.65*R))
wav(P/'music.wav',music)
save('audio-events.json',events);save('assets/sfx-ledger.json',ledger)
save('audio-sources.json',{'speech':'voice-provenance.json','selectedTakes':{'narrator':1,'imaginedMessage':5},'transcription':'independent Whisper word timings','sfx':'assets/sfx-ledger.json','music':{'sourceEpisode':'girlfriend-spy-test','localFile':'public/episodes/ok-message/source-music.mp3','rmsTarget':.018,'endFadeSeconds':.65},'globalPlaybackRate':1})
print('Prepared 9 seconds, 2 complete performances, 6 timed caption chunks and 7 local sound events.')
