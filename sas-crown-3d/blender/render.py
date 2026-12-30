import sys;sys.path.insert(0,'b')
import os
if os.environ.get('CROWN'):from crown import *;PLAN={k:'crown' for k in EYES}
else:from rooms import *
def setup(w,h,spp):
    s=bpy.context.scene;s.render.engine='CYCLES';c=s.cycles;c.device='CPU';c.samples=spp;c.use_adaptive_sampling=True;c.adaptive_threshold=.03;c.use_denoising=True;c.denoiser='OPENIMAGEDENOISE'
    c.max_bounces=7;c.diffuse_bounces=4;c.glossy_bounces=3;c.transmission_bounces=6;c.sample_clamp_indirect=6;c.caustics_reflective=c.caustics_refractive=False;c.blur_glossy=1;c.use_light_tree=True
    s.render.resolution_x=w;s.render.resolution_y=h;s.render.film_transparent=True;s.view_settings.view_transform='Raw'
    s.render.use_persistent_data=True
    wd=bpy.data.worlds.new('w');s.world=wd;wd.use_nodes=True;n=wd.node_tree.nodes;l=wd.node_tree.links;bg=n.get('Background')
    tc=n.new('ShaderNodeTexCoord');sp=n.new('ShaderNodeSeparateXYZ');cr=n.new('ShaderNodeValToRGB');l.new(tc.outputs['Generated'],sp.inputs[0]);mr=n.new('ShaderNodeMapRange');mr.inputs[1].default_value=-1;l.new(sp.outputs[2],mr.inputs[0]);l.new(mr.outputs[0],cr.inputs[0]);l.new(cr.outputs[0],bg.inputs[0])
    e=cr.color_ramp.elements;e[0].position=.49;e[0].color=(.16,.19,.12,1);e[1].position=.51;e[1].color=(1,1,1,1);return s,bg
def lights(s,bg,mode):
    lamp=mode!='sky'
    for m in bpy.data.materials:
        b=m.node_tree.nodes.get('Principled BSDF')
        if b and 'emit0' not in m:m['emit0']=b.inputs['Emission Strength'].default_value
        if b:b.inputs['Emission Strength'].default_value=m['emit0'] if lamp else 0
    bg.inputs[1].default_value=0 if mode=='lamp' else 1.6
def cam(eye,pano=True,look=None,fov=80):
    c=bpy.data.cameras.new('c');o=bpy.data.objects.new('c',c);bpy.context.scene.collection.objects.link(o);bpy.context.scene.camera=o
    x,z,h,d=eye;o.location=P(x,z,h)
    if pano:c.type='PANO';c.panorama_type='EQUIRECTANGULAR';o.rotation_euler=(math.pi/2,0,0) # centre looks to -z of the plan
    else:o.rotation_euler=(P(d[0],d[1],0)+Vector((0,0,-.05))).to_track_quat('-Z','Y').to_euler();c.angle=math.radians(fov)
    return o
if __name__=='__main__':
    import time
    k=sys.argv[1];build(PLAN[k]);s,bg=setup(int(sys.argv[4]) if len(sys.argv)>4 else 960,int(sys.argv[4])*9//16 if len(sys.argv)>4 else 540,int(sys.argv[2]));lights(s,bg,'both');cam(EYES[k],False,fov=88)
    s.view_settings.view_transform='AgX';s.view_settings.exposure=float(sys.argv[3]) if len(sys.argv)>3 else 0;s.render.film_transparent=False
    s.render.filepath=f'{W}/out/{k}.png';t=time.time();bpy.ops.render.render(write_still=True);print('T',time.time()-t,sum(len(o.data.polygons) for o in bpy.data.objects if o.type=='MESH'))
