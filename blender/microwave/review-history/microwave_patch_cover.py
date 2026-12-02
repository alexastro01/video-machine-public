import bpy,json,math
from pathlib import Path
S=bpy.context.scene;o=bpy.data.objects['Miko native exploration'];mp=next(n for n in o.data.materials[0].node_tree.nodes if n.type=='MAPPING');m=json.loads(Path('output/imagegen/miko-guitar-explore-v1/explore-atlas.json').read_text());c=m['crop']
for f in range(141,227):
 S.frame_set(f+1);u=f/30-4.7;idx=min(11,int(max(0,u-.65)*10));col=idx%m['columns'];row=idx//m['columns'];mp.inputs['Location'].default_value=((col*m['cellWidth']+c['x'])/m['width'],1-(row*m['cellHeight']+c['y']+c['height'])/m['height'],0);mp.inputs['Location'].keyframe_insert('default_value',frame=f+1)
 gap=(c['y']+c['height']-1-m['cells'][idx]['bottom'])/c['height'];o.location.z=2.065-gap*.75;o.keyframe_insert('location',frame=f+1);o.hide_render=u<.65;o.hide_viewport=u<.65;o.keyframe_insert('hide_render',frame=f+1);o.keyframe_insert('hide_viewport',frame=f+1)
S.frame_set(1);bpy.ops.wm.save_as_mainfile(filepath=bpy.data.filepath)
print('Miko appears only after the moving panel clears his silhouette.')
