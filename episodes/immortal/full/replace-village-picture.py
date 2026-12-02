from pathlib import Path
import json,subprocess,shutil
root=Path(__file__).resolve().parents[3];B=root/'episodes/immortal';d=json.loads((B/'full/door-patch.json').read_text());a,z=d['startFrame'],d['endFrameExclusive'];old=root/'renders/immortal/earlier/immortal-full-v1-before-door-fix.mp4';patch=root/d['picturePatchFile'];out=root/'renders/immortal/immortal-full-v1-patched.mp4';final=root/'renders/immortal/immortal-full-v1.mp4'
probe=json.loads(subprocess.check_output(['ffprobe','-v','error','-select_streams','v:0','-count_frames','-show_entries','stream=nb_read_frames','-of','json',str(patch)]))
n=int(probe['streams'][0]['nb_read_frames'])
if n!=z-a:raise RuntimeError(f'Patch must have{z-a}frames, got{n}')
f=f'[0:v]split=2[oa][oc];[oa]trim=start_frame=0:end_frame={a},setpts=PTS-STARTPTS[pre];[1:v]trim=start_frame=0:end_frame={z-a},setpts=PTS-STARTPTS[fix];[oc]trim=start_frame={z},setpts=PTS-STARTPTS[post];[pre][fix][post]concat=n=3:v=1:a=0[v]'
cmd=['ffmpeg','-v','error','-y','-i',str(old),'-i',str(patch),'-filter_complex',f,'-map','[v]','-map','0:a:0','-c:v','libx264','-preset','fast','-crf','14','-pix_fmt','yuv420p','-r','30','-color_primaries','bt709','-color_trc','bt709','-colorspace','bt709','-color_range','tv','-c:a','copy','-movflags','+faststart',str(out)]
subprocess.run(cmd,check=True)
# Original full-length audio packets are copied unchanged; only the picture edit is replaced.
shutil.move(out,final);print({'replacedFrames':n,'startFrame':a,'endFrameExclusive':z,'audio':'original full-length AAC copied without re-encoding','output':str(final)})
