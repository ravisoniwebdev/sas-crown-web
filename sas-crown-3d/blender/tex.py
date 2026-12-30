import numpy as np, cv2, os
rng=np.random.default_rng(4)
def noise(n,beta=2.2,sx=1,sy=1,seed=0,lo=0):
    r=np.random.default_rng(seed);f=np.fft.fft2(r.standard_normal((n,n)))
    fy=np.fft.fftfreq(n)[:,None]*n*sy;fx=np.fft.fftfreq(n)[None]*n*sx
    k=np.sqrt(fx*fx+fy*fy);k[0,0]=1;f*=k**(-beta/2-.0);f[k<lo]=0;f[0,0]=0
    a=np.fft.ifft2(f).real;a-=a.mean();return (a/a.std()).astype(np.float32)
def warp(a,dx,dy):
    n=a.shape[0];y,x=np.mgrid[0:n,0:n].astype(np.float32)
    return cv2.remap(a,(x+dx)%n,(y+dy)%n,cv2.INTER_LINEAR,borderMode=cv2.BORDER_WRAP)
def lerp(a,b,t): return np.array(a)*(1-t[...,None])+np.array(b)*t[...,None]
def ridge(a,w): return np.exp(-np.abs(a)/w)
def save(n,im,q=90): cv2.imwrite(f't/{n}.jpg',np.clip(im,0,255).astype(np.uint8)[...,::-1],[1,q]);print(n)
S=lambda x,a,b:np.clip((x-a)/(b-a),0,1)**2*(3-2*np.clip((x-a)/(b-a),0,1))
# cream marble, 4x4 tiles of 1.2 m
n=2048;c=noise(n,3,seed=1);w1=noise(n,3.6,seed=2)*70;w2=noise(n,3.6,seed=3)*70
v=ridge(warp(noise(n,4.6,sx=.6,sy=1.5,seed=4),w1,w2),.035);v2=ridge(warp(noise(n,4.4,seed=5),w2,w1),.02)
m=lerp((226,214,196),(243,236,224),S(c,-1.6,1.6));m=m-v[...,None]*np.array((26,36,52))*S(noise(n,3.4,seed=8),-.4,1.2)[...,None]-v2[...,None]*np.array((12,16,24))
o=m.copy();t=n//4
for i in range(4):
    for j in range(4):
        a,b=rng.integers(0,n,2);p=np.roll(m,(-a,-b),(0,1))[:t,:t];p=np.rot90(p,rng.integers(4)) if rng.random()<.5 else p
        o[i*t:(i+1)*t,j*t:(j+1)*t]=p*(0.985+.022*rng.random())
g=np.zeros((n,n),np.float32)
for i in range(4): g[i*t:i*t+2]=1;g[:,i*t:i*t+2]=1
save('marble',o*(1-.28*g[...,None]))
# travertine blocks for walls outside / bath
c=noise(1024,2.4,sx=.25,sy=2.2,seed=11);h=noise(1024,1.6,sx=.5,sy=1.6,seed=12)
m=lerp((196,172,138),(232,214,184),S(c,-1.8,1.8))-S(h,1.7,2.4)[...,None]*36
o=m.copy()
for r in range(8):
    off=(r%2)*128
    for k in range(4):
        x0=(off+k*256)%1024;xs=(np.arange(256)+x0)%1024;o[r*128:(r+1)*128][:,xs]*=.93+.11*rng.random()
        o[r*128:(r+1)*128,x0:x0+2]*=.72
    o[r*128:r*128+2]*=.72
save('travertine',o)
# herringbone walnut: plank 1x5 cells ; 10 cells = 1024px
n=1024;k=5;cell=n/(2*k);y,x=(np.mgrid[0:n,0:n]/cell).astype(np.float32);i=np.floor(x).astype(int);j=np.floor(y).astype(int);fx=x-i;fy=y-j
d=(i-j)%(2*k);H=d<k
u=np.where(H,d+fx,(2*k-1-d)+fy);vv=np.where(H,fy,fx)
sx=(i-d)%(2*k);sy=(j-(2*k-1-d))%(2*k);pid=np.where(H,(sx*7+j*31)%97,(i*13+sy*53+41)%97)
gr=noise(1024,2.1,sx=.12,sy=2.4,seed=21);gr2=noise(1024,1.2,sx=.03,sy=1.6,seed=22)
U=((u*90+pid*137)%1024).astype(np.float32);V=((vv*100+pid*61)%1024).astype(np.float32)
a=cv2.remap(gr,U,V,cv2.INTER_LINEAR,borderMode=cv2.BORDER_WRAP);b=cv2.remap(gr2,U,V,cv2.INTER_LINEAR,borderMode=cv2.BORDER_WRAP)
br=.72+.5*((pid*0.61803)%1);m=lerp((74,43,27),(132,84,54),S(a+.3*b,-2,2))*br[...,None]
e=np.minimum(np.minimum(vv,1-vv),np.minimum(u,k-u));m*=(.45+.55*S(e,0,.03))[...,None]
save('herring',m)
# walnut veneer panel
c=noise(1024,2.6,sx=2.6,sy=.12,seed=31);f=noise(1024,1.,sx=1.6,sy=.03,seed=32)
save('walnut',lerp((58,34,22),(104,66,44),S(c+.35*f,-2.2,2.2)))
# deck
m=lerp((92,40,24),(150,74,44),S(noise(1024,2.2,sx=.1,sy=2.5,seed=41)+.3*noise(1024,1,sx=.03,sy=1.6,seed=42),-2,2))
for r in range(8): m[r*128:(r+1)*128]=np.roll(m[r*128:(r+1)*128],int(rng.integers(1024)),1)*(.82+.36*rng.random());m[r*128:r*128+5]*=.25
save('deck',m)
# green and amber stone
n=1024;w1=noise(n,3.6,seed=51)*70;w2=noise(n,3.6,seed=52)*70
c=warp(noise(n,2.8,seed=53),w1,w2);v=ridge(warp(noise(n,4.2,seed=54),w2,w1),.05)*S(noise(n,3,seed=55),-.6,1)
save('green',lerp((8,44,34),(38,112,86),S(c,-1.5,2))*(1-v[...,None])+np.array((196,222,204))*v[...,None])
c=warp(noise(n,3.2,seed=63),w1*1.6,w2*1.6);v=ridge(warp(noise(n,4.6,seed=64),w2*1.6,w1*1.6),.06);v2=ridge(warp(noise(n,4.6,seed=67),w1,w2),.05)
save('amber',lerp((255,226,176),(255,244,222),S(c,-1.5,1.5))-np.maximum(v,v2*.6)[...,None]*np.array((40,95,130)))
# rugs
def fib(n,s): return noise(n,.6,seed=s)
r=np.zeros((768,1024,3),np.float32)+(172,154,140)
for q in range(60):
    x0=int(rng.integers(0,16))*64;y0=int(rng.integers(0,12))*64;W=int(rng.integers(1,5))*64;h=int(rng.integers(1,3))*64
    r[y0:y0+h,x0:x0+W]=np.array([(150,132,120),(186,170,156),(128,110,100),(196,182,168)][rng.integers(4)])
r[:44]=r[-44:]=(118,100,92);r[:,:44]=r[:,-44:]=(118,100,92)
save('rug1',r+fib(1024,71)[:768,:,None]*7)
y,x=np.mgrid[0:1024,0:1024];dd=np.maximum(abs(x-512),abs(y-512));bands=((dd//64)%3)
r=np.array([(92,76,66),(128,108,94),(70,58,52)],np.float32)[bands];save('rug2',r+fib(1024,72)[...,None]*7)
r=np.zeros((1024,1024,3),np.float32)+(206,196,182);c=warp(noise(1024,5,seed=73),w1,w2);l=ridge((c*3)%1-.5,.06);r-=l[...,None]*46;r[:30]=r[-30:]=(226,220,210);r[:,:30]=r[:,-30:]=(226,220,210)
save('rug3',r+fib(1024,74)[...,None]*6)
# paintings
def paint(n,base,rects,seed,w=512,h=640):
    im=np.zeros((h,w,3),np.float32)+base;br=noise(1024,1.7,sx=.25,sy=2,seed=seed)[:h,:w]
    for (x0,y0,x1,y1,c) in rects:
        mk=np.zeros((h,w),np.float32);cv2.rectangle(mk,(int(x0*w),int(y0*h)),(int(x1*w),int(y1*h)),1,-1)
        jt=noise(1024,2.6,seed=seed+3)*7;mk=cv2.remap(mk,np.float32(np.mgrid[0:h,0:w][1])+jt[:h,:w],np.float32(np.mgrid[0:h,0:w][0])+jt[-h:,-w:],cv2.INTER_LINEAR)
        im=im*(1-mk[...,None])+np.array(c)*mk[...,None]
    save(n,im*(1+.11*br[...,None]))
paint('art1',(120,38,14),[(.08,.06,.92,.52,(204,78,20)),(.08,.55,.92,.66,(70,22,14)),(.08,.7,.92,.95,(226,122,34))],81)
paint('art2',(12,52,40),[(.1,.1,.5,.8,(20,74,56)),(.52,.36,.95,.5,(206,158,58)),(.4,.42,.7,.47,(232,196,104)),(.62,.53,.98,.6,(176,120,36))],91,768,576)
paint('art3',(214,200,182),[(.15,.2,.55,.85,(176,92,58)),(.45,.12,.85,.5,(60,58,64)),(.6,.6,.8,.75,(212,160,74))],95)
# fabric bump
save('boucle',128+52*np.repeat((.6*noise(512,.5,seed=99,lo=30)+.8*noise(512,1.2,seed=98,lo=40))[...,None],3,2))
