import cv2,numpy as np,os
from PIL import Image
M={'Female_Adult_03':'f1','Female_Adult_05':'f2','Female_Adult_08':'f3','Business_Female_01':'f4','Male_Adult_02':'m1','Male_Adult_14':'m2','Male_Adult_15':'m3','Male_Adult_20':'m4','Business_Male_05':'m5','Business_Male_06':'m6','Security_Male_01':'m7'}
sheet=[]
for l in open('rb/av.txt'):
    l=l.strip()
    if not l.endswith('.tga'):continue
    a=np.array(Image.open('rb/Microsoft-Rocketbox/'+l));a=a[...,::-1] if a.shape[2]==3 else a[...,[2,1,0,3]];n=M[l.split('/')[3]];b=os.path.basename(l)
    if 'equipment' in b:b=b.replace('equipment','opacity')
    part='head' if '_head_' in b else 'body' if '_body_' in b else 'opacity'
    if 'normal' in b:cv2.imwrite(f'crown/a/p/{n}_{part}_n.webp',cv2.resize(a[:,:,:3],(512,512),interpolation=cv2.INTER_AREA),[64,82]);continue
    if part!='opacity':a=a[:,:,:3]
    o=cv2.resize(a,(1024,1024) if part!='opacity' else (512,512),interpolation=cv2.INTER_AREA)
    if n not in('f4','m3','m5'):
        c=o[...,:3];f=c.astype(np.float32);h,s,v=cv2.split(cv2.cvtColor(c,cv2.COLOR_BGR2HSV).astype(np.float32));sk=np.exp(-((np.minimum(h,180-h)-9)/7)**2)*np.clip((s-45)/40,0,1)*np.clip((v-90)/60,0,1)*np.clip((185-s)/30,0,1)
        sk=cv2.GaussianBlur(sk,(0,0),2)[...,None];o[...,:3]=np.clip(f*(1-sk)+f*np.array((.66,.785,.80))*sk,0,255).astype(np.uint8)
    cv2.imwrite(f'crown/a/p/{n}_{part}.webp',o,[64,84]);sheet.append(cv2.resize(o[...,:3],(240,240)));print(n,part,a.shape,a[...,3].mean() if a.shape[2]==4 else '')
while len(sheet)%8:sheet.append(sheet[0]*0)
cv2.imwrite('out/tx.jpg',np.vstack([np.hstack(sheet[i:i+8]) for i in range(0,len(sheet),8)]))
