"""Render the four-boss dhal used on the scout's back. Run blender -b -P dhal.py"""
import bpy as b, math as m, os
b.ops.wm.read_factory_settings(use_empty=True)
s=b.context.scene
s.render.engine='CYCLES'
s.cycles.samples=20
s.cycles.use_denoising=False
s.render.resolution_x=s.render.resolution_y=768
s.render.resolution_percentage=100
s.world=b.data.worlds.new("sky")
s.world.color=(.32,.36,.4)
def metal(name,c,w):
 a=b.data.materials.new(name)
 a.use_nodes=True
 n=a.node_tree.nodes
 p=n.get("Principled BSDF")
 p.inputs['Base Color'].default_value=(*c,1)
 p.inputs['Metallic'].default_value=w
 p.inputs['Roughness'].default_value=.38
 t=n.new("ShaderNodeTexNoise")
 t.inputs['Scale'].default_value=130
 u=n.new("ShaderNodeBump")
 u.inputs['Strength'].default_value=.24
 u.inputs['Distance'].default_value=.012
 a.node_tree.links.new(t.outputs[0],u.inputs['Height'])
 a.node_tree.links.new(u.outputs[0],p.inputs['Normal'])
 return a
gold=metal("Brass",(.76,.41,.115),.77)
iron=metal("Blued steel",(.055,.065,.072),.65)
def orb(x,y,z,r,h,a=gold):
 b.ops.mesh.primitive_uv_sphere_add(segments=32,ring_count=16,location=(x,y,z))
 o=b.context.object
 o.scale=(r,r,h)
 o.data.materials.append(a)
 for p in o.data.polygons:p.use_smooth=True
def ring(x,y,z,r,t):
 b.ops.mesh.primitive_torus_add(major_segments=96,major_radius=r,minor_radius=t,location=(x,y,z))
 b.context.object.data.materials.append(gold)
orb(0,0,0,1.06,.28,iron)
for r in [.985,.94,.81,.79,.21,.18]:
 ring(0,0,.28*m.sqrt(1-(r/1.06)**2),r,.018 if r>.98 else .007)
for n,r,size,z in [(64,.87,.024,.165),(20,.14,.017,.28),(4,.48,.137,.25)]:
 for i in range(n):
  a=m.tau*(i+.5)/n
  x,y=r*m.cos(a),r*m.sin(a)
  orb(x,y,z,size,size*.8)
  if n==4:
   ring(x,y,z,.155,.017)
   ring(x,y,z,.18,.006)
for i in range(16):
 a=m.tau*i/16
 orb(.087*m.cos(a),.087*m.sin(a),.285,.021,.009)
 b.context.object.scale.x=.064
 b.context.object.rotation_euler.z=a
orb(0,0,.29,.046,.035)
for x,y,e in [(-2,3,450),(3,-1,180)]:
 b.ops.object.light_add(type='AREA',location=(x,y,3))
 b.context.object.data.energy=e
 b.context.object.data.size=2
b.ops.object.camera_add(location=(0,0,5))
s.camera=b.context.object
s.camera.data.type='ORTHO'
s.camera.data.ortho_scale=2
s.render.filepath=os.path.abspath("dhal.png")
b.ops.render.render(write_still=True)
