# render light groups raw to one multilayer EXR, then denoise each group on its own: a third of the memory
import sys;sys.path.insert(0,'b')
import os,time
os.environ['CROWN']='1'
k,mode=sys.argv[1],sys.argv[2];W0,SPP=int(sys.argv[3]),int(sys.argv[4])
raw_=f'/home/claude/w/out/exrc/{k}_raw.exr'
if mode=='r':
    from render import *
    build('crown');s,bg=setup(W0,W0//2,SPP);lights(s,bg,'both');cam(EYES[k][:4]);s.cycles.use_denoising=False;s.render.use_persistent_data=False
    s.render.use_border=True;s.render.use_crop_to_border=True;s.render.border_min_x=0;s.render.border_max_x=1;s.render.border_min_y=(90-64)/180;s.render.border_max_y=(90+56)/180
    vl=s.view_layers[0]
    for g in('lamp','sky','sun'):vl.lightgroups.add(name=g)
    for o in bpy.data.objects:o.lightgroup='lamp'
    sl=bpy.data.lights.new('sun','SUN');sl.energy=5;sl.angle=math.radians(.9);so=bpy.data.objects.new('sun',sl);bpy.context.scene.collection.objects.link(so);so.rotation_euler=P(-.88,.42,.25).to_track_quat('Z','Y').to_euler();so.lightgroup='sun'
    s.world.lightgroup='sky';vl.cycles.denoising_store_passes=True
    f=s.render.image_settings
    if hasattr(f,'media_type'):f.media_type='MULTI_LAYER_IMAGE'
    f.file_format='OPEN_EXR_MULTILAYER';f.color_depth='16';f.exr_codec='ZIP';s.render.filepath=raw_;s.render.use_file_extension=False
    t=time.time();bpy.ops.render.render(write_still=True);print('PANO',k,round(time.time()-t),flush=True)
else:
    import OpenEXR,numpy as np,cv2,pyoidn
    c={q:v for p in OpenEXR.File(raw_,separate_channels=True).parts for q,v in p.channels.items()}
    if mode=='l':print(list(c));sys.exit()
    def get(n,ch):return np.ascontiguousarray(np.dstack([c[next(q for q in c if q.endswith(f'{n}.{x}'))].pixels for x in ch]).astype(np.float32))
    al,no=np.clip(get('Denoising Albedo','RGB'),0,1),np.clip(get('Denoising Normal','XYZ'),-1,1)
    for g in('lamp','sky','sun'):
        a=get('Combined_'+g,'RGB');d=pyoidn.denoise(a,albedo=al,normal=no,hdr=True);OpenEXR.File({'type':OpenEXR.scanlineimage,'compression':OpenEXR.ZIP_COMPRESSION},{'RGB':d.astype(np.float16)}).write(f'out/exrc/{k}_{g}im.exr')
    A=np.clip(c[next(q for q in c if q.endswith('.A') and 'ombined' in q or q=='A')].pixels.astype(np.float32),0,1);cv2.imwrite(f'out/exrc/{k}_aim.png',(A*255+.5).astype(np.uint8));os.remove(raw_);print('DN',k,a.shape)
