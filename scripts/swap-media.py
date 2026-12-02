"""Selected-take dialogue, aligned story beats, captions and local-library SFX."""
from pathlib import Path
import json,math,re,hashlib,shutil
import numpy as np
from dialogue_media import ROOT,R,pcm,wav,run

SLUG='billionaire-body-swap';B=ROOT/'episodes'/SLUG;P=ROOT/'public/episodes'/SLUG
spec=json.loads((B/'dialogue.json').read_text());chunks={};lines={};edits=[]
def norm(s):
    s=re.sub('[^a-z0-9]','',s.lower())
    return {'14':'fourteen','mom':'mum'}.get(s,s)
for speaker,voice in spec['voices'].items():
    source=P/voice['source'];raw=json.loads((B/'voices'/voice['words']).read_text());words=raw['words'];expected=[w for l in spec['lines'] if l['speaker']==speaker for w in l['text'].split()]
    if len(words)!=len(expected) or any(norm(w.get('word',w.get('text','')))!=norm(t) for w,t in zip(words,expected)):raise RuntimeError(f'{speaker}: source take differs from script: {raw["text"]}')
    samples=pcm(source);cursor=0
    for line in [l for l in spec['lines'] if l['speaker']==speaker]:
        n=len(line['text'].split());ws=words[cursor:cursor+n];first,last=ws[0]['start'],ws[-1]['end'];prior=words[cursor-1]['end'] if cursor else 0;later=words[cursor+n]['start'] if cursor+n<len(words) else len(samples)/R
        start=0 if cursor==0 else min((prior+first)/2,max(0,first-.075));end=len(samples)/R if cursor+n==len(words) else max((last+later)/2,min(len(samples)/R,last+.075))
        audio=samples[round(start*R):round(end*R)].copy();rel=[{'text':t,'start':max(0,w['start']-start),'end':min(len(audio)/R,max(w['end']-start,w['start']-start+.018))} for w,t in zip(ws,line['text'].split())]
        chunks[line['id']]={'audio':audio,'words':rel,'duration':len(audio)/R,'source':str(source.relative_to(ROOT)),'sourceStart':start,'sourceEnd':end,'rate':1};cursor+=n

opening=['swap','cars','jet','money','yours'];total=sum(chunks[k]['duration'] for k in opening);rate=max(1,total/6.75)
if rate>1.2:raise RuntimeError(f'Opening needs a new performance, not {rate:.3f}x retiming')
if rate>1.005:
    for key in opening:
        c=chunks[key];wav(P/f'{key}-raw.wav',c['audio']);run(['ffmpeg','-v','error','-y','-i',str(P/f'{key}-raw.wav'),'-af',f'atempo={rate}','-ar',str(R),str(P/f'{key}-speed.wav')]);c['audio']=pcm(P/f'{key}-speed.wav');c['duration']=len(c['audio'])/R;c['rate']=rate
        for w in c['words']:w['start']/=rate;w['end']/=rate
def place(key,at):
    c=chunks[key];l=next(l for l in spec['lines'] if l['id']==key);at=round(at*30)/30;lines[key]={**l,'start':at,'end':at+c['duration'],'duration':c['duration'],'words':[{**w,'start':round(at+w['start'],6),'end':round(min(at+c['duration'],at+w['end']),6),'speaker':l['speaker'],'line':key} for w in c['words']]};return lines[key]['end']
cursor=0
for key in opening:cursor=place(key,cursor)+.035
if lines['yours']['end']>7:raise RuntimeError('The luxury montage exceeds seven seconds')
cursor=place('schedule',7.0)+.22;cursor=place('boss',cursor)+.24;cursor=place('waiting',cursor)+.40
cursor=place('home',cursor)+.42;cursor=place('help',cursor)+.22;cursor=place('its-me',cursor)+.30;cursor=place('inside',cursor)+.75;cursor=place('hand',cursor)+.45;cursor=place('pancakes',cursor)
D=math.ceil((cursor+1.25)*30)/30;N=round(D*R);audio=np.zeros(N);caps=[];ordered=sorted(lines.values(),key=lambda l:l['start'])
for i,l in enumerate(ordered):
    c=chunks[l['id']];a=c['audio'].copy()
    if i and l['start']<ordered[i-1]['end']+.025:raise RuntimeError('Dialogue overlaps '+l['id'])
    edge=min(round(.004*R),len(a)//2);a[:edge]*=np.linspace(0,1,edge);a[-edge:]*=np.linspace(1,0,edge);a*=min(3,.13/max(.001,float(np.sqrt(np.mean(a*a)))));at=round(l['start']*R);audio[at:at+len(a)]+=a
    for w in l['words']:caps.append({'text':re.sub('Fourteen','14',w['text']),'startMs':round(w['start']*1000),'endMs':round(w['end']*1000),'timestampMs':round(w['start']*1000),'confidence':None})
    edits.append({'line':l['id'],'source':c['source'],'sourceStart':c['sourceStart'],'sourceEnd':c['sourceEnd'],'outputStart':l['start'],'outputEnd':l['end'],'playbackRate':c['rate'],'trimBasis':'independent transcript word boundaries with surrounding handles'})
wav(P/'narration-raw.wav',audio);run(['ffmpeg','-v','error','-y','-i',str(P/'narration-raw.wav'),'-af','loudnorm=I=-16:TP=-2:LRA=8,aresample=48000','-ar',str(R),'-ac','2',str(P/'narration.wav')])
e={k:lines[k]['start'] for k in lines};e.update(swapMoment=.48,scarfStart=1.05,scarfEnd=min(lines['cars']['start']-.08,2.7),doorOpen=lines['help']['start']-.30,insideReveal=lines['inside']['words'][-1]['start']-.05,bite=lines['pancakes']['words'][-1]['end']+.10,ending=lines['pancakes']['end'])
defs=[('handshake',0,'swap-plaza','meet','One handshake','Two different people are already shaking hands when the film begins.'),('scarf',e['scarfStart'],'swap-plaza','handoff','swap bodies','The viewer in the suited body retrieves the red scarf; the young body gives it up.'),('cars',e['cars'],'swap-garage','reveal','His cars','A low three-quarter push reveals the pearl supercar, its tires, glass and lights.'),('jet',e['jet'],'swap-jet','reveal','His jet','The private jet fills the background behind the delighted suited viewer.'),('money',e['money'],'swap-office','reveal','His money','A real phone on the desk reveals the fictional enormous bank balance.'),('yours',e['yours'],'swap-office','recover','All yours','The viewer enjoys the upgrade while the phone is still visible.'),('schedule',7,'swap-office','warn','Fourteen meetings','The appointment folder lands and the phone vibrates at the start of the workday.'),('boss',e['boss'],'swap-office','wave',"I'm the boss",'The viewer points at his own chest and objects.'),('waiting',e['waiting'],'swap-office','wait',"They're all waiting",'The phone keeps demanding attention; he spots the exit.'),('home',e['home'],'swap-porch','approach','You sneak out','A hard cut takes the suited viewer to his familiar front door.'),('help',e['help'],'swap-porch','meet','Can I help','Mum opens the door and gives the unfamiliar man a polite questioning look.'),('its-me',e['its-me'],'swap-porch','wave',"Mum, it's me",'He hopefully points at himself; the unfamiliar body and voice explain her doubt.'),('point',e['inside'],'swap-porch','reveal',"My son's",'Mum indicates the kitchen while the visitor waits.'),('inside',e['insideReveal'],'swap-kitchen','reveal','already inside','Reveal Miko without the scarf, seated with a pancake plate and fork.'),('hand',e['hand'],'swap-kitchen','handoff',"Deal's off",'The viewer offers a clear empty hand; the former billionaire keeps both hands occupied.'),('pancakes',e['pancakes'],'swap-kitchen','recover','Keep it','The former billionaire replies, takes one bite and refuses the offered handshake.'),('reaction',e['ending'],'swap-kitchen','recover','pancakes','Hold the unanswered handshake and contented pancake eater for the final reaction.')]
shots=[]
for i,(sid,at,set_name,action,anchor,desc) in enumerate(defs):
    start=round(at*30)/30;end=round(defs[i+1][1]*30)/30 if i+1<len(defs) else D
    if end<=start:raise RuntimeError('Empty or reversed shot '+sid)
    shots.append(dict(id=sid,start=start,duration=end-start,set=set_name,action=action,anchor=anchor,description=desc))
plan=dict(id=SLUG,title='What If You Swapped Bodies With a Billionaire?',width=1080,height=1920,fps=30,duration=D,events=e,lines=ordered,shots=shots,openingPlaybackRate=rate,luxuryMontageComplete=lines['yours']['end'])
for name,data in [('timeline',plan),('captions',caps),('transcript-source',{'sourceTake':1,'words':[w for l in ordered for w in l['words']]}),('audio-edit',edits)]: (B/f'{name}.json').write_text(json.dumps(data,indent=2)+'\n')
(B/'narration.txt').write_text('\n\n'.join(l['text'] for l in ordered)+'\n')
episode=json.loads((B/'episode.json').read_text());episode.update(renderer='hyperframes',world='body-swap',hook='none',pixelArt='rpg',closingFade=False,title=plan['title'],premise='A handshake swaps the viewer into a billionaire body, but returning home reveals the billionaire has settled into the viewer\'s old life.',fiction=True,duration=D,fps=30,aspectRatio='9:16',shadowLeadSeconds=0,cast=['miko','billionaire','mum'],audio={'narration':f'episodes/{SLUG}/narration.wav','music':f'episodes/{SLUG}/music.wav','effects':f'episodes/{SLUG}/effects.wav','narrationOffset':0,'narrationTail':1.25,'narrationTrimStart':0,'pauses':[]},scenes=[{**{k:s[k] for k in ['id','set','action','start','duration','anchor']},'label':s['description'],'timeOfDay':'evening'} for s in shots]);(B/'episode.json').write_text(json.dumps(episode,indent=2)+'\n')

source=pcm(ROOT/spec['music']['source'])
if len(source)<N:
    cross=round(1.2*R);source=np.concatenate([source[:-cross],source[-cross:]*np.linspace(1,0,cross)+source[:cross]*np.linspace(0,1,cross),source[cross:]])
wav(P/'music-source-edit.wav',source[:N])
music=spec['music'];fade_in=music.get('fadeInSeconds',.025);fade_out=music.get('fadeSeconds',1.5)
if music.get('normalization')=='constant-gain':
    # One gain for the entire track preserves its own dynamics; no speech ducking.
    import subprocess
    run(['ffmpeg','-v','error','-y','-i',str(ROOT/music['source']),'-af',f'aresample=48000,atrim=end_sample={N}','-ac','2','-c:a','pcm_s16le',str(P/'music-source-edit.wav')])
    measured=subprocess.run(['ffmpeg','-hide_banner','-i',str(P/'music-source-edit.wav'),'-af','loudnorm=I=-26:TP=-6:LRA=7:print_format=json','-f','null','-'],capture_output=True,check=True).stderr.decode()
    stats=json.JSONDecoder().raw_decode(measured[measured.rfind('{'):])[0];gain_db=music['lufs']-float(stats['input_i'])
    gain_db=min(gain_db,-6-float(stats['input_tp']))
    level_filter=f'volume={gain_db:.8f}dB'
    (B/'music-gain.json').write_text(json.dumps({'mode':'constant-gain','gainDb':gain_db,'sourceIntegratedLufs':float(stats['input_i']),'sourceTruePeakDbfs':float(stats['input_tp']),'targetIntegratedLufs':music['lufs'],'ducking':False,'edgeTaperSeconds':{'in':fade_in,'out':fade_out}},indent=2)+'\n')
else:level_filter=f'loudnorm=I={music["lufs"]}:TP=-6:LRA=7'
run(['ffmpeg','-v','error','-y','-i',str(P/'music-source-edit.wav'),'-af',f'{level_filter},aresample=48000,afade=t=in:d={fade_in},afade=t=out:st={D-fade_out}:d={fade_out}:curve=qsin','-ar',str(R),'-ac','2',str(P/'music.wav')])
library=Path('/Users/robert/Downloads/1000+UR.FASTEDITOR SFX/1000+UR.FASTEDITOR SFX');fxdir=P/'sfx';fxdir.mkdir(exist_ok=True)
sources={'swap':'450 cinematic sound effects/mix/universfield-magic-244951.mp3','snap':'450 cinematic sound effects/mix/snaping-42970.mp3','swoosh':'450 cinematic sound effects/mix/Fast whip.wav','jet':'450 cinematic sound effects/Transition Sound Effects/Whoosh- jet pass- cripsly.mp3','money':'450 cinematic sound effects/mix/freesound_community-cha-ching-7053.mp3','folder':'450 cinematic sound effects/mix/freesound_community-object-slide-on-table-65701.mp3','phone':'230 mixed sound effcts/Notifikasi iphone.mp3','door':'230 mixed sound effcts/Minecraft Door (Open and Close) - Sound Effect (HD).mp3','tap':'450 cinematic sound effects/Clicks/Click_02.wav','bite':'336 SFX/memes/Cartoon Bite Sound Effect.mp3','plate':'450 cinematic sound effects/mix/giridharani-knife-drag-on-wood-soft-scrape-asmr-428875.mp3'}
ledger=[];files={};fx=np.zeros(N);events=[]
for key,rel in sources.items():
    src=library/rel
    if not src.exists():raise RuntimeError('Missing selected SFX '+str(src))
    dest=fxdir/(key+src.suffix.lower());shutil.copyfile(src,dest);files[key]=dest;ledger.append({'id':key,'source':str(src),'localFile':str(dest.relative_to(ROOT)),'sha256':hashlib.sha256(dest.read_bytes()).hexdigest(),'provider':'Robert-provided local SFX library','licenseDocument':None})
def put(key,at,gain,length,offset=0):
    a=pcm(files[key])[round(offset*R):round((offset+length)*R)]
    if not len(a):raise RuntimeError('Empty SFX selection '+key)
    rms=float(np.sqrt(np.mean(a*a)));a*=min(5,.055/max(.001,rms))*gain;edge=min(round(.018*R),len(a)//2);a[:edge]*=np.linspace(0,1,edge);a[-edge:]*=np.linspace(1,0,edge);n=round(at*R);end=min(N,n+len(a));fx[n:end]+=a[:end-n];events.append(dict(id=key,start=at,duration=(end-n)/R,gain=gain,sourceOffset=offset))
put('snap',0,.8,.2);put('swap',e['swapMoment'],.75,.85);put('swoosh',e['scarfStart'],.25,.30)
put('swoosh',e['cars'],.55,.40);put('snap',e['cars']+.30,.30,.13);put('jet',e['jet'],.50,.9);put('money',e['money'],.50,.85)
put('folder',7.18,.80,.42);put('tap',7.48,.55,.15)
for at in [7.60,e['boss']+.42,e['waiting']+.3]:put('phone',at,.28,.48)
put('swoosh',e['home'],.35,.35);put('tap',e['help']-.58,.48,.12);put('tap',e['help']-.34,.48,.12);put('door',e['doorOpen'],.38,.52)
put('swoosh',e['inside'],.28,.26);put('plate',e['hand']+.1,.30,.32);put('bite',e['bite'],.48,.45)
wav(P/'effects-raw.wav',fx);run(['ffmpeg','-v','error','-y','-i',str(P/'effects-raw.wav'),'-i',str(P/'narration.wav'),'-filter_complex',f'[0:a][1:a]sidechaincompress=threshold=.10:ratio=2.8:attack=2:release=80,apad=whole_len={N},atrim=end_sample={N}[o]','-map','[o]','-ar',str(R),'-ac','2',str(P/'effects.wav')])
run(['ffmpeg','-v','error','-y','-i',str(P/'narration.wav'),'-i',str(P/'music.wav'),'-i',str(P/'effects.wav'),'-filter_complex','[0:a][1:a][2:a]amix=inputs=3:normalize=0,alimiter=limit=0.86:level=false:latency=true[o]','-map','[o]','-ar',str(R),'-ac','2',str(P/'delivery-mix.wav')])
(B/'assets/sfx-ledger.json').write_text(json.dumps(ledger,indent=2)+'\n');(B/'audio-events.json').write_text(json.dumps(events,indent=2)+'\n');(B/'audio-sources.json').write_text(json.dumps({'voices':spec['voices'],'music':spec['music'],'sfx':'assets/sfx-ledger.json','openingPlaybackRate':rate,'globalNarrationSpeed':1,'audioAuditioned':False},indent=2)+'\n')
print(json.dumps({'duration':D,'openingEnd':lines['yours']['end'],'openingRate':rate,'events':e,'words':len(caps),'shots':len(shots)},indent=2))
