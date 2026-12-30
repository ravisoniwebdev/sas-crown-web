# Microsoft Rocketbox people (MIT) -> small files: geometry + 15 fps rotation clips
import bpy,sys,os,json,math,glob,struct,base64,numpy as np
from mathutils import Matrix,Vector,Quaternion
R='rb/Microsoft-Rocketbox/Assets/';YUP=Matrix(((1,0,0,0),(0,0,1,0),(0,-1,0,0),(0,0,0,1)))
def fresh():bpy.ops.wm.read_factory_settings(use_empty=True)
def imp(p):
    bpy.ops.wm.fbx_import(filepath=p);bpy.context.view_layer.update();return next(o for o in bpy.data.objects if o.type=='ARMATURE')
FACE=('Eye','Jaw','Lip','Tongue','Mouth','Masseter','Cheek','Brow','Nub','Nostril','lid','Ponytail','Temple','Forehead','Chin')
keep=lambda n:n.startswith('Bip01') and not any(f.lower() in n.lower() for f in FACE)
b64=lambda a:base64.b64encode(a.tobytes()).decode()
def avatar(path,out):
    fresh();arm=imp(path);sc=bpy.context.scene
    arm.data.pose_position='REST';bpy.context.view_layer.update()
    names=[b.name for b in arm.data.bones if keep(b.name)];idx={n:i for i,n in enumerate(names)}
    def up(b):
        while b and b.name not in idx:b=b.parent
        return idx[b.name] if b else -1
    W={n:YUP@arm.matrix_world@arm.data.bones[n].matrix_local for n in names};bones=[]
    norm=lambda m:Matrix.LocRotScale(m.to_translation(),m.to_quaternion(),None)
    for n in names:
        b=arm.data.bones[n];p=up(b.parent);m=norm(W[n]) if p<0 else norm(W[names[p]]).inverted()@norm(W[n]);q=m.to_quaternion();bones.append([n[6:] if len(n)>6 else n,p,[round(v,5) for v in m.to_translation()],[round(v,5) for v in(q.x,q.y,q.z,q.w)]])
    V,N,UV,J,Wt,G=[],[],[],[],[],{};mp={}
    for o in [o for o in bpy.data.objects if o.type=='MESH']:
        me=o.data;me.calc_loop_triangles();M=YUP@o.matrix_world;NM=M.to_3x3().inverted().transposed();uv=me.uv_layers[0].data;gn=[(lambda b:up(b) if b else -1)(arm.data.bones.get(g.name)) for g in o.vertex_groups];cn=me.corner_normals;bw={}
        for v in me.vertices:
            a={}
            for g in v.groups:
                j=gn[g.group]
                if j>=0:a[j]=a.get(j,0)+g.weight
            a=sorted(a.items(),key=lambda t:-t[1])[:4] or [(0,1)];s=sum(w for _,w in a);bw[v.index]=([j for j,_ in a]+[0]*4)[:4],([w/s for _,w in a]+[0]*4)[:4]
        for t in me.loop_triangles:
            mn=me.materials[t.material_index].name
            for l in t.loops:
                vi=me.loops[l].vertex_index;u=uv[l].uv;n=NM@cn[l].vector;n.normalize();k=(o.name,vi,round(u[0],5),round(u[1],5),round(n.x,2),round(n.y,2),round(n.z,2),mn)
                if k not in mp:mp[k]=len(V);V.append(M@me.vertices[vi].co);N.append(n);UV.append(u);J.append(bw[vi][0]);Wt.append(bw[vi][1])
                G.setdefault('body' if 'body' in mn else 'head' if 'head' in mn else 'opacity',[]).append(mp[k])
    V=np.array(V,np.float32);I=[];gr=[]
    for k,l in G.items():gr.append([k,len(I),len(l)]);I+=l
    d=dict(bones=bones,groups=gr,n=len(V),p=b64(np.round(V/2.2*32767).astype(np.int16)),nm=b64((np.array(N)*127).round().astype(np.int8)),uv=b64((np.array(UV)*8192).round().astype(np.int16)),j=b64(np.array(J,np.uint8)),w=b64((np.array(Wt)*255).round().astype(np.uint8)),i=b64(np.array(I,np.uint16 if len(V)<65536 else np.uint32)))
    assert len(V)<65536;json.dump(d,open(out,'w'),separators=(',',':'));print(out,len(V),len(I)//3,len(bones),V.min(0),V.max(0),gr,flush=True)
def clip(path):
    fresh();arm=imp(path);sc=bpy.context.scene;act=[a.frame_range for a in bpy.data.actions];f0,f1=min(a[0] for a in act),max(a[1] for a in act);n=max(2,round((f1-f0)/2)+1);n=min(n,240)
    names=[b.name for b in arm.data.bones if keep(b.name)];Q={k:[] for k in names};P=[];st=2 if (f1-f0)/2<=240 else (f1-f0)/240
    st=2;up=lambda b:b.parent if (b.parent and b.parent.name in Q) else None
    for i in range(n):
        t=f0+i*st;t=min(t,f1);sc.frame_set(int(t),subframe=t%1);e=arm.evaluated_get(bpy.context.evaluated_depsgraph_get());W=YUP@e.matrix_world
        for k in names:
            pb=e.pose.bones[k];par=pb.parent
            while par and par.name not in Q:par=par.parent
            m=(par.matrix.to_quaternion().inverted()@pb.matrix.to_quaternion()) if par else (W@pb.matrix).to_quaternion()
            if Q[k] and Q[k][-1].dot(m)<0:m=-m
            Q[k].append(m)
            if not par and 'Pelvis' in k:P.append([round(v,4) for v in (W@pb.matrix).to_translation()])
    T={};stat={}
    for k in names:
        a=np.array([[q.x,q.y,q.z,q.w] for q in Q[k]]);s=k[6:] if len(k)>6 else k
        if np.abs(a-a[0]).max()<.012:stat[s]=[round(v,4) for v in a[0]]
        else:T[s]=b64((a*32767).round().astype(np.int16))
    print(os.path.basename(path),n,len(T),len(stat),P[0],P[-1],[k for k in names if arm.data.bones[k].parent is None],flush=True)
    return dict(n=n,fps=15,p=P,t=T,s=stat)
if __name__=='__main__':
    for f in open('rb/av.txt'):
        f=f.strip()
        if f.endswith('.fbx'):avatar('rb/Microsoft-Rocketbox/'+f,'crown/a/p/'+{'Female_Adult_03':'f1','Female_Adult_05':'f2','Female_Adult_08':'f3','Business_Female_01':'f4','Male_Adult_02':'m1','Male_Adult_14':'m2','Male_Adult_15':'m3','Male_Adult_20':'m4','Business_Male_05':'m5','Business_Male_06':'m6','Security_Male_01':'m7'}[os.path.basename(f)[:-4]]+'.json')
    C={}
    for f in open('rb/an2.txt'):
        f=f.strip();k=os.path.basename(f)[:-8].replace('gestic_','').replace('_neutral','').replace('sit_chair_idle','sit').replace('cell_phone_textmessage','phone');C[k]=clip('rb/Microsoft-Rocketbox/'+f)
    json.dump(C,open('crown/a/p/clips.json','w'),separators=(',',':'))
