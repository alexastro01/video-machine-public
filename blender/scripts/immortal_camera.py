"""Reusable stylised1839 sliding-box camera, based on museum collection references."""
import bpy,math,json
from pathlib import Path
from mathutils import Vector
ROOT=Path('/Users/robert/Documents/ChatGPT/video-machine');OUT=ROOT/'blender/immortal';PUB=ROOT/'public/episodes/immortal/models';OUT.mkdir(parents=True,exist_ok=True);PUB.mkdir(parents=True,exist_ok=True)
bpy.ops.object.select_all(action='SELECT');bpy.ops.object.delete(use_global=False)
def mat(name,color,metal=0):
 m=bpy.data.materials.new(name);m.diffuse_color=(*color,1);m.use_nodes=True;p=m.node_tree.nodes.get('Principled BSDF');p.inputs['Base Color'].default_value=(*color,1);p.inputs['Metallic'].default_value=metal;p.inputs['Roughness'].default_value=.65;return m
wood=mat('MAT_WarmMahogany',(.34,.18,.075));edge=mat('MAT_WoodEdge',(.51,.31,.14));brass=mat('MAT_AgedBrass',(.53,.41,.18),.7);dark=mat('MAT_LensGlass',(.012,.035,.04),.3);black=mat('MAT_GroundGlass',(.065,.09,.095));screw=mat('MAT_Iron',(.14,.17,.17),.6)
def cube(name,loc,scale,material):
 bpy.ops.mesh.primitive_cube_add(size=1,location=loc);o=bpy.context.object;o.name=name;o.dimensions=scale;bpy.ops.object.transform_apply(location=False,rotation=False,scale=True);o.data.materials.append(material);be=o.modifiers.new('Subtle_Edge','BEVEL');be.width=.012;be.segments=2;o.modifiers.new('Normals','WEIGHTED_NORMAL');return o
def cyl(name,loc,r,depth,material,axis='Z'):
 bpy.ops.mesh.primitive_cylinder_add(vertices=32,radius=r,depth=depth,location=loc);o=bpy.context.object;o.name=name;o.data.materials.append(material)
 if axis=='Y':o.rotation_euler.x=math.pi/2
 return o
def beam(name,a,b,width,material):
 a,b=Vector(a),Vector(b);o=cube(name,(a+b)/2,(width,width,(b-a).length),material);o.rotation_euler=(b-a).to_track_quat('Z','Y').to_euler();return o
# BlenderZ-up, exported asglTFY-up. Lens faces toward -Y, which becomes+Z inThree.js.
cube('GEO_OuterSlidingBox',(0,0,1.7),(1.12,.75,.85),wood)
inner=cube('GEO_InnerSlidingBox',(0,.49,1.7),(.98,.52,.73),edge)
cube('GEO_RearGroundGlass',(0,.765,1.7),(.84,.018,.60),black)
for x in [-.51,.51]:cube('GEO_FocusingRail',(x,.18,1.29),(.055,1.38,.05),edge)
cyl('GEO_BrassLensBarrel',(0,-.5,1.71),.17,.31,brass,'Y');cyl('GEO_LensFrontRim',(0,-.67,1.71),.195,.045,brass,'Y');cyl('GEO_DarkOpticalGlass',(0,-.7,1.71),.143,.012,dark,'Y')
for x in [-.46,.46]:
 for z in [1.37,2.03]:cyl('GEO_Fastener',(x,-.382,z),.017,.018,screw,'Y')
cube('GEO_TripodHead',(0,.15,1.22),(.65,.6,.09),edge)
for i in range(3):
 ang=i*math.tau/3;beam('GEO_TripodLeg',(math.sin(ang)*.12,.15+math.cos(ang)*.12,1.22),(math.sin(ang)*.58,.15+math.cos(ang)*.58,.025),.075,wood)
# A short mechanical focus move is retained in theblend; the edit uses deterministic transforms.
inner.location.y=.44;inner.keyframe_insert(data_path='location',frame=1);inner.location.y=.54;inner.keyframe_insert(data_path='location',frame=40)
for obj in bpy.context.scene.objects:obj.select_set(True)
bpy.ops.export_scene.gltf(filepath=str(PUB/'camera1839.glb'),export_format='GLB',use_selection=True,export_animations=False)
# A compact inspection stage stays out of the export.
def area(name,loc,color,power,size):
 bpy.ops.object.light_add(type='AREA',location=loc);o=bpy.context.object;o.name=name;o.data.energy=power;o.data.color=color;o.data.shape='DISK';o.data.size=size;o.rotation_euler=(Vector((0,0,1.1))-o.location).to_track_quat('-Z','Y').to_euler()
area('LGT_Key_Main',(-3,-4,6),(1,.78,.52),650,4);area('LGT_Fill_Soft',(4,-2,3),(.53,.72,1),250,3);area('LGT_Rim_Back',(1,3,4),(1,.83,.55),450,2)
cube('GEO_InspectionFloor',(0,0,-.04),(20,20,.05),mat('MAT_Floor',(.075,.11,.13)))
bpy.ops.object.camera_add(location=(3,-5,3));cam=bpy.context.object;cam.name='CAM_PropInspection';cam.rotation_euler=(Vector((0,0,1.1))-cam.location).to_track_quat('-Z','Y').to_euler();cam.data.type='ORTHO';cam.data.ortho_scale=3.4;bpy.context.scene.camera=cam
scene=bpy.context.scene;scene.render.engine='CYCLES';scene.cycles.samples=24;scene.render.resolution_x=1024;scene.render.resolution_y=1024;scene.render.resolution_percentage=100;scene.render.filepath=str(OUT/'camera1839-review.png');scene.world.color=(.08,.08,.08);scene.frame_set(1)
bpy.ops.wm.save_as_mainfile(filepath=str(OUT/'camera1839.blend'));bpy.ops.render.render(write_still=True)
(OUT/'provenance.json').write_text(json.dumps({'asset':'Stylised1839sliding-boxcamera','geometry':'Originalproceduralmodel','references':['https://collection.sciencemuseumgroup.org.uk/objects/co15025/daguerreotype-camera-with-plate-holder-made-by-alphonse-giroux','https://collections.eastman.org/objects/83025/giroux-daguerreotype-camera'],'notes':'Referenceinspiredapproximation,notareconstruction. Slidingwoodenboxes,brasslens,nolateraccordionbellows. Originalgeometryonly,noexternalmesh.'},indent=2)+'\n')
