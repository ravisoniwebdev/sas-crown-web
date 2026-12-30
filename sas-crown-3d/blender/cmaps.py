import numpy as np,cv2,json,math,random
random.seed(21);ca,sa=math.cos(math.radians(18.7)),math.sin(math.radians(18.7))
def T(p):x,z=(p[0]-540)/4.92,(p[1]-520)/4.92;return x*ca-z*sa-2.4,x*sa+z*ca-4.5
class M:
    def __init__(s,S,N=2048):s.S,s.N,s.k=S,N,N/S
    def px(s,x,z):return int(round((x+s.S/2)*s.k*16)),int(round((z+s.S/2)*s.k*16))
    def new(s):return np.zeros((s.N,s.N),np.uint8)
    def fill(s,im,p,c=255):cv2.fillPoly(im,[np.array([s.px(*q) for q in p],np.int32)],c,cv2.LINE_AA,4)
    def line(s,im,p,w,c=255):cv2.polylines(im,[np.array([s.px(*q) for q in p],np.int32)],False,c,max(1,int(w*s.k)),cv2.LINE_AA,4)
    def disc(s,im,x,z,r,c=255):cv2.circle(im,s.px(x,z),int(r*s.k*16),c,-1,cv2.LINE_AA,4)
    def sdf(s,im,R):b=(im>127).astype(np.uint8);d=(cv2.distanceTransform(b,2,5)-cv2.distanceTransform(1-b,2,5))/s.k;return np.clip(127.5+d/R*127.5,0,255).astype(np.uint8)
def spl(p,n=16,closed=False):
    o=[];m=len(p)
    for i in range(m if closed else m-1):
        a,b,c,d=(p[(i-1)%m] if closed or i>0 else p[i]),p[i],p[(i+1)%m],(p[(i+2)%m] if closed or i+2<m else p[(i+1)%m])
        for t in range(n):
            t/=n;o.append(tuple(.5*((2*b[j])+(c[j]-a[j])*t+(2*a[j]-5*b[j]+4*c[j]-d[j])*t*t+(3*b[j]-a[j]-3*c[j]+d[j])*t**3) for j in(0,1)))
    if not closed:o.append(p[-1])
    return o
def lot(cx,cz,rx,rz,rot):
    q=[(-rx,-rz),(rx*random.uniform(.5,1),-rz*random.uniform(.8,1.1)),(rx,rz*random.uniform(.6,1)),(-rx*random.uniform(.7,1),rz)];return [(cx+x*math.cos(rot)-z*math.sin(rot),cz+x*math.sin(rot)+z*math.cos(rot)) for x,z in q]
def rl(x,z,a):return x*math.cos(a)-z*math.sin(a),x*math.sin(a)+z*math.cos(a)
def blob(cx,cz,rx,rz,j=.25,n=9,rot=0):
    p=[]
    for i in range(n):a=i/n*6.283;r=1+random.uniform(-j,j);x,z=rx*r*math.cos(a),rz*r*math.sin(a);p.append((cx+x*math.cos(rot)-z*math.sin(rot),cz+x*math.sin(rot)+z*math.cos(rot)))
    return spl(p,12,True)
# --- the plot
s=M(280);A,V=s.new(),s.new();t=lambda *p:[T(q) for q in p]
for l,w in((t((20,560),(165,640),(318,662),(480,672),(640,682),(780,690),(880,650),(930,560),(925,450)),8.5),(t((599,548),(570,672)),9),(t((150,585),(318,648)),7)):s.line(A,spl(l),w)
for p,r in(((318,648),9.5),((599,548),11),((925,455),11)):s.disc(A,*T(p),r)
s.line(A,t((-60,360),(20,500),(100,690),(180,768),(900,772),(1005,800)),9.5);s.line(A,t((1004,150),(1005,800)),7)
s.fill(V,t((205,420),(330,415),(370,430),(480,405),(500,352),(640,262),(700,268),(790,430),(700,515),(645,560),(620,480),(545,520),(505,410),(440,470),(330,520),(300,455),(215,480)))
s.line(V,t((180,722),(880,722)),2.2);V[A>127]=0
cv2.imwrite('crown/a/court.webp',np.dstack([V*0,s.sdf(V,3),s.sdf(A,3)]),[64,92])
# --- Kokapet, stylised
g=M(2400);W,F,B,P,H=(g.new() for _ in range(5))
g.fill(W,blob(-560,-330,150,95,.22,10,.3));g.fill(W,blob(-1130,420,330,430,.2,11,.2));g.fill(W,blob(760,860,70,42,.25,9))
g.fill(W,spl([],1,True)) if 0 else None
F0,R0=(.682,-.731),(.731,.682)
uv=lambda u,v:(u*R0[0]+v*F0[0],u*R0[1]+v*F0[1]);UV=lambda x,z:(x*R0[0]+z*R0[1],x*F0[0]+z*F0[1])
scene=lambda x,z:(lambda q:-660<q[0]<760 and (165-max(0,q[0]-60)*.19-(70 if q[0]>40 else 0))<q[1]<800)(UV(x,z))
lake=spl([uv(*q) for q in((-620,300),(-380,225),(-150,230),(60,210),(230,170),(420,140),(620,140),(650,320),(430,385),(260,425),(60,440),(-160,445),(-400,430),(-600,400))],14,True)
d=T((540,768));mile=[(-1300,-430),(-600,-190),(-250,-70),T((20,745)),T((540,778)),T((1005,790)),(300,150),(620,210),(1000,160),(1300,120)]
orr=[(-1300,820),(-700,560),(-150,470),(420,560),(900,520),(1300,300)]
roads=[(spl(mile),13),([(x-9,z) for x,z in spl(orr)],13),([(x+9,z) for x,z in spl(orr)],13),(spl([(-250,-70),(-300,-420),(-180,-900),(-200,-1300)]),8),(spl([(300,150),(260,480),(120,800),(180,1300)]),8),(spl([(-600,-190),(-640,200),(-420,520),(120,800)]),7),(spl([uv(-900,560),uv(-560,560),uv(-90,566),uv(140,625),uv(420,590),uv(640,520),uv(900,470)]),12)]
for p,w in roads:g.line(P,p,w)
for i in range(46):
    a,r=random.random()*6.283,random.uniform(190,1150);g.fill(B,lot(r*math.cos(a),r*math.sin(a),random.uniform(12,42),random.uniform(10,30),random.choice((.3,1.87))+random.uniform(-.2,.2)))
for i in range(40):
    a,r=random.random()*6.283,random.uniform(200,1000);g.fill(F,lot(r*math.cos(a),r*math.sin(a),random.uniform(25,70),random.uniform(20,50),random.choice((.3,1.87))+random.uniform(-.2,.2)))
zone=g.new();g.fill(zone,[uv(-660,175),uv(60,165),uv(760,35),uv(760,800),uv(-660,800)]);B[zone>0]=0;F[zone>0]=0;g.fill(W,lake)
B[(W>0)|(P>0)]=0;P[W>0]=0;F[(W>0)|(B>0)]=0;q=g.px(0,0);cv2.circle(B,(1024,1024),int(150*g.k),0,-1);cv2.circle(F,(1024,1024),int(150*g.k),0,-1)
# housing colonies: streets with houses on both sides
AV=[]
for nm_,la_,lo_ in (('a',17.39889,78.34361),('b',17.39817,78.33975),('c',17.402222,78.337861),('d',17.396861,78.340139),('e',17.397861,78.3295),('f',17.403889,78.332556),('g',17.391583,78.338111),('h',17.400667,78.346861),('i',17.400389,78.350167),('j',17.39436,78.34833)):
    e_,n_=(lo_-78.3394)*106220,(la_-17.4015)*110700;AV.append((e_*ca+n_*sa,e_*sa-n_*ca))
P0=cv2.dilate(P,np.ones((3,3),np.uint8),iterations=int(9*g.k));W0=cv2.dilate(W,np.ones((3,3),np.uint8),iterations=int(16*g.k));gt=lambda m,x,z:m[min(2047,max(0,int((z+1200)*g.k)))][min(2047,max(0,int((x+1200)*g.k)))]>0
okc=lambda x,z:not(-150<x<140 and -115<z<125 or scene(x,z) or max(abs(x),abs(z))>1180 or gt(W0,x,z) or any(abs(x-a)<62 and abs(z-b)<62 for a,b in AV))
HOUSES=[];STREETS=[]
for cx,cz,nx,nz,rot in((215,320,4,4,.33),(-60,300,5,3,.33),(-330,250,4,4,.45),(330,430,4,3,.2),(-430,-60,4,3,.33),(-200,-330,4,3,.1),(-330,-560,4,4,.2),(60,680,5,4,.33),(520,700,5,4,.25),(-420,760,5,4,.33),(820,330,5,4,.15),(900,-20,4,5,.1),(-800,120,4,4,.33),(-820,-520,4,4,.2),(-60,-560,4,3,.0),(300,930,5,4,.3),(-760,560,4,4,.3),(880,860,4,4,.2)):
    LX,LZ=nx*46,nz*42
    for i in range(nx+1):
        run=[]
        for t in range(-LZ//2,LZ//2+1,6):
            q=rl((i-nx/2)*46,t,rot);q=(cx+q[0],cz+q[1]);run.append(q) if okc(*q) else None
        if len(run)>4:STREETS.append((run,6))
    for j in(-1,1):
        run=[q for q in((cx+rl(t,j*LZ/2,rot)[0],cz+rl(t,j*LZ/2,rot)[1]) for t in range(-LX//2,LX//2+1,6)) if okc(*q)]
        if len(run)>4:STREETS.append((run,6))
    for i in range(nx+1):
        for sd in(-1,1):
            t=-LZ/2+13
            while t<LZ/2-9:
                w=random.uniform(11,15);dd=random.uniform(10,13);q=rl((i-nx/2)*46+sd*(5.2+dd/2),t+w/2,rot);x,z=cx+q[0],cz+q[1]
                if random.random()<.9 and okc(x,z) and not gt(P0,x,z):HOUSES.append((x,z,dd,random.choice((6.6,6.6,9.9,9.9,9.9,13.2,16.5)),w,rot,sd))
                t+=w+random.uniform(1.6,3.4)
for p,w in STREETS:
    for a,b in zip(p,p[1:]):
        if math.dist(a,b)<20:g.line(P,[a,b],w)
P[W>0]=0;B[P>0]=0
mk=np.full((2048,2048),255,np.uint8)
for p,w in roads:
    if w>=7:g.line(mk,p,.25,0)
CL=np.clip(cv2.distanceTransform((mk>90).astype(np.uint8),2,5)/g.k/5*255,0,255).astype(np.uint8)
sW,sP,sB=(g.sdf(x,40).astype(float) for x in(W,P,B));f=lambda m,x,z:m[min(2047,max(0,int((z+1200)*g.k)))][min(2047,max(0,int((x+1200)*g.k)))]
plot=lambda x,z:-135<x<125 and -100<z<100
# neighbours: apartment towers, offices to the north-east, low houses
city=[];occ=[]
def free(x,z,r):return all((x-a)**2+(z-b)**2>(r+c)**2 for a,b,c in occ)
def put(x,z,w,h,d,ry,k):city.append([round(v,2) for v in(x,z,w,h,d,ry)]+[k])
REAL=[('Ramky One Odyssey',17.39889,78.34361,124.8,3,0),('Rajapushpa West Avenue',17.39817,78.33975,124.2,1,1),('Prestige Beverly Hills',17.402222,78.337861,116.2,3,0),('Prestige Tranquil',17.396861,78.340139,107.2,4,0),('ASBL Spire',17.397861,78.3295,108,1,0),('GAR Infobahn 5 and 6',17.403889,78.332556,117.9,2,1),('GAR Infobahn 8',17.40714,78.32347,119.4,1,1),('Cybercity Westbrook',17.406028,78.32639,108.1,3,0),('DSR Valar',17.40508,78.32333,134.8,2,0),('My Home Tarkshya',17.391583,78.338111,100,4,0),('Jayabheri The Peak',17.400667,78.346861,105,3,0),('Jayabheri The Summit',17.400389,78.350167,105.1,3,0),('Alekhya Rise',17.39436,78.34833,121.4,3,0),('Vensa One',17.41161,78.34133,125.5,1,1),('Diamond Tower',17.40556,78.35156,187.4,1,0),('Navanaami Eon',17.40667,78.350917,105,1,1),('ASBL Spectra',17.4075,78.347833,118,4,0),('Phoenix Triton',17.40083,78.35444,175.1,1,1),('Rajapushpa Provincia',17.39611,78.35447,120,8,0),('My Home Avatar',17.3975,78.356111,100,10,0),('Vasavi Atlantis',17.39611,78.35833,135,5,0),('Prestige Skytech',17.414361,78.338528,101.2,2,1),('Prestige High Fields',17.414,78.33925,101,5,0),('Myscape Isle of Sky',17.41361,78.334889,113.8,1,0),('Sonthalia Sky Villas',17.38667,78.33111,100,4,0),('Phoenix Aquila',17.417278,78.34056,105.8,1,1),('Sattva Knowledge Capital',17.41611,78.345194,105,1,1),('Hallmark Treasor',17.385833,78.328917,100,2,0)]
names=[]
for nm,la,lo,h,n,k in REAL:
    e,no=(lo-78.3394)*106220,(la-17.4015)*110700;x,z=e*ca+no*sa,e*sa-no*ca;pw=44 if n>1 else 0;cols=min(n,4)
    if scene(x,z):print('behind the backdrop, left out:',nm);continue
    names.append(nm)
    for i in range(n):
        a_,b_=i%cols,i//cols;o=(a_-(cols-1)/2)*pw;q=b_*52;xx,zz=x+o*math.cos(.33)-q*math.sin(.33),z+o*math.sin(.33)+q*math.cos(.33)
        if math.hypot(xx,zz)<150:s_=165/max(1,math.hypot(xx,zz));xx,zz=xx*s_,zz*s_
        occ.append((xx,zz,30));hh=h*random.uniform(.985,1)
        if k:put(xx,zz,46,hh,34,.33,1);put(xx,zz,20,hh+4,16,.33,1)
        else:put(xx,zz,22,hh,30,.33,0);put(xx,zz+1,31,hh-3,17,.33,0);put(xx,zz,8,hh+4,8,.33,0)
print(names)
NR=len(city)
tries=0
while len(occ)<150 and tries<14000:
    tries+=1;a=random.random()*6.283;r=random.uniform(1100,2100);x,z=r*math.sin(a),-r*math.cos(a);ne=max(0,math.cos(a-.95));west=max(0,math.cos(a+1.75))
    if random.random()<west*.95 or not free(x,z,46) or plot(x,z) or scene(x,z):continue
    if max(abs(x),abs(z))<1190 and (f(sW,x,z)>75 or f(sP,x,z)>70):continue
    ry=random.choice((0,1.571))+random.uniform(-.25,.25)+.33;occ.append((x,z,46))
    if random.random()<.35+ne*.45 and r>420:
        h=random.uniform(38,95)+ne*random.random()*65;w,d=random.uniform(34,62),random.uniform(26,40);put(x,z,w,h,d,ry,1);put(x+4,z,w*.5,h+5,d*.5,ry,1)
    else:
        n=random.randint(2,5);h=random.uniform(52,128)+random.random()**3*45
        for i in range(n):
            o=(i-(n-1)/2)*30;xx,zz=x+o*math.cos(ry),z-o*math.sin(ry);hh=h*random.uniform(.94,1);put(xx,zz,19,hh,24,ry,0);put(xx+3*math.sin(ry),zz+3*math.cos(ry),24,hh-3,14,ry,0);put(xx,zz,7,hh+5,7,ry,0)
for x,z,w,h,d,rot,sd in HOUSES:
    put(x,z,w,h,d,rot,2);occ.append((x,z,4)) if 0 else None
    q=rl(-sd*w*.2,random.choice((-1,1))*d*.26,rot);put(x+q[0],z+q[1],3.6,2.6,3.8,rot,2);city[-1].append(h)
    if random.random()<.8:q=rl(sd*w*.25,random.uniform(-.3,.3)*d,rot);put(x+q[0],z+q[1],1.7,1.6,1.7,rot,2);city[-1].append(h)
hg={}
for x,z,*_ in HOUSES:hg.setdefault((int(x//40),int(z//40)),1)
lg={};low=0;tries=0
while low<1500 and tries<90000:
    tries+=1;a=random.random()*6.283;r=random.uniform(215,1900);x,z=r*math.sin(a),-r*math.cos(a);nz=math.sin(x*.0061+1)*math.sin(z*.0073+2)
    if plot(x,z) or scene(x,z) or nz<random.uniform(-.75,.45) or any((x-p)**2+(z-q)**2<48**2 for p,q,_ in occ):continue
    if max(abs(x),abs(z))<1190 and (f(sW,x,z)>120 or f(sP,x,z)>118):continue
    if (int(x//40),int(z//40)) in hg:continue
    c_=lg.setdefault((int(x//24),int(z//24)),[0]);
    if c_[0]>1:continue
    c_[0]+=1
    w=random.uniform(9,19);h=random.choice((6.5,10,10,13,16,20));d=w*random.uniform(.7,1.2);ry=.33+random.choice((0,1.571));put(x,z,w,h,d,ry,2);low+=1
    c0,s0=math.cos(ry),math.sin(ry);ux,uz=random.choice((-1,1))*w*.28,random.choice((-1,1))*d*.28
    if r<1300 and random.random()<.75:put(x+ux*c0-uz*s0,z+ux*s0+uz*c0,3.2,2.5,3.6,ry,2);city[-1].append(h);
    if r<900 and random.random()<.7:put(x-ux*c0-uz*s0*.4,z-ux*s0+uz*c0*.4,1.7,1.6,1.7,ry,2);city[-1].append(h)
lamps=[]
for p,w in roads:
    acc=0;sd=1
    for a,b in zip(p,p[1:]):
        L=math.dist(a,b);n=max(1,int(L//6))
        for q in range(n):
            acc+=L/n
            if acc>27:
                acc=0;sd=-sd;nx,nz=(b[1]-a[1])/L,-(b[0]-a[0])/L;t=q/n;x,z=a[0]+(b[0]-a[0])*t+nx*sd*(w/2+1),a[1]+(b[1]-a[1])*t+nz*sd*(w/2+1)
                if math.hypot(x,z)<1500 and (max(abs(x),abs(z))>1190 or f(sW,x,z)<120):lamps.append((round(x,1),round(z,1)))
print('lamps',len(lamps));paths=[]
for p,w in roads:
    run=[]
    for i,(x,z) in enumerate(p):
        dry=max(abs(x),abs(z))>1190 or f(sW,x,z)<108
        if dry and (i%4==0 or i==len(p)-1):run.append((round(x,1),round(z,1)))
        if not dry or i==len(p)-1:
            if len(run)>5:paths.append(dict(p=run,w=w))
            run=[]
json.dump(dict(city=city,lamps=lamps,paths=paths),open('crown/a/city.json','w'),separators=(',',':'))
k_=0;tries=0
while k_<34 and tries<4000: # mid-rise nearer in, always below the camera
    tries+=1;a=random.random()*6.283;r=random.uniform(250,640);x,z=r*math.sin(a),-r*math.cos(a)
    if plot(x,z) or scene(x,z) or f(sW,x,z)>110 or f(sP,x,z)>95 or not free(x,z,34):continue
    ry=random.choice((0,1.571))+.33;occ.append((x,z,24));h=random.uniform(18,46);w,d=random.uniform(22,40),random.uniform(15,22);kd=random.choice((0,0,1));put(x,z,w,h,d,ry,kd);put(x+3,z,w*.3,h+4,d*.4,ry,kd);k_+=1
trees=[];cg={}
for x,z,w,h,d,*_ in [q for q in city if len(q)<8]:cg.setdefault((int(x//40),int(z//40)),[]).append((x,z,max(w,d)*.62+3))
def clear(x,z):
    i,j=int(x//40),int(z//40);return all((x-a)**2+(z-b)**2>c*c for u in(-1,0,1) for v in(-1,0,1) for a,b,c in cg.get((i+u,j+v),()))
tries=0
while len(trees)<6200 and tries<300000:
    tries+=1;r=1150*random.random()**.8;a=random.random()*6.283;x,z=r*math.sin(a),r*math.cos(a);nz=math.sin(x*.013+3)*math.sin(z*.011)+math.sin(x*.031)*math.sin(z*.027+1)*.6
    if plot(x,z) or f(sW,x,z)>120 or f(sP,x,z)>120 or f(sB,x,z)>126 or nz<random.uniform(-.7,.7) or not clear(x,z):continue
    trees.append((round(x,1),round(z,1),random.choice((0,1,1,2,0,3 if random.random()<.3 else 2)),round(random.uniform(.6,1.25),2)))
for i in range(420):
    r=random.uniform(150,620);a=random.random()*6.283;x,z=r*math.sin(a),r*math.cos(a)
    if plot(x,z) or f(sW,x,z)>120 or f(sP,x,z)>122 or not clear(x,z):continue
    trees.append((round(x,1),round(z,1),4,round(random.uniform(.8,1.8),2)))
BL=[(322,655,40),(398,678,40),(236,592,52),(292,520,30),(322,540,30),(352,560,28),(486,470,36),(452,610,40),(556,548,30),(222,476,34),(-236,612,40),(-398,602,42),(-330,530,32),(-120,600,30),(-308,650,34)]
for p,w in STREETS:
    for a in p[1::2]:
        for sd in(-1,1):
            if random.random()<.5:trees.append((round(a[0]+random.uniform(-1,1)+sd*3.9,1),round(a[1]+random.uniform(-1,1)+sd*1.4,1),random.choice((0,1,2,2)),round(random.uniform(.42,.8),2)))
for x,z,*_ in HOUSES:
    if random.random()<.55:trees.append((round(x+random.uniform(-9,9),1),round(z+random.uniform(-9,9),1),random.choice((3,4,2,4)),round(random.uniform(.5,.9),2)))
tries=n_=0
while n_<4300 and tries<120000:
    tries+=1;u,v=random.uniform(-640,740),random.uniform(40,790);x,z=uv(u,v)
    if not scene(x,z) or plot(x,z) or max(abs(x),abs(z))>1185 or f(sW,x,z)>116 or f(sP,x,z)>121 or any(math.hypot(u-a,v-b)<c for a,b,c in BL) or v>620 and random.random()<.6:continue
    if abs(u-305)<150 and abs((u-305)*.812+(v-205)*.584)<22:continue
    trees.append((round(x,1),round(z,1),random.choice((0,1,2,1)),round(random.uniform(.85,1.7),2)));n_+=1
def row(pts,step,kinds,sc,j=1.4):
    p=spl([T(q) for q in pts],20);acc=0
    for a,b in zip(p,p[1:]):
        acc+=math.dist(a,b)
        if acc>step:acc=0;trees.append((round(b[0]+random.uniform(-j,j),1),round(b[1]+random.uniform(-j,j),1),random.choice(kinds),round(random.uniform(*sc),2)))
row([(10,395),(130,335),(250,292),(400,258),(560,250),(650,238),(850,222),(985,232)],3.4,(0,1,2,3,1),(.6,1.0));row([(25,405),(250,303),(480,262),(660,246)],3.2,(4,),(.9,1.6))
row([(195,738),(530,738),(880,738)],5.6,(0,1,2),(.5,.72),.5);row([(195,728),(880,728)],3.2,(4,),(.6,.95),.4);row([(960,520),(962,600),(955,680)],4.5,(3,),(.8,1.05),.6);row([(335,708),(420,708)],3.6,(3,),(.7,.9),.4)
for p,k,q in(((500,358),2,.55),((525,337),0,.55),((562,322),1,.55),((592,310),2,.55),((622,300),0,.5),((720,420),0,.6),((690,455),2,.5),((730,360),1,.6),((785,502),0,.62),((820,500),2,.5),((240,650),1,.6),((555,655),1,.65),((765,672),3,.8),((912,585),3,.8),((490,420),3,.7),((340,480),4,1.2),((160,615),4,1.4),((525,430),4,1.1)):x,z=T(p);trees.append((round(x,1),round(z,1),k,q))
def seg(t,a,b,w):
    dx,dz=b[0]-a[0],b[1]-a[1];q=max(-.15,min(.75,((t[0]-a[0])*dx+(t[1]-a[1])*dz)/(dx*dx+dz*dz)));return math.hypot(t[0]-a[0]-dx*q,t[1]-a[1]-dz*q)<w+4*max(q,0)
trees=[t for t in trees if (f(sP,t[0],t[1])<124 or max(abs(t[0]),abs(t[1]))>1190 or plot(t[0],t[1])) and not(seg(t,(1,-49),(-30,-36),6) or seg(t,(30,-58),(62,-20),6) or seg(t,(-9,21),(9,-6),5.5))]
json.dump(trees,open('crown/a/trees.json','w'),separators=(',',':'))
ao=np.zeros((2048,2048),np.float32)
for x,z,k,q in trees:cv2.circle(ao,tuple(v//16 for v in g.px(x,z)),max(1,int((1.6 if k>2 else 3.4)*q*g.k)),1,-1)
for x,z,w,h,d,ry,k in [q for q in city if len(q)<8]:
    if abs(x)<1190 and abs(z)<1190:c=cv2.boxPoints(((g.px(x,z)[0]/16,g.px(x,z)[1]/16),(w*g.k+3,d*g.k+3),math.degrees(-ry)));cv2.fillPoly(ao,[np.int32(c)],1)
ao=cv2.GaussianBlur(ao,(0,0),1.8)
cv2.imwrite('crown/a/golf1.webp',np.dstack([g.sdf(W,12),g.sdf(B,8),g.sdf(F,20)]),[64,88]);cv2.imwrite('crown/a/golf2.webp',np.dstack([np.clip(ao*200,0,255).astype(np.uint8),CL,g.sdf(P,6)]),[64,88])
print(len(city),len(trees),len(occ))
for t_ in range(4): # sun in the west-south-west; its disc is painted out here and drawn by the shader
    a=cv2.imread(f'out/sky{t_}.ppm');a=np.roll(a,-int(65.4/360*4096),1) if t_==2 else a[:,::-1].copy()
    if t_<2:
        l=cv2.GaussianBlur(a.min(2),(0,0),3);_,v,_,p=cv2.minMaxLoc(l);H,W_=l.shape;m=np.zeros((H,W_),np.uint8);el=(1-p[1]/H)**2*90;print('sun',t_,v,'az',p[0]/W_*360-180,'el',el);cv2.ellipse(m,p,(int(W_*5.5/360/math.cos(math.radians(el))),int(H*.075)),0,0,360,255,-1)
        b=cv2.inpaint(cv2.resize(a,None,fx=.25,fy=.25),(cv2.resize(m,None,fx=.25,fy=.25)>60).astype(np.uint8)*255,6,cv2.INPAINT_TELEA);b=cv2.resize(cv2.GaussianBlur(b,(0,0),5),(W_,H));w=cv2.GaussianBlur(m,(0,0),24)[...,None]/255.;a=(a*(1-w)+b*w).astype(np.uint8)
    if t_==2:a=np.clip(a*np.array((1.0,1.02,.9)),0,255).astype(np.uint8)
    a=a.astype(np.float32);b,gr,r_=cv2.split(a);mn=(b+r_)*.5;up=np.clip(mn*(.99 if t_<2 else .95)-gr,0,None);gr+=up;r_-=up*.55;k=np.linspace(1,0,a.shape[0],dtype=np.float32)[:,None]  # no violet in the haze
    if t_==2:b*=1.10;r_*=.97
    if t_<2:b*=1+.03*(1-k);r_*=1-.05*(1-k)
    a=np.clip(cv2.merge([b,gr,r_]),0,255).astype(np.uint8)
    cv2.imwrite(f'crown/a/sky{t_}.webp',a,[64,88 if t_<3 else 92])
cv2.imwrite('out/m.jpg',np.hstack([cv2.resize(cv2.imread('crown/a/golf1.webp'),(800,800)),cv2.resize(cv2.imread('crown/a/sky1.webp'),(800,800))]))
