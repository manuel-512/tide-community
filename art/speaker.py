"""Build the original TIDE Pocket speaker from Blender primitives.
blender -b --factory-startup -P art/speaker.py -- /absolute/path/speaker.png
"""
import bpy as b
import math as m
import sys
from mathutils import Vector
b.ops.wm.read_factory_settings(use_empty=True)
scene = b.context.scene
scene.render.engine = "CYCLES"
scene.cycles.samples = 24
scene.cycles.use_denoising = True
try:
    pref = b.context.preferences.addons["cycles"].preferences
    pref.compute_device_type = "CUDA"
    pref.get_devices()
    for gpu in pref.devices:
        gpu.use = gpu.type == "CUDA"
    if any(gpu.use for gpu in pref.devices):
        scene.cycles.device = "GPU"
except (KeyError, TypeError):
    pass
scene.render.resolution_x = scene.render.resolution_y = 1280
scene.render.resolution_percentage = 100
scene.render.film_transparent = True
scene.render.image_settings.color_mode = "RGBA"
scene.view_settings.view_transform = "AgX"
scene.view_settings.look = "AgX - Medium High Contrast"
scene.world = b.data.worlds.new("Studio")
scene.world.color = (.43,.46,.55)
def mat(name, color, metal=0, rough=.38, texture=0):
    s = b.data.materials.new(name)
    s.use_nodes = True
    tree = s.node_tree
    p = tree.nodes.get("Principled BSDF")
    p.inputs['Base Color'].default_value = (*color,1)
    p.inputs['Roughness'].default_value = rough
    p.inputs['Metallic'].default_value = metal
    if texture:
        tex = tree.nodes.new('ShaderNodeTexNoise')
        tex.inputs['Scale'].default_value=texture
        bump = tree.nodes.new('ShaderNodeBump')
        bump.inputs['Strength'].default_value=.27
        bump.inputs['Distance'].default_value=.014
        tree.links.new(tex.outputs['Fac'],bump.inputs['Height'])
        tree.links.new(bump.outputs[0],p.inputs['Normal'])
    return s
orange=mat("Tangerine",(.95,.112,.006),.1,.32,310)
edge=mat("Band",(.59,.043,.001),.15,.4)
ember=mat("Orange mesh",(1,.153,.009),.24,.31,225)
black=mat("Graphite",(.009,.011,.016),.2,.3)
dark=mat("Port",(.075,.006,.0006),.15,.44)
cream=mat("Ivory",(.98,.94,.75),.13)
steel=mat("Aluminium",(.63,.67,.72),.94,.28)
def finish(o,s,r):
    o.data.materials.append(s)
    if r:
        bevel=o.modifiers.new('Radius','BEVEL')
        bevel.width=r
        bevel.segments=9
        bevel.harden_normals=True
        o.modifiers.new("Normals","WEIGHTED_NORMAL")
    return o
def box(pos,dims,s,r=0):
    b.ops.mesh.primitive_cube_add(size=1,location=pos)
    o=b.context.object
    o.dimensions=dims
    b.ops.object.transform_apply(location=False,rotation=False,scale=True)
    return finish(o,s,r)
def disc(pos,r,h,s,axis='z',rad=.012):
    rot={'z':(0,0,0),'y':(m.pi/2,0,0),'x':(0,m.pi/2,0)}[axis]
    b.ops.mesh.primitive_cylinder_add(vertices=96,radius=r,depth=h,location=pos,rotation=rot)
    return finish(b.context.object,s,rad)
def label(pos,body,size,s):
    b.ops.object.text_add(location=pos,rotation=(m.pi/2,0,0))
    o=b.context.object
    o.data.body=body
    o.data.size=size
    o.data.align_x='CENTER'
    o.data.align_y='CENTER'
    o.data.extrude=.003
    o.data.bevel_depth=.001
    o.data.materials.append(s)
box((0,0,0),(3.42,1.64,3.06),orange,.427)
box((0,-.169,0),(3.429,1.02,3.062),edge,.421)
box((0,-.35,0),(3.43,.989,3.062),ember,.421)
# Recessed grille, two rings of vertices per perforation.
verts=[]; faces=[]; slots=[]
for j in range(-20,21):
    for i in range(-21,22):
        x=(i+.5*(j%2))*.066
        z=j*.05716
        if m.hypot(max(0,abs(x)-1.16),max(0,abs(z)-.94))>.235:continue
        if abs(x)<.54 and abs(z+.68)<.24:continue
        k=len(verts)
        for r,y in [(.025,-.8455),(.0188,-.846)]:
            for a in range(12):
                theta=a*m.pi/6
                verts.append((x+r*m.cos(theta),y,z+r*m.sin(theta)))
        for a in range(12):
            c=(a+1)%12
            faces.append((k+a,k+c,k+c+12,k+a+12));slots.append(0)
        faces.append(tuple(range(k+12,k+24)));slots.append(1)
mesh=b.data.meshes.new("Perforations");mesh.from_pydata(verts,[],faces)
mesh.materials.append(edge);mesh.materials.append(dark)
mesh.polygons.foreach_set("material_index",slots)
scene.collection.objects.link(b.data.objects.new("Mesh",mesh))
box((0,-.866,-.68),(1.04,.093,.41),orange,.045)
label((.005,-.915,-.674),"TIDE.",.325,cream)
# Knurled volume dial and raised controls.
disc((.76,0,1.537),.369,.055,dark)
disc((.76,0,1.638),.334,.18,black)
for i in range(64):
    t=i*m.pi/32
    box((.76+.334*m.cos(t),.334*m.sin(t),1.64),(.012,.012,.132),black).rotation_euler.z=t
disc((.76,0,1.734),.319,.022,steel)
disc((.76,0,1.748),.281,.014,black)
box((.76,-.19,1.758),(.024,.15,.012),cream,.005)
for i,x in enumerate([-.98,-.49,0]):
    disc((x,0,1.56),.172,.088,edge)
    disc((x,0,1.596),.163,.054,orange)
    box((x,0,1.626),(.148,.027,.01),cream)
    if i==1:box((x,0,1.627),(.027,.148,.01),cream)
    if i==2:disc((x,0,1.629),.056,.008,cream,rad=0)
for z in [.94,-.94]:
    disc((1.717,0,z),.092,.027,edge,'x')
    disc((1.73,0,z),.055,.024,steel,'x')
box((1.723,0,0),(.054,.35,1.31),edge,.026)
for z in [-.39,-.13,.13,.39]:
    disc((1.757,0,z),.045,.016,cream,'x')
for x in [-.98,.98]:box((x,.01,-1.546),(.616,.826,.09),black,.043)
def aim(o):
    o.rotation_euler=(-Vector(o.location)).to_track_quat('-Z','Y').to_euler()
for loc,power,color,size in [((-4,-4,6),770,(1,.9,.8),4.5),((5,-2,4),420,(.8,.9,1),3),((1,3,4),870,(1,.79,.54),3),((-3,-4,-1),145,(1,.56,.3),3)]:
    b.ops.object.light_add(type='AREA',location=loc)
    o=b.context.object;aim(o)
    o.data.energy=power;o.data.size=size;o.data.color=color
b.ops.object.camera_add(location=(5.1,-9.7,4.7))
scene.camera=b.context.object
aim(scene.camera)
scene.camera.data.type='ORTHO'
scene.camera.data.ortho_scale=4.34
scene.render.filepath=sys.argv[-1]
b.ops.render.render(write_still=True)
