"""Inspect the encoded film, every decoded frame and the prepared audio."""
from pathlib import Path
import hashlib
import json
import re
import subprocess
import numpy as np

ROOT = Path(__file__).resolve().parents[1]
B = ROOT / 'episodes/beer-feels-good'
P = ROOT / 'public/episodes/beer-feels-good'
VIDEO = ROOT / 'renders/beer-feels-good/beer-feels-good-v1.mp4'


def main():
    episode=json.loads((B/'episode.json').read_text())
    expected=round(episode['duration']*episode['fps'])
    probe=json.loads(subprocess.check_output(['ffprobe','-v','error','-show_streams','-show_format','-of','json',str(VIDEO)]))
    stream=next(s for s in probe['streams'] if s['codec_type']=='video')
    assert [stream['width'],stream['height']]==[1080,1920]
    assert stream['r_frame_rate']=='60/1'
    assert int(stream['nb_frames'])==expected
    assert stream['pix_fmt']=='yuv420p'
    assert abs(float(stream['duration'])-episode['duration'])<.03
    assert any(s['codec_type']=='audio' for s in probe['streams'])

    process=subprocess.Popen(['ffmpeg','-v','error','-i',str(VIDEO),'-vf','scale=144:256','-f','rawvideo','-pix_fmt','rgb24','-'],stdout=subprocess.PIPE,stderr=subprocess.PIPE)
    size=144*256*3
    frame=0;damaged=[];uniform=[];means=[];maximum_black=0
    while True:
        data=process.stdout.read(size)
        if not data:break
        assert len(data)==size
        picture=np.frombuffer(data,np.uint8).reshape(256,144,3)
        black=float(np.mean(np.max(picture,axis=2)<5))
        maximum_black=max(maximum_black,black)
        if black>.03:damaged.append({'frame':frame,'blackFraction':black})
        if float(np.std(picture.astype(np.float32)))<2.5:uniform.append(frame)
        means.append(float(np.mean(picture)))
        frame+=1
    error=process.stderr.read().decode(errors='replace');code=process.wait()
    assert code==0,error
    assert frame==expected
    assert not damaged,damaged[:12]
    assert not uniform,uniform[:12]

    audio=subprocess.run(['ffmpeg','-hide_banner','-i',str(VIDEO),'-af','loudnorm=I=-16:TP=-1.5:LRA=8:print_format=json','-f','null','-'],capture_output=True,text=True)
    loudness=json.loads(re.findall(r'\{[^{}]*"input_i"[^{}]*\}',audio.stderr,re.S)[-1])
    assert float(loudness['input_tp'])<=-1.0,loudness
    words=json.loads((B/'transcript-source.json').read_text())['words']
    script=(B/'narration.txt').read_text().split()
    normal=lambda x:re.sub('[^a-z0-9]','',x.lower())
    assert [normal(w['text']) for w in words]==[normal(w) for w in script]
    assert all(w['end']>w['start']>=0 for w in words)
    assert words[-1]['end']<=episode['duration']
    layout=json.loads((B/'assets/miko-layout.json').read_text())
    assets={k:{'frameCount':v['frameCount'],'clipping':v['clipping'],'minimumTopMargin':v['minimumTopMargin'],'minimumBottomMargin':v['minimumBottomMargin']} for k,v in layout['animations'].items()}
    assert all(not a['clipping'] for a in assets.values())
    result={'status':'pass','file':str(VIDEO.relative_to(ROOT)),'sha256':hashlib.sha256(VIDEO.read_bytes()).hexdigest(),'picture':{'width':1080,'height':1920,'fps':60,'frames':frame,'duration':float(stream['duration']),'pixelFormat':stream['pix_fmt'],'colourSpace':stream.get('color_space')},'audio':{'integratedLufs':float(loudness['input_i']),'truePeakDbtp':float(loudness['input_tp']),'loudnessRange':float(loudness['input_lra']),'listened':False},'frameScan':{'decodedFrames':frame,'blackCaptureThreshold':.03,'maximumNearBlackFraction':maximum_black,'damagedCaptureFrames':damaged,'uniformFrames':uniform,'method':'Every decoded frame at 144×256. This dark-colour design contains no near-black full-frame blocks; those would indicate a damaged browser capture.'},'captionWords':len(words),'nativeActions':assets,'userApproved':False}
    (B/'export-review-v1.json').write_text(json.dumps(result,indent=2)+'\n')
    print(json.dumps(result,indent=2))


if __name__=='__main__':main()
