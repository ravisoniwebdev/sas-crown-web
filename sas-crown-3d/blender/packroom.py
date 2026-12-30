import sys;sys.path.insert(0,'b')
from comp import load
import cv2,numpy as np,os,json
MX=dict(lamp=1.5,sky=1.2,sun=2.5)
def srgb(x):x=np.clip(x,0,1);return np.where(x<=.0031308,12.92*x,1.055*np.power(x,1/2.4)-.055)
def enc(a,m):return (srgb(a/m)*255+.5).astype(np.uint8)
C=os.environ.get('CROWN');X='exrc' if C else 'exr';ST='crown' if C else 'site'
RES=['living','family','master','kitchen','office'] if C else ['living','master','kitchen','guest','bath']
def al(k):return cv2.imread(f'out/{X}/{k}_aim.png',0)
def rooms(ks):
    for k in ks:
        if not os.path.exists(f'out/{X}/{k}_sunim.exr'):continue
        a=al(k)
        for g in MX:
            im=load(k,g)
            if im.shape[1]<4096:continue
            if g=='lamp':m=im.max(2,keepdims=True);im=im*np.where(m>.55,(.55+(m-.55)*.32)/np.maximum(m,1e-4),1)
            q=np.clip(im/MX[g],0,1)**.45;q=np.clip(q+(q-cv2.GaussianBlur(q,(0,0),1.4))*.5,0,1)**(1/.45)*MX[g];e=enc(q,MX[g])
            if g=='lamp':e=np.dstack([e,a])
            if g=='sun':e=cv2.resize(e,None,fx=.5,fy=.5,interpolation=cv2.INTER_AREA)
            cv2.imwrite(f'{ST}/a/{k}_{g}.webp',e,[64,82])
        print(k,[os.path.getsize(f'{ST}/a/{k}_{g}.webp')//1024 for g in MX])
def mini():
    rows=[]
    for k in RES:
        q=k if os.path.exists(f'out/{X}/{k}_sunim.exr') else 'living';c=[]
        for g in('lamp','sky'):c.append(cv2.resize(enc(load(q,g),MX[g]),(512,341),interpolation=cv2.INTER_AREA))
        rows.append(np.hstack(c))
    cv2.imwrite(f'{ST}/a/mini.webp',np.vstack(rows),[64,88])
def lms():
    import pyoidn
    for p in(('crown',) if C else ('residence','penthouse')):
        if not os.path.exists(f'out/lm_{p}.npz'):continue
        z=np.load(f'out/lm_{p}.npz');l,s=z['lamp'],z['sky']
        dn=lambda a:pyoidn.denoise(np.ascontiguousarray(a.astype(np.float32)),filter_type='RTLightmap')
        l,s=dn(l),dn(s);LM,SM=2.2,1.6;r=l[...,0]*.75+l[...,1]*.25;o=np.dstack([l[...,2]/LM,s.mean(2)/SM,r/LM]);cv2.imwrite(f'{ST}/a/lm_{p}.webp',(np.sqrt(np.clip(o,0,1))*255).astype(np.uint8),[64,88]);print(p,r.mean(),s.mean(),np.percentile(r,99))
if __name__=='__main__':
    for x in sys.argv[1:]:
        if x=='mini':mini()
        elif x=='lm':lms()
        elif x=='mats':
            m={}
            for p in(('crown',) if C else ('residence','penthouse')):
                if os.path.exists(f'out/mats_{p}.json'):m.update(json.load(open(f'out/mats_{p}.json')))
            json.dump(m,open(f'{ST}/a/mats.json','w'))
        else:rooms(x.split(','))
