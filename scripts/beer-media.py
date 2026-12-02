"""Prepare the selected continuous voice, exact-take captions and local sound."""
from pathlib import Path
import hashlib
import json
import math
import re
import shutil
import subprocess
import numpy as np

ROOT = Path(__file__).resolve().parents[1]
B = ROOT / 'episodes/beer-feels-good'
P = ROOT / 'public/episodes/beer-feels-good'
R, FPS = 48000, 60


def run(args, data=None):
    result = subprocess.run(args, input=data, capture_output=True)
    if result.returncode:
        raise RuntimeError(result.stderr.decode(errors='replace')[-4000:])
    return result.stdout


def save(name, value):
    (B/name).write_text(json.dumps(value, indent=2)+'\n')


def normal(text):
    return re.sub('[^a-z0-9]', '', text.lower())


def pcm(file, channels=1):
    result = np.frombuffer(run(['ffmpeg','-v','error','-i',str(file),'-f','f32le','-ar',str(R),'-ac',str(channels),'-']),'<f4').copy()
    return result.reshape(-1, channels) if channels > 1 else result


def write_float(file, data, stereo=False):
    data = np.asarray(data,dtype='<f4')
    channels = 2 if stereo else 1
    run(['ffmpeg','-v','error','-y','-f','f32le','-ar',str(R),'-ac',str(channels),'-i','-', '-c:a','pcm_f32le',str(file)],data.tobytes())


def main():
    source = P/'source-take-1.mp3'
    expected = (B/'narration.txt').read_text().split()
    independent = json.loads((B/'transcript-independent-take-1.json').read_text())['words']
    assert [normal(w['word']) for w in independent] == [normal(w) for w in expected]
    forced = json.loads((B/'transcript-aligned.json').read_text())['words']
    scribe_file = B/'transcript-scribe-take-1.json'
    if not scribe_file.exists():
        shutil.copy2(B/'transcript-source.json',scribe_file)
    scribe = json.loads(scribe_file.read_text())['words']
    assert len(forced) == len(scribe) == len(expected)
    raw = pcm(source)
    active = np.flatnonzero(np.abs(raw) > .00001)
    trim = min(.12, max(0, float(active[0])/R-.04))
    voice = raw[round(trim*R):]
    duration = math.ceil((len(voice)/R+.15)*FPS)/FPS
    assert 30 <= duration <= 60
    count = round(duration*R)
    words, adjustments = [], []
    for i,(text,aligned) in enumerate(zip(expected,forced)):
        assert normal(aligned['text']) == normal(text)
        a,z = aligned['start'],aligned['end']
        if z <= a:
            a = scribe[i]['start']
            z = min(scribe[i]['end'],forced[i+1]['start'] if i+1<len(forced) else len(raw)/R)
            assert z > a
            adjustments.append({'wordIndex':i,'text':text,'forced':[aligned['start'],aligned['end']],'used':[a,z],'basis':'Zero-duration forced-alignment word; use its Scribe onset and bound its end by the next aligned onset. The preceding caption ends before this word. Independent transcription confirms the word.'})
        words.append({'text':text,'start':max(0,a-trim),'end':max(.001,z-trim)})
    for i,w in enumerate(words[:-1]):
        w['end'] = min(w['end'],words[i+1]['start'])
        assert w['end'] > w['start']
    assert words[-1]['end'] < duration
    save('alignment-adjustments.json',adjustments)
    save('transcript-source.json',{'sourceTake':1,'sourceSha256':hashlib.sha256(source.read_bytes()).hexdigest(),'alignment':'Whisper small.en forced alignment of a script independently transcribed with OpenAI whisper-1, with documented Scribe fallbacks for zero-duration words. Only measured leading silence was shortened; no internal cuts or speed changes.','sourceTrimStart':trim,'words':words})

    captions, chunk = [], []
    for w in words:
        chunk.append(w)
        if len(chunk)==2 or re.search(r'[.!?:]$',w['text']):
            captions.append({'text':' '.join(x['text'] for x in chunk),'startMs':round(chunk[0]['start']*1000),'endMs':round(chunk[-1]['end']*1000),'timestampMs':round(chunk[0]['start']*1000),'confidence':None})
            chunk=[]
    if chunk:
        captions.append({'text':' '.join(x['text'] for x in chunk),'startMs':round(chunk[0]['start']*1000),'endMs':round(chunk[-1]['end']*1000),'timestampMs':round(chunk[0]['start']*1000),'confidence':None})
    save('captions.json',captions)
    def anchor(phrase):
        query=[normal(x) for x in phrase.split()]
        positions=[i for i in range(len(words)-len(query)+1) if [normal(x['text']) for x in words[i:i+len(query)]]==query]
        assert len(positions)==1,(phrase,positions)
        return words[positions[0]]['start']
    events={
        'hook':0,'mugCut':.48,'sip':.72,'blood':anchor('Alcohol travels'),'signals':anchor('It strengthens'),
        'boost':anchor('calming signals'),'dampen':anchor('turns down'),'calm':anchor('Your worries'),
        'inhibitions':anchor('Your inhibitions'),'reward':anchor('Alcohol also'),
        'dopamine':anchor('including dopamine'),'learn':anchor('Your brain starts'),
        'again':anchor("let's do that again"),'cost':anchor('But the same'),
        'slow':anchor('slow your reactions'),'judgment':anchor('weaken your judgment'),
        'wears':anchor('And as alcohol'),'sleep':anchor('broken sleep'),
        'anxiety':anchor('or anxiety'),'recap':anchor('The buzz'),
        'confidence':anchor('So your confidence'),'up':anchor('go up'),
        'balance':anchor('while your coordination'),'down':anchor('goes down'),
        'brainArrival':anchor('brain. It'), 'loosen':anchor('loosen.'),
        'activation':anchor('activates reward'), 'dopamineName':anchor('dopamine.'),
        'reactions':anchor('reactions'), 'judgmentWord':anchor('judgment.'),
        'off':anchor('off,'), 'temporary':anchor('temporary'),
        'confident':anchor('confidence'),
        'lift':anchor('up...'), 'land':words[-1]['start'],
        'end':duration,
    }
    definitions=[('hook','Why does beer make you feel good?','toast','beer-bar'),('blood','Alcohol travels','reveal','beer-lab'),('signals','It strengthens','reveal','beer-lab'),('calm','Your worries','recover','beer-bar'),('reward','Alcohol also','reveal','beer-lab'),('learn','Your brain starts','reveal','beer-lab'),('cost','But the same','warn','beer-bar'),('wears','And as alcohol','warn','beer-lab'),('sleep','broken sleep','warn','beer-lab'),('recap','The buzz','reveal','beer-lab'),('confidence','So your confidence','stand','beer-bar'),('balance','while your coordination','recover','beer-bar')]
    shots=[]
    for i,(name,phrase,action,set_name) in enumerate(definitions):
        start=0 if i==0 else round(events[name]*FPS)/FPS
        end=round(events[definitions[i+1][0]]*FPS)/FPS if i+1<len(definitions) else duration
        shots.append({'id':name,'start':start,'duration':end-start,'action':action,'anchor':phrase,'set':set_name,'label':name,'timeOfDay':'evening'})
    save('edit.json',{'version':2,'fps':FPS,'duration':duration,'events':events,'shots':shots,'captionY':1450,'deliveryGainDb':2,'style':'flat cartoon Miko and rounded science diagrams on dark violet','spokenWords':len(words),'selectedTake':1})
    episode=json.loads((B/'episode.json').read_text())
    episode.update(renderer='remotion',world='beer-motion',hook='none',closingFade=False,fiction=False,fps=FPS,duration=duration,cast=['miko'],premise='A short science explainer follows alcohol into the brain, shows acute changes in signalling and reward, then contrasts confidence with impaired coordination.',audio={'narration':'episodes/beer-feels-good/narration.wav','music':'episodes/beer-feels-good/music.wav','effects':'episodes/beer-feels-good/effects.wav','narrationOffset':0,'narrationTrimStart':trim,'narrationTail':duration-words[-1]['end'],'pauses':[]},scenes=shots)
    save('episode.json',episode)

    padded=np.zeros(count,dtype=np.float32);padded[:len(voice)]=voice
    write_float(P/'narration-raw.wav',padded)
    run(['ffmpeg','-v','error','-y','-i',str(P/'narration-raw.wav'),'-af','loudnorm=I=-16:TP=-3:LRA=8,aresample=48000','-ac','2','-c:a','pcm_s24le',str(P/'narration.wav')])
    save('audio-edits.json',[{'source':'public/episodes/beer-feels-good/source-take-1.mp3','sourceStart':trim,'sourceEnd':len(raw)/R,'outputStart':0,'outputEnd':len(voice)/R,'speed':1,'basis':'Only measured leading silence, with a 40ms handle and a 120ms maximum trim. Entire continuous performance and source tail retained.'}])

    # Copy the existing local library selections, retaining their original provenance.
    ledger=json.loads((ROOT/'episodes/start-the-task/assets/sfx-ledger.json').read_text())
    selected=[x for x in ledger if x['id'] in ['tap','pop','swipe']]
    selected.append({'id':'bubble','source':'/Users/robert/Downloads/1000+UR.FASTEDITOR SFX/1000+UR.FASTEDITOR SFX/336 SFX/MIX/bubble-pop-293342.mp3','provider':'Robert local SFX library','licenseDocument':None})
    selected.append({'id':'glass','source':'/Users/robert/Downloads/1000+UR.FASTEDITOR SFX/1000+UR.FASTEDITOR SFX/336 SFX/MIX/Glittering Clink 02.wav','provider':'Robert local SFX library','licenseDocument':None})
    sounds={}
    for row in selected:
        origin=Path(row['source'])
        file=P/'sfx'/(row['id']+origin.suffix)
        file.parent.mkdir(exist_ok=True)
        shutil.copy2(origin,file)
        row['file']=str(file.relative_to(ROOT));row['sha256']=hashlib.sha256(file.read_bytes()).hexdigest()
        sounds[row['id']]=pcm(file)
    save('assets/sfx-ledger.json',selected)
    effects=np.zeros(count,dtype=np.float32);cues=[]
    def cue(name,t,seconds,key,peak):
        a=sounds[key][:round(seconds*R)].copy();start=round(max(0,t)*R);a=a[:count-start]
        if not len(a):return
        a*=peak/max(.001,float(np.max(np.abs(a))))
        edge=min(round(.008*R),len(a)//2);a[:edge]*=np.linspace(0,1,edge);a[-edge:]*=np.linspace(1,0,edge)
        effects[start:start+len(a)]+=a
        cues.append({'id':name,'start':max(0,t),'duration':len(a)/R,'sound':key,'peakGain':peak})
    for i in range(3):cue('opening-bubble-'+str(i),.05+i*.17,.16,'bubble',.026)
    cue('mug-match-cut',events['mugCut'],.15,'tap',.018)
    cue('molecule-enters-vessel',events['blood'],.34,'swipe',.04)
    cue('molecule-reaches-brain',events['brainArrival'],.22,'pop',.033)
    cue('calming-channel-strengthens',events['boost'],.22,'pop',.032)
    cue('activating-channel-dims',events['dampen'],.26,'swipe',.03)
    cue('worry-thought-releases',events['calm']+.23,.35,'swipe',.032)
    cue('inhibition-latch-opens',events['loosen'],.2,'tap',.028)
    cue('reward-network-reveal',events['reward'],.32,'swipe',.035)
    for i in range(3):cue('reward-pulse-'+str(i),events['dopamineName']+i*.28,.15,'pop',.023)
    cue('learned-return-path',events['again'],.3,'swipe',.027)
    cue('ruler-falls',events['slow'],.26,'swipe',.027)
    cue('fingers-close-late',events['reactions']+.13,.16,'tap',.032)
    cue('judgment-warning',events['judgmentWord'],.18,'pop',.026)
    cue('calm-wears-off',events['wears'],.36,'swipe',.031)
    cue('sleep-break',events['sleep']+.17,.16,'tap',.026)
    cue('anxiety-thought',events['anxiety']+.12,.2,'pop',.029)
    cue('brain-recomposes',events['recap'],.32,'swipe',.027)
    cue('confidence-rises',events['lift'],.25,'swipe',.024)
    cue('mug-drifts',events['land']-.53,.26,'swipe',.026)
    cue('mug-lands-beside-coaster',events['land'],.22,'tap',.045)
    cue('glass-rim-at-contact',events['land'],.24,'glass',.022)
    peak=float(np.max(np.abs(effects)))
    if peak>.16:effects*=.16/peak
    write_float(P/'effects-mono.wav',effects)
    run(['ffmpeg','-v','error','-y','-i',str(P/'effects-mono.wav'),'-af','pan=stereo|c0=c0|c1=c0','-c:a','pcm_s24le',str(P/'effects.wav')])
    save('motion-audio-cues.json',cues)

    music=pcm(P/'source-music.mp3',2)
    assert len(music)>=round(34*R),'The chosen score must contain its active middle section.'
    # The generated opening has long decays and the tail fades early. Reuse its
    # measured active 12-second core with short overlapping joins instead.
    offset=round(21.5*R)
    core=music[offset:offset+round(12*R)]
    overlap=round(.24*R)
    music=core.copy()
    joins=[]
    while len(music)<count:
        joins.append((len(music)-overlap)/R)
        weight=np.linspace(0,1,overlap)[:,None]
        join=music[-overlap:]*(1-weight)+core[:overlap]*weight
        music=np.concatenate([music[:-overlap],join,core[overlap:]],axis=0)
    music=music[:count]
    rms=float(np.sqrt(np.mean(music**2)))
    music*=min(.03/max(.00001,rms),.16/max(.001,float(np.max(np.abs(music)))))
    # Preserve the source's complete ending; add only a short controlled final edge.
    edge=round(.34*R);music[-edge:]*=np.linspace(1,0,edge)[:,None]
    write_float(P/'music.wav',music,True)
    save('assets/music-selection.json',{'source':'public/episodes/beer-feels-good/source-music.mp3','sourceOffset':offset/R,'coreDuration':12,'loopCrossfade':.24,'joinTimes':joins,'duration':duration,'rmsBeforeGain':rms,'targetRms':.03,'fixedGain':True,'finalEdge':.34,'selectionReason':'The generated opening has long quiet decays and the original ending fades early. Its active middle section supplies a continuous bed.','minimumInteriorHalfSecondRms':min(float(np.sqrt(np.mean(music[i:i+R//2]**2))) for i in range(0,count-R,R//4))})
    save('plan.json',{'title':episode['title'],'duration':duration,'fps':FPS,'frames':round(duration*FPS),'selectedNarrationTake':1,'narrationSpeed':1,'reference':'output/rea/how-does-ketamine-work/reverse-engineering.html','characterStyle':'New OpenAI flat cartoon Miko, as requested in the follow-up','tools':['Blender 5.2','Remotion','OpenAI Image API and native GIF API','ElevenLabs MCP'],'userApproval':False})
    print(json.dumps({'duration':duration,'frames':round(duration*FPS),'words':len(words),'trimStart':trim,'alignmentFallbacks':len(adjustments),'events':events},indent=2))


if __name__=='__main__':main()
