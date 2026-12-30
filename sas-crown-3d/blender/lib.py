import bpy,bmesh,math,random,os
from mathutils import Vector,Matrix
W=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
R=random.Random(5)
MATS={}
def reset():
    bpy.ops.wm.read_factory_settings(use_empty=True);MATS.clear()
def mat(name,col=(.8,.8,.8),rough=.5,metal=0,tex=None,scale=1,emit=0,ecol=None,bump=None,sheen=0,coat=0,alpha=1,trans=0,group=None,uv='box',rot=0):
    if name in MATS:return MATS[name]
    m=bpy.data.materials.new(name);m.use_nodes=True;n=m.node_tree.nodes;l=m.node_tree.links;b=n.get('Principled BSDF')
    c=tuple(((x/255)**2.2 if max(col)>1.01 else x) for x in col[:3])+(1,)
    I=b.inputs;I['Base Color'].default_value=c;I['Roughness'].default_value=rough;I['Metallic'].default_value=metal
    if sheen:I['Sheen Weight'].default_value=sheen
    if coat:I['Coat Weight'].default_value=coat;I['Coat Roughness'].default_value=.08
    if trans:I['Transmission Weight'].default_value=trans
    if tex:
        t=n.new('ShaderNodeTexImage');t.image=bpy.data.images.load(f'{W}/t/{tex}.jpg',check_existing=True);l.new(t.outputs[0],I['Base Color'])
        if emit:l.new(t.outputs[0],I['Emission Color'])
    if emit:
        I['Emission Strength'].default_value=emit
        if not tex:I['Emission Color'].default_value=tuple(ecol or c[:3])+(1,)
    if bump:
        t=n.new('ShaderNodeTexImage');t.image=bpy.data.images.load(f'{W}/t/boucle.jpg',check_existing=True);t.image.colorspace_settings.name='Non-Color'
        co=n.new('ShaderNodeTexCoord');mp=n.new('ShaderNodeMapping');mp.inputs['Scale'].default_value=(bump[0],)*3;l.new(co.outputs['Object'],mp.inputs[0]);t.projection='BOX';t.projection_blend=.3;l.new(mp.outputs[0],t.inputs[0])
        bp=n.new('ShaderNodeBump');bp.inputs['Strength'].default_value=bump[1];bp.inputs['Distance'].default_value=.01;l.new(t.outputs[0],bp.inputs['Height']);l.new(bp.outputs[0],I['Normal'])
    m['scale']=scale;m['uv']=uv;m['rot']=rot;MATS[name]=m;return m
def P(x,z,h):return Vector((x,-z,h))
def finish(bm,name,m,smooth=True,kind=1,uvfit=False,at=None):
    me=bpy.data.meshes.new(name);bmesh.ops.recalc_face_normals(bm,faces=bm.faces)
    bm.normal_update();fl=[]
    if name=='cushion':
        c=sum((v.co for v in bm.verts),Vector())/len(bm.verts);fl=[f for f in bm.faces if f.normal.dot(f.calc_center_median()-c)<0]
    elif name in('duvet','throw') and sum(f.normal.z*f.calc_area() for f in bm.faces)<0:fl=bm.faces[:]
    elif name=='curtain' and sum(f.normal.dot(f.calc_center_median()*Vector((1,1,0))) for f in bm.faces)>0:fl=bm.faces[:]
    if fl:bmesh.ops.reverse_faces(bm,faces=fl);bm.normal_update()
    uv=bm.loops.layers.uv.verify();s=m['scale'] if 'scale' in m else 1;ro=m['rot'] if 'rot' in m else 0
    if uvfit:
        xs=[v.co for v in bm.verts];mn=[min(c[i] for c in xs) for i in range(3)];mx=[max(c[i] for c in xs) for i in range(3)]
        ext=[mx[i]-mn[i] for i in range(3)];ax=ext.index(min(ext));a,b=[(1,2),(0,2),(0,1)][ax]
        for f in bm.faces:
            for l in f.loops:l[uv].uv=((l.vert.co[a]-mn[a])/ext[a],(l.vert.co[b]-mn[b])/ext[b])
    else:
        c,sn=math.cos(ro),math.sin(ro)
        for f in bm.faces:
            nn=f.normal;ax=max(range(3),key=lambda i:abs(nn[i]))
            for l in f.loops:
                p=l.vert.co;u,v=[(p.y,p.z),(p.x,p.z),(p.x,p.y)][ax];l[uv].uv=((u*c-v*sn)/s,(u*sn+v*c)/s)
    bm.to_mesh(me);bm.free();me.materials.append(m)
    if smooth:
        for p in me.polygons:p.use_smooth=True
    o=bpy.data.objects.new(name,me);bpy.context.scene.collection.objects.link(o);o['kind']=kind
    if smooth:
        me.set_sharp_from_angle(angle=math.radians(38))
    return o
def box(x0,x1,z0,z1,h0,h1,m,bev=0,name='box',seg=2,kind=1,rot=0,uvfit=False):
    bm=bmesh.new();bmesh.ops.create_cube(bm,size=1)
    cx,cz,ch=(x0+x1)/2,(z0+z1)/2,(h0+h1)/2
    bmesh.ops.scale(bm,vec=(abs(x1-x0),abs(z1-z0),abs(h1-h0)),verts=bm.verts)
    if bev:bmesh.ops.bevel(bm,geom=bm.edges[:],offset=min(bev,abs(x1-x0)*.49,abs(z1-z0)*.49,abs(h1-h0)*.49),segments=seg,profile=.5,affect='EDGES')
    if rot:bmesh.ops.rotate(bm,verts=bm.verts,cent=(0,0,0),matrix=Matrix.Rotation(rot,3,'Z'))
    bmesh.ops.translate(bm,verts=bm.verts,vec=P(cx,cz,ch));return finish(bm,name,m,kind=kind,uvfit=uvfit)
def lathe(x,z,h,prof,m,seg=32,name='lathe',sx=1,sz=1,kind=1,cap=True):
    bm=bmesh.new();rings=[]
    for r,y in prof:rings.append([bm.verts.new((x+r*sx*math.cos(a*2*math.pi/seg),-z+r*sz*math.sin(a*2*math.pi/seg),h+y)) for a in range(seg)])
    for a,b in zip(rings,rings[1:]):
        for i in range(seg):bm.faces.new((a[i],a[(i+1)%seg],b[(i+1)%seg],b[i]))
    for r,k in((rings[0],0),(rings[-1],-1)):
        if cap and prof[k][0]>1e-3:bm.faces.new(r)
    bmesh.ops.remove_doubles(bm,verts=bm.verts,dist=1e-4);return finish(bm,name,m,kind=kind)
def cyl(x,z,h0,h1,r,m,r2=None,seg=32,bev=.0,**k):
    r2=r if r2 is None else r2;H=h1-h0
    pr=[(r,0),(r2,H)] if not bev else [(r-bev,0),(r,bev),(r2,H-bev),(r2-bev,H)]
    return lathe(x,z,h0,pr,m,seg,**k)
def tube(pts,r,m,seg=8,name='tube',closed=False):
    bm=bmesh.new();rs=[];pts=[P(*p) for p in pts];n=len(pts);up=None
    for i,p in enumerate(pts):
        d=(pts[(i+1)%n] if closed or i<n-1 else p)-(pts[i-1] if closed or i>0 else p);d.normalize()
        if up is None:up=Vector((0,0,1)) if abs(d.z)<.9 else Vector((1,0,0))
        s=d.cross(up).normalized();up=s.cross(d).normalized()
        rs.append([bm.verts.new(p+(s*math.cos(a*2*math.pi/seg)+up*math.sin(a*2*math.pi/seg))*r) for a in range(seg)])
    for i in range(n if closed else n-1):
        a,b=rs[i],rs[(i+1)%n]
        for k in range(seg):bm.faces.new((a[k],a[(k+1)%seg],b[(k+1)%seg],b[k]))
    if not closed:bm.faces.new(rs[0]);bm.faces.new(rs[-1])
    return finish(bm,name,m)
def rprof(r0,r1,h0,h1,b,seg=4,b2=None):
    b2=b if b2 is None else b2;p=[]
    for (cx,cy,a0,bb) in((r1-b2,h0+b2,-90,b2),(r1-b,h1-b,0,b),(r0+b,h1-b,90,b),(r0+b2,h0+b2,180,b2)):
        for i in range(seg+1):a=math.radians(a0+90*i/seg);p.append((cx+bb*math.cos(a),cy+bb*math.sin(a)))
    return p
def arc(cx,cz,r0,r1,h0,h1,a0,a1,m,b=.06,seg=48,b2=None,name='arc',kind=1):
    """rounded bar swept round a centre; angles in degrees, 0 = +x, 90 = +z"""
    bm=bmesh.new();pr=rprof(r0,r1,h0,h1,b,4,b2);full=abs(a1-a0)>=359.9;rs=[]
    N=seg
    ends=[] 
    for i in range(N if full else N+1):
        a=math.radians(a0+(a1-a0)*i/N);rs.append([bm.verts.new(P(cx+r*math.cos(a),cz+r*math.sin(a),h)) for r,h in pr])
    k=len(pr)
    for i in range(N):
        a,c=rs[i],rs[(i+1)%len(rs)]
        for j in range(k):bm.faces.new((a[j],a[(j+1)%k],c[(j+1)%k],c[j]))
    if not full:
        f=[bm.faces.new(rs[0]),bm.faces.new(rs[-1])]
        bmesh.ops.bevel(bm,geom=[e for q in f for e in q.edges],offset=b*.7,segments=3,profile=.5,affect='EDGES')
    return finish(bm,name,m,kind=kind)
def cushion(x,z,h,w,d,t,m,yaw=0,tilt=0,name='cushion',puff=.55,n=8):
    """pillow w x d, thickness t; yaw degrees, tilt from flat in degrees"""
    bm=bmesh.new();V={}
    for s in(1,-1):
        for i in range(n+1):
            for j in range(n+1):
                u,v=i/n*2-1,j/n*2-1;e=(1-abs(u)**2.6)*(1-abs(v)**2.6);pin=1-.07*(1-abs(v)**2)*abs(u)**4;pin2=1-.07*(1-abs(u)**2)*abs(v)**4
                V[s,i,j]=bm.verts.new((u*w/2*pin,v*d/2*pin2,s*t/2*(max(e,0)**puff)))
        for i in range(n):
            for j in range(n):bm.faces.new((V[s,i,j],V[s,i+1,j],V[s,i+1,j+1],V[s,i,j+1]))
    bmesh.ops.remove_doubles(bm,verts=bm.verts,dist=1e-4)
    M=Matrix.Rotation(math.radians(yaw),3,'Z')@Matrix.Rotation(math.radians(tilt),3,'X');bmesh.ops.rotate(bm,verts=bm.verts,cent=(0,0,0),matrix=M)
    bmesh.ops.translate(bm,verts=bm.verts,vec=P(x,z,h));return finish(bm,name,m)
def ribbon(pts,h0,h1,m,name='curtain',kind=1):
    bm=bmesh.new();a=[(bm.verts.new(P(x,z,h0)),bm.verts.new(P(x,z,h1))) for x,z in pts]
    for p,q in zip(a,a[1:]):bm.faces.new((p[0],q[0],q[1],p[1]))
    return finish(bm,name,m,kind=kind)
def poly(pts,h0,h1,m,name='poly',kind=0,holes=None):
    bm=bmesh.new();vs=[bm.verts.new(P(x,z,h0)) for x,z in pts];f=bm.faces.new(vs)
    if h1!=h0:
        r=bmesh.ops.extrude_face_region(bm,geom=[f]);bmesh.ops.translate(bm,verts=[v for v in r['geom'] if isinstance(v,bmesh.types.BMVert)],vec=(0,0,h1-h0))
    return finish(bm,name,m,kind=kind,smooth=False)
def outline(w,d,r,seg=10):
    p=[]
    for cx,cz,a0 in((w/2-r,d/2-r,0),(-w/2+r,d/2-r,90),(-w/2+r,-d/2+r,180),(w/2-r,-d/2+r,270)):
        for i in range(seg+1):a=math.radians(a0+90*i/seg);p.append((cx+r*math.cos(a),cz+r*math.sin(a)))
    return p
def clip(p,ax,v,keep):
    o=[];ins=lambda q:(q[ax]-v)*keep>=0
    for a,b in zip(p,p[1:]+p[:1]):
        if ins(a):o.append(a)
        if ins(a)!=ins(b):t=(v-a[ax])/(b[ax]-a[ax]);o.append(tuple(a[k]+t*(b[k]-a[k]) for k in(0,1)))
    return o
def rect(p,x0,x1,z0,z1):return clip(clip(clip(clip(p,0,x0,1),0,x1,-1),1,z0,1),1,z1,-1)
def leaf(bm,p,d,up,L,w):
    d=d.normalized();s=d.cross(up)
    if s.length<1e-3:s=Vector((1,0,0))
    s.normalize();n=s.cross(d)
    q=[p,p+d*L*.35+s*w/2+n*L*.06,p+d*L*.35-s*w/2+n*L*.06,p+d*L*.38,p+d*L*.75+s*w*.36+n*L*.02,p+d*L*.75-s*w*.36+n*L*.02,p+d*L*.75-n*L*.03,p+d*L-n*L*.12]
    v=[bm.verts.new(c) for c in q]
    for f in((0,1,3),(0,3,2),(1,4,6,3),(3,6,5,2),(4,7,6),(6,7,5)):bm.faces.new([v[i] for i in f])
def shrub(x,z,h,H,spread,n,L,m,stem,kind='branch',seed=1,trunk=.35):
    r=random.Random(seed);bm=bmesh.new()
    if kind=='tree':
        top=H*.62;tube([(x,z,h),(x+.02,z,h+top*.5),(x-.01,z+.01,h+top)],.03*H/1.6,stem)
        for i in range(n):
            a=r.random()*6.283;b=math.acos(2*r.random()-1);rr=spread*(.55+.45*r.random())
            o=Vector((math.sin(b)*math.cos(a),math.sin(b)*math.sin(a),math.cos(b)*.8))
            leaf(bm,P(x,z,h+H*.78)+o*rr,(o+Vector((r.gauss(0,.6),r.gauss(0,.6),r.gauss(-.1,.5)))),Vector((r.gauss(0,.4),r.gauss(0,.4),1)),L*(.7+.6*r.random()),L*.5)
        for i in range(9):
            a=i*.7*6.28;tube([(x,z,h+top*.9),(x+math.cos(a)*spread*.4,z+math.sin(a)*spread*.4,h+H*.75),(x+math.cos(a)*spread*.75,z+math.sin(a)*spread*.75,h+H*.82+.1*(i%3))],.011*H/1.6,stem,seg=5)
    else:
        k=max(4,int(n/26))
        for i in range(k):
            a=i/k*6.283+r.random();b=r.uniform(.12,.75)*spread;hh=H*r.uniform(.62,1);pts=[]
            for t in range(7):u=t/6;pts.append((x+math.cos(a)*b*u**1.6,z+math.sin(a)*b*u**1.6,h+hh*u))
            tube(pts,.007+.004*H,stem,seg=5)
            for j in range(int(n/k)):
                u=r.uniform(trunk,1);g=min(int(u*6),5);p=P(*pts[g]).lerp(P(*pts[g+1]),u*6-g);an=j*2.4;o=Vector((math.cos(an),math.sin(an),r.uniform(-.1,.7)))
                leaf(bm,p,o,Vector((0,0,1)),L*(.65+.6*r.random()),L*.45)
    o=finish(bm,'leaves',m);o['plant']=1;return o
IMP={}
def imp(file,want=None):
    if file not in IMP:
        a=set(bpy.data.objects);bpy.ops.import_scene.gltf(filepath=f'{W}/{file}.glb');n=[o for o in bpy.data.objects if o not in a]
        ms=[o for o in n if o.type=='MESH' and (not want or any(w in o.name for w in want))];tm=[]
        for o in ms:
            me=o.data.copy();me.transform(o.matrix_world);tm.append(me)
        for o in n:bpy.data.objects.remove(o)
        IMP[file]=tm
    return IMP[file]
def place(file,x,z,h,s=1,yaw=0,want=None,remap=None,plant=False,dec=None):
    r=[]
    for me in imp(file,want):
        d=me.copy();d.transform(Matrix.Translation(P(x,z,h))@Matrix.Rotation(math.radians(yaw),4,'Z')@Matrix.Scale(s,4))
        if remap:
            nm=[remap(k.name if k else '',me.name) for k in d.materials];d.materials.clear();[d.materials.append(k) for k in nm]
        o=bpy.data.objects.new(file,d);bpy.context.scene.collection.objects.link(o);o['kind']=1
        if dec and len(d.polygons)>800:
            q=o.modifiers.new('d','DECIMATE');q.ratio=dec
        if plant:o['plant']=1
        r.append(o)
    return r
