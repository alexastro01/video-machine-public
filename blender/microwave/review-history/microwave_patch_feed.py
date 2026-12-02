import bpy
S=bpy.context.scene;o=bpy.data.objects['Wave packet through waveguide']
for f in range(227,296):
 S.frame_set(f+1);o.location.y=-.30;o.keyframe_insert('location',frame=f+1)
S.frame_set(1);bpy.ops.wm.save_as_mainfile(filepath=bpy.data.filepath)
print('Saved the explanatory waveguide tracer on the front cutaway plane.')
