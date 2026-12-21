"""Original demo products. Run Blender in background with -- camera|bottle output.png"""
import bpy as b
import math as m
import sys
from mathutils import Vector

b.ops.wm.read_factory_settings(use_empty=True)
s=b.context.scene
s.render.engine='CYCLES'
s.cycles.samples=18
s.cycles.use_denoising=True
try:
    p=b.context.preferences.addons['cycles'].preferences
    p.compute_device_type='CUDA'
    p.get_devices()
    for d in p.devices:
        d.use=d.type=='CUDA'
    if any(d.use for d in p.devices):
        s.cycles.device='GPU'
except (KeyError,TypeError):
    pass
s.render.resolution_x=s.render.resolution_y=1280
s.render.resolution_percentage=100
s.render.film_transparent=True
s.render.image_settings.color_mode='RGBA'
s.view_settings.look='AgX - Medium High Contrast'
s.world=b.data.worlds.new("White room")
s.world.color=(.53,.58,.63)

def material(name,c,metal=0,r=.34,texture=0):
    a=b.data.materials.new(name)
    a.use_nodes=True
    tree=a.node_tree
    node=tree.nodes.get('Principled BSDF')
    node.inputs['Base Color'].default_value=(*c,1)
    node.inputs['Roughness'].default_value=r
    node.inputs['Metallic'].default_value=metal
    if texture:
        noise=tree.nodes.new('ShaderNodeTexNoise')
        noise.inputs['Scale'].default_value=texture
        bump=tree.nodes.new('ShaderNodeBump')
        bump.inputs['Strength'].default_value=.44
        bump.inputs['Distance'].default_value=.026
        tree.links.new(noise.outputs[0],bump.inputs['Height'])
        tree.links.new(bump.outputs[0],node.inputs['Normal'])
    return a

def finish(o,mat,r):
    o.data.materials.append(mat)
    if r:
        mod=o.modifiers.new('Edges','BEVEL')
        mod.width=r
        mod.segments=9
        mod.harden_normals=True
        o.modifiers.new('Normals','WEIGHTED_NORMAL')
    return o

def box(pos,dims,mat,r=.04):
    b.ops.mesh.primitive_cube_add(size=1,location=pos)
    o=b.context.object
    o.dimensions=dims
    b.ops.object.transform_apply(location=False,rotation=False,scale=True)
    finish(o,mat,r)

def cylinder(pos,r,h,mat,vertical=False,edge=.012):
    b.ops.mesh.primitive_cylinder_add(vertices=128,radius=r,depth=h,location=pos,rotation=(0 if vertical else m.pi/2,0,0))
    finish(b.context.object,mat,edge)

def label(pos,text,size,mat):
    b.ops.object.text_add(location=pos,rotation=(m.pi/2,0,0))
    o=b.context.object
    o.data.body=text
    o.data.size=size
    o.data.align_x=o.data.align_y='CENTER'
    o.data.extrude=.002
    o.data.materials.append(mat)

al=material('Silver',(.7,.72,.71),.87,.28,330)
black=material('Ebonite',(.014,.018,.026),.35,.31)
graphite=material('Machined',(.1,.104,.113),.84,.24)
pearl=material('Porcelain',(.99,.91,.72),.04,.3)
ivory=material('Linen',(.9,.8,.63),.04,.55,130)
labelink=material('Ink',(.017,.05,.04),0,.5)
lens=material('Optics',(.02,.055,.12),.68,.105)
iris=material('Deep',(.004,.005,.01),.5,.16)
orange=material('Signal',(.92,.055,.004),.22)
kind=sys.argv[-2]
if kind=='camera':
    box((0,0,0),(3.8,1.2,2.42),al,.235)
    box((0,0,-.19),(3.82,1.218,1.7),ivory,.144)
    box((-1.48,-.608,-.19),(.55,.26,1.65),pearl,.121)
    box((0,0,1.198),(3.46,1.02,.048),graphite,.023)
    for x,r in [(-1.18,.386),(-.34,.28),(1.12,.416)]:
        cylinder((x,0,1.32),r,.22,graphite,True)
        cylinder((x,0,1.445),r-.033,.04,al,True)
        for j in range(44):
            a=j*m.tau/44
            cylinder((x+r*m.cos(a),r*m.sin(a),1.32),.013,.17,al,True,.002)
    cylinder((-1.18,0,1.471),.247,.055,orange,True)
    box((-1.024,-.611,.88),(1.02,.07,.303),black,.034)
    box((-1.024,-.654,.88),(.93,.03,.226),pearl,.014)
    for i in range(22):
        box((-1.465+i*.042,-.675,.88),(.008,.007,.201),al,.003)
    box((1.28,-.605,.875),(.65,.101,.39),black)
    box((1.28,-.666,.875),(.49,.046,.28),lens)
    label((.027,-.613,.88),'T I D E',.196,black)
    x,z=.17,-.17
    for y,r,h,mat in [(.669,1.02,.15,black),(.754,.967,.111,al),(.915,.916,.35,graphite),
                       (1.061,.912,.043,al),(1.12,.886,.11,black),(1.179,.82,.016,graphite),
                       (1.19,.8,.015,black),(1.2,.623,.011,al),(1.214,.602,.012,iris),
                       (1.231,.505,.018,lens),(1.247,.415,.014,black),(1.259,.399,.015,iris)]:
        cylinder((x,-y,z),r,h,mat)
    for j in range(106):
        a=j*m.tau/106
        cylinder((x+.915*m.cos(a),-.94,z+.915*m.sin(a)),.014,.192,black,False,.004)
    b.ops.mesh.primitive_uv_sphere_add(segments=96,ring_count=64,location=(x,-1.26,z))
    o=b.context.object
    o.scale=(.35,.104,.35)
    finish(o,lens,0)
    cylinder((-.913,-.65,.354),.096,.07,orange)
    for j in range(24):
        a=j*m.tau/24
        cylinder((x+.715*m.cos(a),-1.202,z+.715*m.sin(a)),.013,.008,pearl,False,.002)
    camera=(4.5,-10,3.8)
else:
    jade=material('Celadon',(.18,.59,.43),.08,.31,240)
    base=material('Pine',(.012,.089,.074),.18,.24)
    gold=material('Champagne',(.85,.58,.26),.87,.22)
    box((0,0,-.51),(2.22,1.412,2.87),jade,.36)
    cylinder((0,0,.9),.515,.201,gold,True)
    cylinder((0,0,1.02),.476,.124,base,True)
    cylinder((0,0,1.522),.762,.91,base,True,.061)
    cylinder((0,0,1.109),.766,.044,gold,True)
    for i in range(108):
        a=m.tau*i/108
        cylinder((.761*m.cos(a),.761*m.sin(a),1.535),.012,.744,base,True,.008)
    label((0,-.709,.173),'T I D E',.377,labelink)
    label((0,-.709,-.321),'B O T A N I C A',.139,labelink)
    label((0,-.709,-.561),'N o.   0 8',.126,labelink)
    label((0,-.709,-1.314),'E A U   D E   P A R F U M',.088,labelink)
    box((0,-.71,-.047),(1.202,.007,.008),gold,.001)
    camera=(3.9,-10,2.89)

def aim(o):
    o.rotation_euler=(-Vector(o.location)).to_track_quat('-Z','Y').to_euler()
for pos,power,color,size in [((-4,-5,7),915,(1,.9,.78),5),((4,-2,3),370,(.82,.91,1),2.5),((3,4,4),1000,(1,.86,.64),3),((-3,-4,-3),175,(.95,.94,1),3)]:
    b.ops.object.light_add(type='AREA',location=pos)
    o=b.context.object
    aim(o)
    o.data.energy=power
    o.data.color=color
    o.data.size=size
b.ops.object.camera_add(location=camera)
s.camera=b.context.object
aim(s.camera)
s.camera.data.type='ORTHO'
s.camera.data.ortho_scale=4.64
s.render.filepath=sys.argv[-1]
b.ops.render.render(write_still=True)
