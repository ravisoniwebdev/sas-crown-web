import sys;sys.path.insert(0,'b')
from render import *
import os,json,numpy as np,time
plan=sys.argv[1];RES=int(sys.argv[2]);SPP=int(sys.argv[3])
build(plan);s,bg=setup(64,64,SPP);sc=s
dg=bpy.context.evaluated_depsgraph_get();NM={}
for o in list(bpy.data.objects):
    if o.type!='MESH':continue
    if o.modifiers:
        m=bpy.data.meshes.new_from_object(o.evaluated_get(dg),preserve_all_data_layers=True,depsgraph=dg);o.modifiers.clear();o.data=m
    n=len(o.data.polygons)
    if n>5000 and 'plant' not in o:
        q=o.modifiers.new('d','DECIMATE');q.ratio=max(.02,1800/n);bpy.context.view_layer.update();dg=bpy.context.evaluated_depsgraph_get();m=bpy.data.meshes.new_from_object(o.evaluated_get(dg),preserve_all_data_layers=True,depsgraph=dg);o.modifiers.clear();o.data=m
door=(6.96,-6.3) if os.environ.get('CROWN') else (-5.75,-3.7)
def attr(o):
    me=o.data;k=o.get('kind',1);vs=[v.co for v in me.vertices]
    c=me.color_attributes.new('Col','BYTE_COLOR','POINT') if 'Col' not in me.color_attributes else me.color_attributes['Col']
    x=(min(v.x for v in vs)+max(v.x for v in vs))/2;z=-(min(v.y for v in vs)+max(v.y for v in vs))/2;d=min(1,math.hypot(x-door[0],z-door[1])/20)
    for i in range(len(vs)):
        dd=min(1,math.hypot(vs[i].x-door[0],-vs[i].y-door[1])/20) if k!=1 else d
        c.data[i].color_srgb=(dd,k,0,1)
stat=[];pl=[]
for o in list(bpy.data.objects):
    if o.type!='MESH' or 'ceil' in o:continue
    attr(o);(pl if 'plant' in o else stat).append(o)
    while len(o.data.uv_layers)>1:o.data.uv_layers.remove(o.data.uv_layers[1])
    if len(o.data.uv_layers):o.data.uv_layers[0].name='UVMap'
    else:o.data.uv_layers.new(name='UVMap')
def join(l,n):
    bpy.ops.object.select_all(action='DESELECT')
    for o in l:o.select_set(True)
    bpy.context.view_layer.objects.active=l[0];bpy.ops.object.join();l[0].name=n;return l[0]
A=join(stat,'static');B=join(pl,'plants');print('tris',sum(len(p.vertices)-2 for p in A.data.polygons),sum(len(p.vertices)-2 for p in B.data.polygons))
A.data.uv_layers.new(name='LM');A.data.uv_layers.active_index=1
bpy.ops.object.select_all(action='DESELECT');A.select_set(True);bpy.context.view_layer.objects.active=A
bpy.ops.object.mode_set(mode='EDIT');bpy.ops.mesh.select_all(action='SELECT');bpy.ops.uv.smart_project(angle_limit=math.radians(66),island_margin=.0012,area_weight=0,scale_to_bounds=False);bpy.ops.object.mode_set(mode='OBJECT')
A.data.uv_layers.active_index=1
im=bpy.data.images.new('lm',RES,RES,float_buffer=True)
for m in A.data.materials:
    n=m.node_tree.nodes.new('ShaderNodeTexImage');n.image=im;m.node_tree.nodes.active=n
MT={}
for m in MATS.values():
    b=m.node_tree.nodes['Principled BSDF'].inputs;MT[m.name]=dict(c=[round(x,4) for x in b['Base Color'].default_value[:3]],r=round(b['Roughness'].default_value,2),m=b['Metallic'].default_value,e=b['Emission Strength'].default_value,ec=[round(x,3) for x in b['Emission Color'].default_value[:3]],t=(b['Base Color'].links[0].from_node.image.name.split('.')[0] if b['Base Color'].is_linked else 0),g=b['Transmission Weight'].default_value)
json.dump(MT,open(f'out/mats_{plan}.json','w'))
s.render.bake.margin=6;s.render.bake.use_pass_color=False
out={}
for mode in('lamp','sky'):
    lights(s,bg,mode);t=time.time();bpy.ops.object.bake(type='DIFFUSE',pass_filter={'DIRECT','INDIRECT'},use_clear=True,margin=6)
    a=np.zeros(RES*RES*4,np.float32);im.pixels.foreach_get(a);out[mode]=a.reshape(RES,RES,4)[::-1,:,:3].copy();print('BAKE',plan,mode,round(time.time()-t),out[mode].mean((0,1)))
np.savez(f'out/lm_{plan}.npz',**out)
A.data.uv_layers.active_index=0
bpy.ops.object.select_all(action='DESELECT');A.select_set(True);B.select_set(True)
for m in MATS.values():
    for n in list(m.node_tree.nodes):
        if n.type in('TEX_IMAGE','BUMP'):m.node_tree.nodes.remove(n)
bpy.ops.export_scene.gltf(filepath=f'{W}/out/{plan}.glb',use_selection=True,export_vertex_color='ACTIVE',export_all_vertex_colors=False,export_active_vertex_color_when_no_material=True,export_materials='EXPORT',export_yup=True)
