import os;os.environ['OPENCV_IO_ENABLE_OPENEXR']='1'
import cv2,numpy as np,sys
import OpenEXR
def load(k,g):
    c=OpenEXR.File(f'out/{"exrc" if os.environ.get("CROWN") else "exr"}/{k}_{g}im.exr').channels();k0=list(c)[0]
    a=c[k0].pixels if len(c)==1 else np.dstack([c[x].pixels for x in 'RGB']);return a[...,2::-1].astype(np.float32)
def aces(x):x=x*.9;return np.clip((x*(2.51*x+.03))/(x*(2.43*x+.59)+.14),0,1)**(1/2.2)
if __name__=='__main__':
    k=sys.argv[1];l=load(k,'lamp');s=load(k,'sky');print(l.shape,np.percentile(l,[1,50,90,99]),np.percentile(s,[1,50,90,99]))
    cv2.imwrite('out/c.jpg',np.vstack([aces(l*1.4+s*np.array((.5,.42,.42))*.5)*255,aces(l*.5+s*1.6)*255]))
