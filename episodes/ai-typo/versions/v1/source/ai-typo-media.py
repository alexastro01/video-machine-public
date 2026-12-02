"""Prepare exact cast timing, short captions, motion cues and local audio."""
from pathlib import Path
import json, shutil, hashlib, math
import numpy as np
from dialogue_media import ROOT,R,assemble,pcm,wav,run,normal
S='ai-typo';B=ROOT/'episodes'/S;P=ROOT/'public/episodes'/S
plan=json.loads((B/'plan.json').read_text());spec,timeline,_=assemble(S)
lines={l['id']:l for l in timeline['lines']};D=timeline['duration'];N=round(D*R)
def word(id,text):return next(w['start'] for w in lines[id]['words'] if normal(w['text'])==normal(text))
e={id:l['start'] for id,l in lines.items()}
e.update(opusArrival=word('hook','fix')+.36,send=word('hook','fix'),counter1=lines['working']['start']+.16,counter12=max(0,lines['files']['start']-.22),componentMove=word('components','components'),counter34=word('framework','framework')-.25,frameworkMove=word('framework','framework'),authMove=word('auth','authentication'),counter87=word('auth','authentication')+.05,letterMove=word('letters','letters')-.30,done=word('complete','done'),preview=lines['reveal']['start']+.12,typoReveal=word('payoff','says')+.12,end=D)
descriptions={'hook':'Start mid-motion on the wrong Sing in button, the requested letter swap and Alex with his mug.','working':'Opus appears in her assistant window and accepts the tiny change.','files':'The files-changed counter reaches 12 as Alex notices the growing diff.','components':'Component cards split into a small nested tree while Opus explains her cleanup.','framework':'A framework package is replaced and the counter reaches 34.','architecture':'The AI rearranges the app architecture with confident enthusiasm.','us':'A brief reaction close-up on Alex’s Us, with the UI still showing the expanding job.','auth':'Authentication and dependency cards branch out; the counter reaches 87.','letters':'Two letter tiles demonstrate the small original transposition request.','complete':'Opus gives a proud completion reaction and the 87-file diff settles.','verify':'Alex asks about the actual task while the app preview returns.','reveal':'The updated login preview assembles, with the button still masked.','payoff':'The button fills the preview on says and reveals the unchanged Sing in. Alex facepalms and the picture settles.'}
shots=[dict(id=l['id'],start=l['start'],duration=(timeline['lines'][i+1]['start'] if i+1<len(timeline['lines']) else D)-l['start'],set='developer-ui',action='reveal',anchor=l['text'],label=l['id'],description=descriptions[l['id']],timeOfDay='day') for i,l in enumerate(timeline['lines'])]
edit={'id':S,'duration':D,'fps':60,'width':1080,'height':1920,'events':e,'lines':list(lines.values()),'shots':shots,'actors':json.loads((B/'assets/actors.json').read_text()),'ui':plan['ui']}
(B/'edit.json').write_text(json.dumps(edit,indent=2)+'\n')
caps=[]
for l in timeline['lines']:
 chunk=[]
 for w in l['words']:
  chunk.append(w)
  if len(chunk)==2 or w['text'].rstrip().endswith(('.', '?', '!')) or w is l['words'][-1]:
   text=' '.join(spec.get('captionReplacements',{}).get(x['text'],x['text']) for x in chunk)
   caps.append(dict(text=text,startMs=round(chunk[0]['start']*1000),endMs=round(chunk[-1]['end']*1000),timestampMs=round(chunk[0]['start']*1000),confidence=None));chunk=[]
(B/'captions.json').write_text(json.dumps(caps,indent=2)+'\n')
library=Path('/Users/robert/Downloads/1000+UR.FASTEDITOR SFX/1000+UR.FASTEDITOR SFX')
choices={'pop':'450 cinematic sound effects/mix/floraphonic-ui-pop-up-5-197889.mp3','swipe':'450 cinematic sound effects/mix/Fast whip.wav','tap':'450 cinematic sound effects/Clicks/Click_02.wav','typing':'336 SFX/MIX/typing_keyboard.mp3'}
sources={};ledger=[];(P/'sfx').mkdir(exist_ok=True)
for key,path in choices.items():
 src=library/path;dest=P/'sfx'/(key+src.suffix.lower());shutil.copy2(src,dest);sources[key]=pcm(dest);ledger.append({'id':key,'source':str(src),'file':str(dest.relative_to(ROOT)),'sha256':hashlib.sha256(dest.read_bytes()).hexdigest(),'provider':'Robert local SFX library'})
fx=np.zeros(N);fxevents=[]
def sound(id,key,at,d=.2,peak=.06):
 at=max(0,at);s=round(at*R);count=min(round(d*R),len(sources[key]),N-s)
 if count<=0:return
 a=sources[key][:count].copy();a*=peak/max(.001,float(np.abs(a).max()));edge=min(round(.006*R),count//2);a[:edge]*=np.linspace(0,1,edge);a[-edge:]*=np.linspace(1,0,edge);fx[s:s+count]+=a;fxevents.append({'id':id,'sound':key,'start':at,'duration':count/R,'peakGain':peak})
sound('first-window-contact','pop',0,.22,.08);sound('request-send','tap',e['send'],.12,.065);sound('opus-arrival','pop',e['opusArrival'],.2,.035)
for id in ['working','files','components','framework','architecture','us','auth','letters','complete','verify','reveal','payoff']:sound(id+'-transition','swipe',e[id],.25,.035)
for id in ['counter1','counter12','counter34','counter87']:sound(id,'pop',e[id],.18,.06)
for i in range(2):sound('extra-file-card-'+str(i),'tap',e['counter12']+.1+i*.16,.1,.03)
for base,count in [('componentMove',3),('frameworkMove',3),('authMove',4)]:
 for i in range(count):sound(base+'-'+str(i),'tap',e[base]+i*.16,.10,.035)
sound('active-coding','typing',e['componentMove']+.1,1.1,.022)
sound('letter-transpose','tap',e['letterMove']+.5,.12,.045);sound('complete-check','pop',e['done'],.2,.06)
sound('preview-return','swipe',e['preview'],.3,.05);sound('unchanged-typo-reveal','tap',e['typoReveal'],.16,.07)
wav(P/'effects-mono.wav',fx);run(['ffmpeg','-v','error','-y','-i',str(P/'effects-mono.wav'),'-af','pan=stereo|c0=c0|c1=c0',str(P/'effects.wav')])
(B/'assets/sfx-ledger.json').write_text(json.dumps(ledger,indent=2)+'\n');(B/'audio-events.json').write_text(json.dumps(fxevents,indent=2)+'\n')
music=pcm(ROOT/plan['music']['source']);cross=min(round(.6*R),len(music)//4)
while len(music)<N:
 music=np.concatenate([music[:-cross],music[-cross:]*np.linspace(1,0,cross)+music[:cross]*np.linspace(0,1,cross),music[cross:]])
music=music[:N];music*=plan['music']['targetRms']/max(.001,float(np.sqrt(np.mean(music*music))));fade=round(.1*R);music[:fade]*=np.linspace(0,1,fade);fade=round(.35*R);music[-fade:]*=np.linspace(1,0,fade);wav(P/'music-mono.wav',music);run(['ffmpeg','-v','error','-y','-i',str(P/'music-mono.wav'),'-af','pan=stereo|c0=c0|c1=c0',str(P/'music.wav')])
ep=json.loads((B/'episode.json').read_text());ep.update(renderer='remotion',world='ai-typo',duration=D,fps=60,aspectRatio='9:16',cast=['alex','opus'],closingFade=False,audio={'narration':f'episodes/{S}/narration.wav','music':f'episodes/{S}/music.wav','effects':f'episodes/{S}/effects.wav','narrationOffset':0,'narrationTrimStart':0,'narrationTail':D-lines['payoff']['words'][-1]['end'],'pauses':[]},scenes=shots);(B/'episode.json').write_text(json.dumps(ep,indent=2)+'\n')
plan['duration']=D;(B/'plan.json').write_text(json.dumps(plan,indent=2,ensure_ascii=False)+'\n')
print(json.dumps({'duration':D,'frames':round(D*60),'words':sum(len(l['words']) for l in lines.values()),'events':e}))
