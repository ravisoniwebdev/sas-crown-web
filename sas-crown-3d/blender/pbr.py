# tileable surface textures: R,G = normal, B = colour variation (roughness follows it)
import numpy as np,cv2,json
N=1024;rng=np.random.default_rng(5)
fx=np.fft.fftfreq(N)[:,None]*N;fy=np.fft.fftfreq(N)[None]*N;fr=np.hypot(fx,fy);fr[0,0]=1
def noise(lo,hi,p=1.,s=None):
    m=np.where((fr>=lo)&(fr<=hi),fr**-p,0);a=np.real(np.fft.ifft2(np.fft.fft2(rng.standard_normal((N,N)))*m));return (a-a.mean())/a.std()
def normal(h,k):
    dx=(np.roll(h,-1,1)-np.roll(h,1,1))*k;dy=(np.roll(h,-1,0)-np.roll(h,1,0))*k;z=1/np.sqrt(dx*dx+dy*dy+1);return -dx*z,dy*z
def save(n,h,k,rough,al):
    x,y=normal(h,k);c=lambda a:np.clip(a*255,0,255).astype(np.uint8);cv2.imwrite(f'crown/a/s_{n}.webp',np.dstack([c(al),c(y*.5+.5),c(x*.5+.5)]),[64,93]);print(n,x.std(),rough.mean(),al.mean())
u,v=np.meshgrid((np.arange(N)+.5)/N,(np.arange(N)+.5)/N)
def grid(nx,ny,off,g,soft=.0035): # running bond joints and an id per tile
    r=np.floor(v*ny);x=u*nx+(r%2)*off;i=np.floor(x)%nx;f=np.minimum(x%1,1-x%1)/nx;q=np.minimum((v*ny)%1,1-(v*ny)%1)/ny;d=np.minimum(f,q);ids=np.random.default_rng(3).random((ny,nx))[r.astype(int),i.astype(int)];return np.clip((d-g)/soft,0,1),ids
# plaster / precast panel, 3 m
h=noise(20,300,.9)*.5+noise(2,14,1.2)*.6;pits=np.clip(noise(60,220,.3)-2.1,0,1);j,id_=grid(2,1,0,.0022,.0015);save('plaster',h*.18-pits*1.6+j*3,1.0,np.clip(.66+.05*noise(3,40,1)+pits*.2+(1-j)*.2,0,1),np.clip(.80+.035*noise(2,30,1.1)+.012*noise(60,400,.4)-pits*.18-(1-j)*.35+(id_-.5)*.05-.06*np.clip(noise(1,6,1),0,3),0,1))
# folded metal panel, 2 m
b=rng.standard_normal((N,1))*1.;b=np.repeat(cv2.GaussianBlur(np.tile(b,(1,3)).astype(np.float32),(1,3),.8)[:,:1],N,1);j,id_=grid(2,2,0,.003,.002);save('metal',noise(2,7,1.4)*1.2+j*4,.7,np.clip(.36+.05*noise(4,60,.9)+.05*np.clip(noise(1,9,1),0,3)+(1-j)*.3,0,1),np.clip(.84+(id_-.5)*.10+.03*noise(2,30,1)-(1-j)*.5,0,1))
# stone paving 2.4 m: two by four slabs, broken bond
j,id_=grid(2,4,.5,.0022,.0028);slab=noise(3,30,1.2)*.5+noise(80,400,.4)*.35;save('stone',slab*.35+j*5+id_*1.5,1.0,np.clip(.62+.09*noise(4,80,.8)+(id_-.5)*.12+(1-j)*.25,0,1),np.clip(.74+(id_-.5)*.20+.05*noise(3,50,.9)+.02*noise(100,400,.3)-(1-j)*.45,0,1))
# asphalt 2 m: packed chips
p=rng.random((5200,2))*N;d=np.full((N,N),255,np.uint8);t=np.full((N*3//1,N*3//1),255,np.uint8)
for ox in(0,N,2*N):
    for oy in(0,N,2*N):
        t[(p[:,1]+oy).astype(int)%(3*N),(p[:,0]+ox).astype(int)%(3*N)]=0
D,L=cv2.distanceTransformWithLabels(t,2,5,labelType=cv2.DIST_LABEL_PIXEL);D=D[N:2*N,N:2*N];L=L[N:2*N,N:2*N];ch=(L.astype(np.int64)*2654435761%1000)/1000.
chip=np.clip(1-(D/9)**2,0,1);cr=np.abs(noise(2,24,1.3));crack=np.clip(1-cr/.018,0,1)*(noise(1,5,1)>.7);save('asphalt',chip*(1.2+1.6*ch)-crack*6+noise(2,9,1)*.5,.55,np.clip(.78+.12*(ch-.5)-.1*chip+.04*noise(2,20,1),0,1),np.clip(.40+.34*(ch-.4)*chip+.05*noise(2,20,1)-crack*.3,0,1))
# timber deck boards 1.4 m, soil with litter 3 m
s=np.repeat(rng.standard_normal((N,1)),N,1);gr=np.real(np.fft.ifft2(np.fft.fft2(rng.standard_normal((N,N)))*np.exp(-(fy/9)**2)*(fr>8)*(np.abs(fx)<260)));gr/=gr.std();bd=np.floor(v*10);g=np.minimum((v*10)%1,1-(v*10)%1);jj=np.clip((g-.035)/.03,0,1);save('deck',gr*.35+jj*5,.8,np.clip(.55+.07*gr+(1-jj)*.3,0,1),np.clip(.78+.09*gr+(np.random.default_rng(9).random(10)[bd.astype(int)]-.5)*.2-(1-jj)*.55,0,1))
bl=np.clip(noise(40,260,.4),-1,3);save('soil',bl*1.1+noise(3,30,1)*1.4,.9,np.clip(.9+.03*bl,0,1),np.clip(.58+.10*bl+.08*noise(3,40,1),0,1))
# kerbs: the outline of the drive
c=cv2.imread('crown/a/court.webp')[...,2];c=cv2.GaussianBlur(c,(0,0),1.2);cs,_=cv2.findContours((cv2.resize(c,None,fx=2,fy=2,interpolation=cv2.INTER_CUBIC)>127).astype(np.uint8),cv2.RETR_LIST,cv2.CHAIN_APPROX_NONE);o=[]
for q in cs:
    if len(q)<160:continue
    a=q[:,0].astype(np.float32);k=9;a=np.stack([np.convolve(np.r_[a[-k:,i],a[:,i],a[:k,i]],np.ones(k)/k,'same')[k:-k] for i in(0,1)],1);a=cv2.approxPolyDP(a[:,None].astype(np.float32),1.3,True)[:,0];o.append([[round(float(x)/4096*280-140,2),round(float(y)/4096*280-140,2)] for x,y in a])
json.dump(o,open('crown/a/kerb.json','w'),separators=(',',':'));print([len(x) for x in o],cv2.imread('crown/a/court.webp').shape)
cv2.imwrite('out/pbr.jpg',np.hstack([cv2.resize(cv2.imread(f'crown/a/s_{n}.webp'),(320,320)) for n in('plaster','metal','stone','asphalt','deck','soil')]))
