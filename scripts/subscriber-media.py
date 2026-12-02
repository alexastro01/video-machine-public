"""Prepare the subscriber dialogue, deterministic actions and clean local mix."""
from pathlib import Path
import hashlib,json,math,re,shutil,subprocess
import numpy as np
from dialogue_media import ROOT,R,assemble,pcm,wav,run,normal

S='full-stack-subscriber';B=ROOT/'episodes'/S;P=ROOT/'public/episodes'/S
plan=json.loads((B/'plan.json').read_text());spec,timeline,original_narration=assemble(S);lines={l['id']:l for l in timeline['lines']};D=timeline['duration'];N=round(D*R)
def word(id,text):return next(w['start'] for w in lines[id]['words'] if normal(w['text'])==normal(text))
e={id:l['start'] for id,l in lines.items()}
e.update(clockMove=word('clock','clock.')-.35,trialSubmit=word('trial','trial.')+.12,compareMove=word('compare','plans.')-.15,subCount=word('inventory','three'),timerCount=word('inventory','six'),dashboardCount=word('inventory','five'),morning=word('inventory','morning.'),cvPrefix=lines['cv_title']['words'][0]['start'],cvDeveloper=lines['cv_title']['words'][-1]['start'],morph=lines['cv_title']['words'][-1]['end']+.14,end=D)
e['nodStart']=e['morph']+.78;e['nodDown']=e['nodStart']+.14;e['nodUp']=e['nodStart']+.43;e['nodEnd']=e['nodStart']+.70
e['payments']=[word('upgrade','Upgrade')+.13+i*.18 for i in range(3)]
descriptions={
'ask_opus':'Open mid-click on the broken app and Opus, with the first reply already approaching.',
'limit_opus':'Opus allowance drains and the limit card makes the first obstacle visible.',
'ask_astra':'The active tab and assistant window switch to Astra.',
'limit_astra':'Astra gets a tomorrow reset label and an empty allowance.',
'ask_gemini':'Switch immediately to Gemini as the third attempted escape.',
'limit_gemini':'Gemini joins the exhausted allowances; the app is still broken.',
'clock':'The date-and-time card opens and the digital clock jumps forward.',
'clock_reply':'The reset is still tomorrow; Astra rejects the clock trick.',
'trial':'A new email address types into a free-trial form.',
'recognize':'The submit action becomes a welcome-back card with Alex recognized.',
'upgrade':'Three assistant subscriptions fan out; each payment lands with a click and cash cue.',
'paid':'Green active states restore the allowances briefly.',
'compare':'The subscriptions become a plan-comparison table while the restored allowance drains.',
'limit_again':'The new allowance is exhausted on the comparison; all three limits return.',
'inventory':'Three subscriptions, six reset timers and five billing dashboards assemble on their spoken numbers.',
'app_check':'The dashboard stack clears to reveal the unchanged broken app.',
'broken':'Alex facepalms while the error remains readable.',
'cv_question':'A CV sheet grows from the dashboard stack and Alex becomes its profile photo.',
'cv_title':'Full-stack developer appears on speech, morphs to Full-stack subscriber, then Alex gives one small reluctant nod.'}
shots=[dict(id=l['id'],start=l['start'],duration=(timeline['lines'][i+1]['start'] if i+1<len(timeline['lines']) else D)-l['start'],set='developer-ui',action='reveal',anchor=l['text'],label=l['id'],description=descriptions[l['id']],timeOfDay='day') for i,l in enumerate(timeline['lines'])]
edit={'id':S,'duration':D,'fps':60,'width':1080,'height':1920,'events':e,'lines':list(lines.values()),'shots':shots,'actors':json.loads((B/'assets/actors.json').read_text()),'ui':plan['ui'],'audioMaster':f'episodes/{S}/mix.wav'}
(B/'edit.json').write_text(json.dumps(edit,indent=2)+'\n')
caps=[]
for l in timeline['lines']:
 chunk=[]
 for w in l['words']:
  chunk.append(w)
  if len(chunk)==2 or w['text'].rstrip().endswith(('.', '?', '!')) or w is l['words'][-1]:
   text=' '.join(spec.get('captionReplacements',{}).get(x['text'],x['text']) for x in chunk);caps.append(dict(text=text,startMs=round(chunk[0]['start']*1000),endMs=round(chunk[-1]['end']*1000),timestampMs=round(chunk[0]['start']*1000),confidence=None));chunk=[]
(B/'captions.json').write_text(json.dumps(caps,indent=2)+'\n')
library=Path('/Users/robert/Downloads/1000+UR.FASTEDITOR SFX/1000+UR.FASTEDITOR SFX')
choices={'pop':'450 cinematic sound effects/mix/floraphonic-ui-pop-up-5-197889.mp3','swipe':'450 cinematic sound effects/mix/Fast whip.wav','tap':'450 cinematic sound effects/Clicks/Click_02.wav','typing':'336 SFX/MIX/typing_keyboard.mp3','cash':'450 cinematic sound effects/mix/dragon-studio-cash-register-kaching-376867.mp3','clock':'450 cinematic sound effects/mix/dragon-studio-clock-ticking-down-376897.mp3'}
sources={};ledger=[];(P/'sfx').mkdir(exist_ok=True)
for key,path in choices.items():
 src=library/path;dest=P/'sfx'/(key+src.suffix.lower());shutil.copy2(src,dest);sources[key]=pcm(dest);ledger.append({'id':key,'source':str(src),'file':str(dest.relative_to(ROOT)),'sha256':hashlib.sha256(dest.read_bytes()).hexdigest()})
fx=np.zeros(N);events=[]
def sound(id,key,at,d=.18,peak=.04):
 at=max(0,at);s=round(at*R);n=min(round(d*R),len(sources[key]),N-s)
 if n<=0:return
 a=sources[key][:n].copy();a*=peak/max(.001,float(np.abs(a).max()));edge=min(round(.006*R),n//2);a[:edge]*=np.linspace(0,1,edge);a[-edge:]*=np.linspace(1,0,edge);fx[s:s+n]+=a;events.append({'id':id,'sound':key,'start':at,'duration':n/R,'peakGain':peak})
sound('first-contact','tap',0,.15,.075)
for id in ['ask_astra','ask_gemini']:sound(id+'-switch','tap',e[id],.16,.06)
for id in ['limit_opus','limit_astra','limit_gemini','clock_reply','recognize','limit_again','broken']:sound(id+'-contact','pop',e[id]+.06,.20,.055)
for id in ['clock','trial','upgrade','compare','inventory','app_check','cv_question']:sound(id+'-move','swipe',e[id],.28,.04)
sound('clock-toggle','tap',e['clockMove'],.12,.05);sound('clock-fast-forward','clock',e['clockMove']+.06,.65,.027)
sound('trial-email','typing',e['trial']+.18,.8,.027);sound('trial-submit','tap',e['trialSubmit'],.12,.06)
for i,at in enumerate(e['payments']):sound('payment-'+str(i),'cash',at,.30,.042)
sound('payment-ready','pop',e['paid']+.08,.2,.04)
for i in range(3):sound('comparison-column-'+str(i),'tap',e['compareMove']+i*.12,.12,.025)
for key in ['subCount','timerCount','dashboardCount']:sound(key+'-number','pop',e[key],.16,.05)
for i in range(6):sound('timer-card-'+str(i),'tap',e['timerCount']+i*.075,.09,.017)
for i in range(5):sound('dashboard-card-'+str(i),'tap',e['dashboardCount']+i*.075,.09,.017)
sound('cv-prefix','tap',e['cvPrefix'],.12,.025);sound('cv-developer','tap',e['cvDeveloper'],.12,.035);sound('title-morph','swipe',e['morph'],.42,.06);sound('nod-cloth','swipe',e['nodDown'],.10,.012)
wav(P/'effects-mono.wav',fx);run(['ffmpeg','-v','error','-y','-i',str(P/'effects-mono.wav'),'-af','pan=stereo|c0=c0|c1=c0',str(P/'effects.wav')])
(B/'assets/sfx-ledger.json').write_text(json.dumps(ledger,indent=2)+'\n');(B/'audio-events.json').write_text(json.dumps(events,indent=2)+'\n')
music=pcm(ROOT/plan['music']['source']);cross=min(round(.6*R),len(music)//4)
while len(music)<N:music=np.concatenate([music[:-cross],music[-cross:]*np.linspace(1,0,cross)+music[:cross]*np.linspace(0,1,cross),music[cross:]])
music=music[:N];music*=plan['music']['targetRms']/max(.001,float(np.sqrt(np.mean(music*music))));n=round(.08*R);music[:n]*=np.linspace(0,1,n);n=round(.40*R);music[-n:]*=np.linspace(1,0,n);wav(P/'music-mono.wav',music);run(['ffmpeg','-v','error','-y','-i',str(P/'music-mono.wav'),'-af','pan=stereo|c0=c0|c1=c0',str(P/'music.wav')])
# Keep the mix in float until its constant delivery gain has been measured.
premix=P/'mix-float.wav';run(['ffmpeg','-v','error','-y','-i',str(P/'narration.wav'),'-i',str(P/'music.wav'),'-i',str(P/'effects.wav'),'-filter_complex','[0:a][1:a][2:a]amix=inputs=3:duration=first:normalize=0[a]','-map','[a]','-c:a','pcm_f32le','-ar','48000','-ac','2',str(premix)])
measure=subprocess.run(['ffmpeg','-hide_banner','-i',str(premix),'-af','loudnorm=I=-17:TP=-2:LRA=8:print_format=json','-f','null','-'],capture_output=True,check=True);stats=json.loads(re.search(r'\{[\s\S]*\}',measure.stderr.decode()).group());gain=min(-17-float(stats['input_i']),-2.1-float(stats['input_tp']))
run(['ffmpeg','-v','error','-y','-i',str(premix),'-af',f'volume={gain:.6f}dB','-c:a','pcm_s16le','-ar','48000','-ac','2',str(P/'mix.wav')])
raw=pcm(P/'narration-raw.wav');g=min(1,.98/max(.98,float(np.abs(original_narration).max())));err=float(np.max(np.abs(raw-original_narration*g*(32767/32768))));assert err<=1/32768+1e-7
(B/'audio-master.json').write_text(json.dumps({'premixMeasurement':stats,'mixGainDb':gain,'rawNarrationHeadroomGain':g,'maximumLinearWaveformError':err,'quantizationTolerance':1/32768+1e-7,'master':'public/episodes/'+S+'/mix.wav','constantMusicGain':True,'speechSpeed':1,'sha256':hashlib.sha256((P/'mix.wav').read_bytes()).hexdigest()},indent=2)+'\n')
ep=json.loads((B/'episode.json').read_text());ep.update(renderer='remotion',world='subscriber',duration=D,fps=60,aspectRatio='9:16',cast=['alex','opus','astra','gemini'],closingFade=False,audio={'narration':f'episodes/{S}/narration.wav','music':f'episodes/{S}/music.wav','effects':f'episodes/{S}/effects.wav','narrationOffset':0,'narrationTrimStart':0,'narrationTail':D-lines['cv_title']['words'][-1]['end'],'pauses':[]},scenes=shots);(B/'episode.json').write_text(json.dumps(ep,indent=2)+'\n');plan['duration']=D;(B/'plan.json').write_text(json.dumps(plan,indent=2)+'\n')
(B/'narration.txt').write_text('\n'.join(l['text'] for l in timeline['lines'])+'\n');(B/'script.md').write_text('# Full-stack subscriber\n\nA fictional developer comedy.\n\n'+'\n\n'.join('**'+l['speaker'].title()+':** '+l['text'] for l in timeline['lines'])+'\n\nThe CV title changes to FULL-STACK SUBSCRIBER after the last spoken line. Alex nods once; no explanatory outro.\n')
print(json.dumps({'duration':D,'frames':round(D*60),'words':sum(len(l['words']) for l in timeline['lines']),'thirdLimitAt':e['limit_gemini'],'morph':e['morph'],'nodEnd':e['nodEnd'],'soundEvents':len(events)}))
