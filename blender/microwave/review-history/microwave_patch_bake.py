"""Apply the final two framing corrections to the saved animation."""
import bpy,math
from pathlib import Path
S=bpy.context.scene;W=bpy.data.objects['Miko native exploration'];E=bpy.data.objects['Miko four clean poses'];cam=S.camera
for f in range(117,141):
 S.frame_set(f+1);W.location.x=21;W.location.y=-1.15;W.rotation_euler.z=math.atan2(cam.location.x-W.location.x,-(cam.location.y-W.location.y));W.keyframe_insert('location',frame=f+1);W.keyframe_insert('rotation_euler',frame=f+1)
for f in range(881,944):
 if f/30-27.166666666666668<=2.2:continue
 S.frame_set(f+1);E.hide_render=True;E.hide_viewport=True;E.keyframe_insert('hide_render',frame=f+1);E.keyframe_insert('hide_viewport',frame=f+1)
R=bpy.data.objects['Miko native turntable balance']
for f in range(1077,1263):
 S.frame_set(f+1);a=(f/30-38.5333)*.42;R.location.x=20-1.55*math.cos(a);R.location.y=-1.55*math.sin(a);R.rotation_euler.z=math.atan2(cam.location.x-R.location.x,-(cam.location.y-R.location.y));R.keyframe_insert('location',frame=f+1);R.keyframe_insert('rotation_euler',frame=f+1)
for f in range(623,697):
 S.frame_set(f+1);E.location.x=21;E.location.y=.6;E.rotation_euler.z=math.atan2(cam.location.x-E.location.x,-(cam.location.y-E.location.y));E.keyframe_insert('location',frame=f+1);E.keyframe_insert('rotation_euler',frame=f+1)
S.frame_set(1);bpy.ops.wm.save_as_mainfile(filepath=bpy.data.filepath)
print('Patched dive placement and removed Miko from the ice macro angle.')
