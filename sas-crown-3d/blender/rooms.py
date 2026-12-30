from lib import *
H=3.25;GW,GD,GR=21.5,18,6
def mats():
    global marble,herr,wal,trav,deck,green,amber,white,plaster,dark,bronze,gold,linen,sheet,boucle,rust,taupe,leather,black,oak,velvet,led,shade,glass,terra,leafm,leafd,stem,frame,curt,peach,ceilm,rug1,rug2,rug3,art1,art2,art3,porc,steel,water,flame,orange,down,rose,paper,slat,pianoW,pianoB,ambG
    marble=mat('marble',tex='marble',scale=5.2,rough=.09,rot=.6);herr=mat('herring',tex='herring',scale=1.5,rough=.16,rot=.785);wal=mat('walnut',tex='walnut',scale=2.2,rough=.28)
    trav=mat('travertine',tex='travertine',scale=2.4,rough=.35);deck=mat('deck',tex='deck',scale=1.3,rough=.24);green=mat('green',tex='green',scale=1.7,rough=.06);amber=mat('amber',tex='amber',scale=1,rough=.3,emit=1.25)
    white=mat('white',(236,230,220),.55);plaster=mat('plaster',(232,222,208),.7);dark=mat('dark',(38,26,22),.45);bronze=mat('bronze',(142,86,48),.32,.9);gold=mat('gold',(214,160,82),.18,1)
    frame=mat('frame',(52,32,24),.35,.6);linen=mat('linen',(222,208,190),.85,sheen=.3);sheet=mat('sheet',(240,236,230),.8,sheen=.2);boucle=mat('boucle',(226,208,182),.95,sheen=.4,bump=(5,.55));rust=mat('rust',(196,88,32),.85,sheen=.5);taupe=mat('taupe',(150,130,114),.85,sheen=.3)
    leather=mat('leather',(122,66,38),.36);black=mat('black',(26,24,24),.35);oak=mat('oak',(166,112,72),.4);velvet=mat('velvet',(18,96,72),.75,sheen=.8);led=mat('led',(255,240,216),.5,emit=11,ecol=(1,.82,.6));shade=mat('shade',(255,236,208),.8,emit=4.5,ecol=(1,.76,.5))
    down=mat('down',(255,240,220),.5,emit=26,ecol=(1,.83,.62));terra=mat('terracotta',(186,92,58),.7);leafm=mat('leaf',(84,130,62),.42);leafd=mat('leafd',(62,112,58),.4);stem=mat('stem',(92,66,46),.8);curt=mat('curtain',(236,228,216),.9,sheen=.3)
    peach=mat('peach',(222,158,108),.85,sheen=.4);ceilm=mat('ceil',(238,228,212),.8);rug1=mat('rug1',tex='rug1',rough=.95);rug2=mat('rug2',tex='rug2',rough=.95);rug3=mat('rug3',tex='rug3',rough=.95);art1=mat('art1',tex='art1',rough=.6);art2=mat('art2',tex='art2',rough=.6);art3=mat('art3',tex='art3',rough=.6)
    porc=mat('porcelain',(244,242,238),.08);steel=mat('steel',(120,120,124),.2,1);water=mat('water',(90,226,232),.04,emit=1.5,ecol=(.12,.78,.86));flame=mat('flame',(255,170,80),.5,emit=16,ecol=(1,.42,.1));orange=mat('orangefruit',(226,120,30),.5);paper=mat('paper',(236,230,214),.8);slat=mat('slat',(70,40,26),.4)
    pianoW=mat('pianow',(240,236,230),.07,coat=1);pianoB=mat('pianob',(14,13,14),.06,coat=1)
def wallx(x0,x1,z,m1,m2=None,t=.16,door=None,h=H,base=True):
    """wall along x at z; m1 faces -z side, m2 faces +z"""
    m2=m2 or m1;segs=[(x0,x1)] if not door else [(x0,door[0]),(door[1],x1)]
    for a,b in segs:
        if b-a<.02:continue
        box(a,b,z-t/2,z,0,h,m1,kind=.5,name='wall');box(a,b,z,z+t/2,0,h,m2,kind=.5,name='wall')
    if door:
        a,b=door;box(a,b,z-t/2,z,2.4,h,m1,kind=.5);box(a,b,z,z+t/2,2.4,h,m2,kind=.5)
        for q in(a,b-.05):box(q,q+.05,z-t/2-.02,z+t/2+.02,0,2.42,white,kind=.5)
        box(a,b,z-t/2-.02,z+t/2+.02,2.38,2.44,white,kind=.5)
def wallz(z0,z1,x,m1,m2=None,t=.16,door=None,h=H):
    """m1 faces -x, m2 faces +x"""
    m2=m2 or m1;segs=[(z0,z1)] if not door else [(z0,door[0]),(door[1],z1)]
    for a,b in segs:
        if b-a<.02:continue
        box(x-t/2,x,a,b,0,h,m1,kind=.5,name='wall');box(x,x+t/2,a,b,0,h,m2,kind=.5,name='wall')
    if door:
        a,b=door;box(x-t/2,x,a,b,2.4,h,m1,kind=.5);box(x,x+t/2,a,b,2.4,h,m2,kind=.5)
        for q in(a,b-.05):box(x-t/2-.02,x+t/2+.02,q,q+.05,0,2.42,white,kind=.5)
        box(x-t/2-.02,x+t/2+.02,a,b,2.38,2.44,white,kind=.5)
def shell():
    """window frames: the same outline as the tower glass"""
    p=outline(GW,GD,GR,12);L=[0]
    q=p+[p[0]]
    for a,b in zip(q,q[1:]):L.append(L[-1]+math.dist(a,b))
    n=36;out=[]
    def at(s):
        s%=L[-1]
        for i in range(len(L)-1):
            if L[i+1]>=s:t=(s-L[i])/max(L[i+1]-L[i],1e-6);return tuple(q[i][k]+t*(q[i+1][k]-q[i][k]) for k in(0,1)),math.atan2(q[i+1][1]-q[i][1],q[i+1][0]-q[i][0])
    for i in range(n):
        (x,z),a=at(L[-1]*i/n);box(x-.045,x+.045,z-.09,z+.09,0,H,frame,rot=-a,name='mullion',kind=.5);out.append((x,z,a))
    for h0,h1,w in((0,.1,.07),(H-.12,H,.07)):
        for (x,z),(X,Z) in zip(p,p[1:]+p[:1]):
            if math.dist((x,z),(X,Z))<.01:continue
            tube([(x,z,(h0+h1)/2),(X,Z,(h0+h1)/2)],w,frame,seg=4)
    return at,L[-1]
def curtain(at,s0,s1,inset=.28):
    n=int(abs(s1-s0)*26);pts=[]
    for i in range(n+1):
        (x,z),a=at(s0+(s1-s0)*i/n);nx,nz=-math.sin(a),math.cos(a)
        w=inset+.05*math.sin(i*1.05)+.012*math.sin(i*.37);pts.append((x+nx*w,z+nz*w))
    ribbon(pts,.02,H-.03,curt)
def sof(p):return p
def ceiling(rings,strips,spots,hole=None):
    o=poly(outline(GW,GD,GR),H,H+.1,ceilm,name='ceil');o['ceil']=1
    for cx,cz,r in rings:
        for a in(arc(cx,cz,r-.05,r+.05,H-.035,H+.02,0,360,led,.01,96),arc(cx,cz,r+.05,r+.09,H-.06,H+.02,0,360,ceilm,.005,96),arc(cx,cz,r-.09,r-.05,H-.06,H+.02,0,360,ceilm,.005,96)):a['ceil']=1
    for x0,z0,x1,z1 in strips:
        d=math.dist((x0,z0),(x1,z1));a=math.atan2(z1-z0,x1-x0);cx,cz=(x0+x1)/2,(z0+z1)/2
        o=box(cx-d/2,cx+d/2,cz-.045,cz+.045,H-.03,H+.01,led,rot=-a);o['ceil']=1
    for x,z in spots:
        o=cyl(x,z,H-.012,H+.01,.05,down,seg=16);o['ceil']=1;o=lathe(x,z,H-.02,[(.055,0),(.075,0),(.075,.03),(.055,.03),(.055,0)],white,20,cap=False);o['ceil']=1
def vase(x,z,h,s=1,m=None,pr=None):
    lathe(x,z,h,[(a*s,b*s) for a,b in(pr or[(.06,0),(.11,.05),(.13,.14),(.11,.24),(.05,.32),(.045,.36),(.06,.39),(.045,.385)])],m or white)
def sprig(x,z,h,H=.6,n=60,seed=1,L=.09,m=None):shrub(x,z,h,H,.5*H/.6,int(n*1.9),L*1.25,m or leafm,stem,seed=seed,trunk=.45)
def lamp(x,z,h,s=1):
    lathe(x,z,h,[(.07*s,0),(.11*s,.05*s),(.12*s,.13*s),(.08*s,.22*s),(.02*s,.27*s),(.015*s,.34*s)],white);lathe(x,z,h+.3*s,[(.17*s,0),(.135*s,.24*s),(.13*s,.24*s),(.165*s,0)],shade)
def floorlamp(x,z):
    cyl(x,z,0,.04,.19,marble);cyl(x,z,.04,1.35,.014,gold,seg=12);lathe(x,z,1.32,[(.26,0),(.2,.32),(.195,.32),(.255,0)],shade)
def bed(x,z,yaw,head,throw=None,w=1.95,l=2.15):
    """head at (x,z), extends along yaw 0:+z  90:-x"""
    a0=set(bpy.data.objects)
    box(x-w/2-.05,x+w/2+.05,z+.02,z+l,.08,.34,taupe,.04);box(x-w/2,x+w/2,z+.04,z+l-.02,.34,.6,sheet,.1,seg=4)
    # duvet with a soft edge
    bm=bmesh.new();N,Mz=22,24;V=[]
    for i in range(N+1):
        r=[]
        for j in range(Mz+1):
            u=(i/N*2-1);v=j/Mz;X=u*(w/2+.09);Z=.72+v*(l-.72+.06);d=max(0,abs(X)-w/2+.03)/.12;e=max(0,Z-(l-.05))/.11
            drop=.34*min(1,d*d+e*e);r.append(bm.verts.new(P(x+X+.012*math.sin(Z*17+u*3)*min(1,d),z+Z,.655-drop+.012*math.sin(X*5+Z*3)+.007*math.sin(X*13-Z*9))))
        V.append(r)
    for i in range(N):
        for j in range(Mz):bm.faces.new((V[i][j],V[i+1][j],V[i+1][j+1],V[i][j+1]))
    finish(bm,'duvet',sheet)
    bm=bmesh.new();V=[]
    for i in range(N+1):
        r=[]
        for j in range(7):
            u=(i/N*2-1);X=u*(w/2+.105);Z=1.25+j/6*.62;d=max(0,abs(X)-w/2+.03)/.13;r.append(bm.verts.new(P(x+X,z+Z,.672-.33*min(1,d*d)+.012*math.sin(X*5+Z*3)+.006*math.sin(X*11+j))))
        V.append(r)
    for i in range(N):
        for j in range(6):bm.faces.new((V[i][j],V[i+1][j],V[i+1][j+1],V[i][j+1]))
    finish(bm,"throw",throw or peach)
    n=9
    for i in range(n):box(x-w/2-.1+i*(w+.2)/n,x-w/2-.1+(i+1)*(w+.2)/n-.008,z-.13,z+.03,.1,1.3,head,.045,seg=4)
    for i,(dx,m) in enumerate(((-.62,taupe),(0,taupe),(.62,taupe))):cushion(x+dx,z+.17,.86,.62,.46,.2,m,0,-68)
    for dx in(-.47,.47):cushion(x+dx,z+.42,.79,.78,.48,.2,sheet,0,-52)
    cushion(x,z+.66,.77,.5,.3,.14,rust,0,-50)
    new=[o for o in bpy.data.objects if o not in a0]
    if yaw:
        M=Matrix.Translation(P(x,z,0))@Matrix.Rotation(math.radians(-yaw),4,'Z')@Matrix.Translation(-P(x,z,0))
        for o in new:o.data.transform(M)
def night(x,z,s=1):
    box(x-.28,x+.28,z-.02,z+.42,.06,.5,wal,.02);box(x-.3,x+.3,z-.03,z+.44,.5,.53,marble,.008);box(x-.26,x+.26,z+.42,z+.43,.3,.31,gold)
    lamp(x,z+.18,.53,1.15);box(x+.08*s,x+.24*s,z+.22,z+.36,.53,.56,dark,.005)
def armchair(x,z,yaw,seat=None):
    a0=set(bpy.data.objects);s=seat or black
    box(x-.3,x+.3,z-.3,z+.3,.34,.46,s,.05,seg=3)
    b=box(x-.29,x+.29,z-.06,z+.07,0,.52,s,.05,seg=3);b.data.transform(Matrix.Translation(P(0,-.27,.44))@Matrix.Translation(P(x,z,0))@Matrix.Rotation(math.radians(20),4,'X')@Matrix.Translation(-P(x,z,0)))
    for sx in(-1,1):
        X=x+sx*.35;tube([(X,z+.36,0),(X,z+.3,.58)],.02,oak);tube([(X,z-.42,0),(X,z-.3,.6)],.02,oak);box(X-.03,X+.03,z-.36,z+.36,.57,.605,oak,.012);tube([(X,z+.32,.32),(X,z-.36,.28)],.016,oak)
    tube([(x-.35,z+.32,.32),(x+.35,z+.32,.32)],.016,oak);tube([(x-.35,z-.36,.29),(x+.35,z-.36,.29)],.016,oak)
    turn(a0,x,z,yaw)
def turn(a0,x,z,yaw):
    M=Matrix.Translation(P(x,z,0))@Matrix.Rotation(math.radians(yaw),4,'Z')@Matrix.Translation(-P(x,z,0))
    for o in [o for o in bpy.data.objects if o not in a0]:o.data.transform(M)
def lounge(x,z,yaw):
    """swivel lounge chair with a leather shell"""
    a0=set(bpy.data.objects);bm=bmesh.new();N=14;prof=[(.36,.40),(.3,.39),(.12,.35),(-.08,.35),(-.22,.42),(-.3,.58),(-.36,.78),(-.43,.98),(-.46,1.06)]
    for off,m,wd in((0,leather,.33),(-.05,oak,.37)):
        bm=bmesh.new();V=[]
        for k,(a,h) in enumerate(prof):
            r=[]
            for i in range(N+1):
                u=i/N*2-1;wing=.16*abs(u)**3*(1 if k<6 else .5);r.append(bm.verts.new(P(x+u*wd,z+a-(off if k>3 else 0)+(.1*abs(u)**3 if k>4 else 0),h+wing+(off if k<=4 else 0)+(.018*math.cos(u*9) if m is leather else 0))))
            V.append(r)
        for a,b in zip(V,V[1:]):
            for i in range(N):bm.faces.new((a[i],a[i+1],b[i+1],b[i]))
        o=finish(bm,'lounge',m);q=o.modifiers.new('s','SOLIDIFY');q.thickness=.055 if m is leather else .015;s=o.modifiers.new('b','SUBSURF');s.levels=s.render_levels=1
    cyl(x,z,.05,.34,.03,black,seg=12)
    for i in range(5):a=i*1.2566;tube([(x,z,.1),(x+.33*math.cos(a),z+.33*math.sin(a),.03)],.018,steel,seg=6)
    turn(a0,x,z,yaw)
def dchair(x,z,yaw,m=None):
    a0=set(bpy.data.objects);m=m or black
    box(x-.23,x+.23,z-.22,z+.24,.42,.5,m,.035,seg=3);box(x-.23,x+.23,z-.26,z-.19,.5,.92,m,.033,seg=3)
    for sx in(-1,1):
        for zz in(-.2,.2):cyl(x+sx*.19,z+zz,0,.43,.014,dark,.02,seg=8)
    turn(a0,x,z,yaw)
def plates(x,z,yaw=0):
    lathe(x,z,.765,[(.02,0),(.09,.004),(.135,.016),(.13,.018),(.09,.008),(0,.006)],porc);lathe(x,z,.775,[(.02,0),(.06,.004),(.095,.014),(.09,.015),(0,.006)],porc)
    lathe(x+.18*math.cos(yaw),z+.18*math.sin(yaw),.765,[(.03,0),(.004,.006),(.004,.08),(.032,.12),(.034,.17),(.031,.17),(.028,.12),(0,.09)],glassm(),16)
def glassm():return mat('clear',(235,240,242),.04,trans=1)
def stool(x,z):
    cyl(x,z,0,.025,.2,bronze,bev=.008);cyl(x,z,.02,.68,.025,bronze,seg=12);arc(x,z,.13,.15,.26,.28,0,360,bronze,.006,28);lathe(x,z,.66,[(.12,0),(.19,.02),(.2,.05),(.19,.085),(.15,.1),(0,.1)],leather)
def pendant(x,z,h,r=.17):
    cyl(x,z,h+r,H,.004,black,seg=6);cyl(x,z,H-.03,H,.05,bronze,seg=16);lathe(x,z,h-r*.75,[(r*.62,0),(r*.92,.05),(r,.13),(r*.85,.22),(r*.4,.285),(.02,.31)],shade)
def piano(x,z,yaw,body,s=1):
    a0=set(bpy.data.objects)
    pts=[(-.74,.62),(.74,.62),(.74,.2)]+[(.74-.62*(t/10)**1.0*(.5-.5*math.cos(math.pi*t/10))-.0,.2-1.25*t/10) for t in range(1,11)]+[(.02,-1.2),(-.25,-1.27),(-.55,-1.22),(-.74,-1.02)]
    pts=[(x+a*s,z+b*s) for a,b in pts];poly(pts,.62*s,.94*s,body,kind=1)
    poly([(x+(a-x)*.95,z+(b-z)*.95) for a,b in pts if b<z+.3*s],.941*s,.945*s,gold,kind=1)
    lid=poly([p for p in pts if p[1]<z+.25*s],0,.025,body,kind=1);lid.data.transform(Matrix.Translation(P(x-.74*s,z,.96*s))@Matrix.Rotation(math.radians(-38),4,'Y')@Matrix.Translation(-P(x-.74*s,z,0)))
    tube([(x+.55*s,z-.1*s,.95*s),(x+.32*s,z-.1*s,1.76*s)],.012,body)
    box(x-.74*s,x+.74*s,z+.5*s,z+.78*s,.6*s,.72*s,body,.015);box(x-.64*s,x+.64*s,z+.6*s,z+.77*s,.72*s,.735*s,porc)
    for i in range(36):
        if i%7 in(0,1,3,4,5):box(x+(-.62+i*.0345)*s+.02,x+(-.62+i*.0345)*s+.036,z+.6*s,z+.69*s,.735*s,.747*s,black)
    box(x-.34*s,x+.34*s,z+.34*s,z+.36*s,.95*s,1.17*s,body,.005)
    for a,b in((-.6,.5),(.6,.5),(-.3,-1.0)):lathe(x+a*s,z+b*s,0,[(.03,0),(.035,.05),(.045,.4*s),(.07,.62*s)],body,16)
    box(x-.36,x+.36,z+1.0*s,z+1.34*s,.44,.52,black,.03)
    for a in(-.3,.3):
        for b in(1.05,1.28):cyl(x+a,z+b*s,0,.45,.015,body,seg=8)
    turn(a0,x,z,yaw)
def pot(x,z,s=1,yaw=0):
    place('DiffuseTransmissionPlant',x,z,0,s,yaw,want=['pot','leaves','dirt'],remap=lambda n,me:leafd if 'leaves' in n else terra,plant=False,dec=.3)
def ptree(x,z,H=1.9,seed=3,L=.11,n=520,sp=.52):
    lathe(x,z,0,[(.2,0),(.27,.06),(.28,.2),(.25,.42),(.23,.42),(.24,.36),(0,.36)],white);shrub(x,z,.34,H-.34,sp,n,L,leafm,stem,'tree',seed)
def books(x,z,h,yaw=0):
    a0=set(bpy.data.objects);box(x-.13,x+.13,z-.09,z+.09,h,h+.03,dark,.004);box(x-.11,x+.12,z-.08,z+.085,h+.03,h+.055,rust,.004);turn(a0,x,z,yaw)
def opencore(right=True):
    c=rect(outline(GW-.8,GD-.8,GR-.4),-20,-2.7,-20,-3.7);poly(c,0,H,wal,kind=.5,name='core')
    for sx in(-1,1):box(-5.75+(sx-1)*.46,-5.75+(sx-1)*.46+.9,-3.72,-3.66,0,2.35,bronze,.006,kind=.5)
    box(-6.8,-6.67,-3.74,-3.6,0,2.48,dark);box(-4.83,-4.7,-3.74,-3.6,0,2.48,dark);box(-6.8,-4.7,-3.74,-3.6,2.35,2.48,dark);box(-4.4,-4.33,-3.7,-3.68,1.1,1.25,gold)
def residence():
    g=outline(GW,GD,GR);at,L=shell()
    poly(rect(g,-20,20,-20,1.2),-.05,0,marble,name='floor');poly(rect(g,1.9,20,1.2,1.7),-.05,0,marble)
    poly(rect(g,-20,-3.6,1.2,20),-.05,.002,herr);poly(rect(g,1.9,20,1.7,20),-.05,.002,herr);poly(rect(g,-3.6,1.9,1.2,20),-.05,.002,trav)
    poly(rect(g,-20,-3.6,-1.6,1.2),0,.002,herr)
    opencore()
    wallx(1.9,10.66,1.7,white,wal,door=(2.35,3.3));wallz(1.2,8.95,1.9,trav,white);wallx(-3.6,1.9,1.2,plaster,trav,door=(-3.2,-2.3));wallz(-1.6,8.95,-3.6,white,trav,door=(-1.35,-.45));wallx(-10.6,-3.6,-1.6,plaster,wal)
    # feature wall and console
    box(-2.2,.8,-3.0,-2.74,0,H,plaster,.01,kind=.5);box(-1.15,-.15,-2.74,-2.69,1.05,2.3,dark,.008);box(-1.1,-.2,-2.69,-2.68,1.1,2.25,art1,uvfit=True)
    box(-1.65,.65,-2.66,-2.18,.72,.84,wal,.006);box(-1.68,.68,-2.68,-2.16,.84,.875,marble,.006);box(-1.6,-1.5,-2.64,-2.2,0,.72,bronze,.004);box(.5,.6,-2.64,-2.2,0,.72,bronze,.004);box(-1.5,.5,-2.62,-2.24,.1,.13,wal)
    vase(-1.3,-2.44,.875,1.1);vase(-1.0,-2.4,.875,.85);vase(.3,-2.42,.875,1,gold,[(.06,0),(.065,.01),(.02,.04),(.02,.09),(.1,.17),(.105,.22),(.03,.3),(.025,.36),(.07,.42),(.06,.415)])
    # kitchen wall on the core
    for i in range(5):
        z=-8.15+i*.72;m=wal
        box(-2.72,-2.2,z,z+.7,.08,2.75,m,.006)
        if i in(1,2):
            box(-2.2,-2.185,z+.06,z+.64,1.35,1.85,black,.004);box(-2.2,-2.185,z+.06,z+.64,.8,1.28,black,.004);box(-2.185,-2.16,z+.1,z+.6,1.76,1.785,steel);box(-2.185,-2.16,z+.1,z+.6,1.19,1.215,steel)
        else:box(-2.2,-2.17,z+.6,z+.62,1.0,1.7,gold)
    box(-2.72,-2.16,-8.2,-4.5,0,.08,black);box(-2.72,-2.2,-8.2,-4.5,2.75,H,green)
    # island
    box(-1.3,1.55,-5.75,-4.7,.9,.95,green,.004);box(1.5,1.55,-5.75,-4.7,0,.9,green,.002);box(-1.3,-1.25,-5.75,-4.7,0,.9,green,.002);box(-1.25,1.5,-5.72,-5.02,.1,.9,wal);box(-1.25,1.5,-5.05,-5.01,.1,.13,led)
    for x in(-.6,.75):stool(x,-4.45)
    tube([(-.6,-5.5,.95),(-.6,-5.5,1.3),(-.6,-5.46,1.36),(-.6,-5.36,1.38),(-.6,-5.28,1.35),(-.6,-5.27,1.28)],.013,gold);box(-.95,-.25,-5.45,-5.1,.948,.953,black)
    lathe(.15,-5.2,.95,[(.05,0),(.16,.05),(.18,.09),(.165,.09),(.04,.015)],porc)
    for i in range(5):a=i*1.3;lathe(.15+.07*math.cos(a),-5.2+.07*math.sin(a),.97,[(0,0),(.035,.012),(.045,.045),(.035,.075),(0,.088)],orange,12)
    vase(.85,-5.35,.95,1);sprig(.85,-5.35,1.25,.62,80,3);box(.95,1.3,-5.05,-4.85,.95,.975,dark,.004)
    # dining
    box(-.9,2.2,-8.0,-7.0,.72,.76,marble,.008);box(-.45,-.2,-7.75,-7.25,0,.72,marble,.01);box(1.5,1.75,-7.75,-7.25,0,.72,marble,.01)
    for x in(-.35,.65,1.65):
        dchair(x,-6.72,180);dchair(x,-8.22,0);plates(x,-7.22,0);plates(x,-7.78,0);pendant(x,-7.5,1.75)
    vase(.3,-7.5,.76,.7);sprig(.3,-7.5,.98,.4,50,8)
    # round table by the island
    cyl(2.5,-4.9,.5,.54,.55,oak,bev=.012,seg=48);lathe(2.5,-4.9,0,[(.3,0),(.24,.5)],dark);vase(2.35,-5.0,.54,1);sprig(2.35,-5.0,.85,.7,70,11);box(2.55,2.85,-4.8,-4.58,.541,.55,paper)
    # sunken lounge
    cx,cz=5.0,-3.7
    arc(cx,cz,2.62,2.95,0,.012,0,360,oak,.003,96,kind=0);arc(cx,cz,2.95,3.0,0,.02,0,360,bronze,.003,96,kind=0)
    cyl(cx,cz,0,.006,2.62,marble,seg=96,kind=0);cyl(cx,cz,.006,.012,1.5,rug3b(),seg=64,kind=0)
    arc(cx,cz,1.35,2.25,.06,.42,-38,322-42,boucle,.09,120);arc(cx,cz,1.98,2.38,.06,.74,-38,322-42,boucle,.13,120)
    arc(cx,cz,2.1,2.36,.0,.07,-38,280,dark,.01,96)
    for a,m in((-22,rust),(8,linen),(30,taupe),(62,rust),(80,linen),(118,linen),(140,rust),(172,taupe),(196,linen),(214,rust),(244,linen),(262,rust)):
        q=math.radians(a);cushion(cx+1.88*math.cos(q),cz+1.88*math.sin(q),.62,.44,.44,.17,m,-a-90,-66)
    lathe(cx,cz,0,[(.5,0),(.56,.04),(.6,.3),(.6,.4),(.52,.42),(.48,.34),(0,.32)],dark,48);arc(cx,cz,.5,.62,.38,.43,0,360,bronze,.015,64)
    for i in range(15):
        a=i*2.4;r=.05+.3*math.sqrt(i/15);hh=.2+.24*R.random();lathe(cx+r*math.cos(a),cz+r*math.sin(a),.34,[(.03,0),(.055,.06),(.045,hh*.45),(.018,hh*.8),(0,hh)],flame,8)
    piano(8.35,-6.0,38,pianoW)
    pot(8.95,-2.6,1.55,40);shrub(2.9,-7.9,0,2.2,.75,420,.26,leafd,stem,seed=21,trunk=.35)
    cyl(8.9,.1,.004,.012,1.25,rug3b(),seg=64,kind=0);lounge(9.35,-.75,150);lounge(8.1,.72,-70);cyl(8.95,.15,.38,.41,.32,marble,seg=40);cyl(8.95,.15,.01,.38,.05,black);pot(8.98,.1,.0001)
    lathe(8.95,.12,.41,[(.05,0),(.08,.05),(.08,.12),(.07,.12)],white);sprig(8.95,.12,.5,.26,40,4,.08)
    # arc lamp
    tube([(10.0,.9,0),(10.0,.9,1.4),(9.9,.75,1.95),(9.6,.45,2.2),(9.25,.15,2.18),(9.05,-.05,2.02)],.016,gold);cyl(10.0,.9,0,.06,.18,marble);lathe(9.05,-.05,1.82,[(.24,0),(.22,.1),(.12,.18),(.02,.2)],gold);cyl(9.05,-.05,1.83,1.835,.2,shade,seg=24)
    box(6.6,8.9,1.56,1.62,.75,2.5,bronze,.006);box(6.65,8.85,1.55,1.56,.8,2.45,art2,uvfit=True)
    # master
    box(4.95,8.55,1.78,1.82,.0,.02,dark);box(5.1,8.1,1.785,1.82,.85,2.75,amber,uvfit=True)
    for a in((5.06,5.1,.81,2.79),(8.1,8.14,.81,2.79)):box(a[0],a[1],1.78,1.84,a[2],a[3],bronze)
    for h in(.81,2.75):box(5.06,8.14,1.78,1.84,h,h+.04,bronze)
    bed(6.6,1.97,0,taupe);night(5.1,1.86);night(8.1,1.86,-1);box(4.35,8.85,2.55,6.35,.002,.02,rug1,uvfit=True,kind=0)
    box(5.85,7.35,4.42,4.9,.34,.48,velvet,.06,seg=4);box(5.9,6.0,4.46,4.86,0,.34,bronze,.004);box(7.2,7.3,4.46,4.86,0,.34,bronze,.004);box(6.1,6.55,4.5,4.82,.48,.5,dark,.004);lathe(6.25,4.65,.5,[(.03,0),(.04,.05),(.037,.05),(0,.01)],porc,16);box(6.35,6.5,4.55,4.75,.5,.51,paper);cushion(7.0,4.66,.52,.42,.3,.09,peach)
    armchair(8.6,5.2,-75);armchair(7.7,6.9,-20);cyl(8.7,6.3,.48,.5,.27,marble,seg=36);cyl(8.7,6.3,0,.48,.02,black);lathe(8.7,6.3,.5,[(.03,0),(.04,.05),(.037,.05),(0,.01)],porc,16);floorlamp(6.6,7.6);ptree(9.6,2.7)
    box(2.0,2.55,4.3,8.0,0,2.6,wal,.006,kind=.5)
    for i in range(5):box(2.55,2.56,4.32+i*.74,5.02+i*.74,.1,2.56,wal,.002);box(2.56,2.58,4.95+i*.74,4.97+i*.74,1,1.5,gold)
    # guest
    bed(-7.0,-1.38,0,velvet);night(-8.45,-1.48);night(-5.55,-1.48,-1);box(-8.7,-5.3,-.7,2.4,.002,.018,rug3,uvfit=True,kind=0)
    box(-10.0,-9.5,.4,1.9,.7,.74,wal,.006);[cyl(-9.95+dx,.5+dz,0,.7,.015,black,seg=8) for dx in(0,.4) for dz in(0,1.3)];lamp(-9.75,.7,.74,1.1);dchair(-9.1,1.2,90,leather);books(-9.75,1.4,.74)
    armchair(-7.3,5.0,160);cyl(-6.5,5.4,.45,.47,.25,oak,seg=32);cyl(-6.5,5.4,0,.45,.02,black);pot(-8.7,4.2,1.3,80);floorlamp(-6.0,6.4)
    box(-4.25,-3.68,1.6,5.4,0,2.6,wal,.006,kind=.5);[box(-4.26,-4.25,1.62+i*.76,2.34+i*.76,.1,2.56,wal,.002) for i in range(5)]
    box(-7.7,-6.3,-1.52,-1.5,1.62,2.5,art3,uvfit=True)
    # bath
    box(-2.0,.9,1.28,1.85,.55,.8,wal,.006);box(-2.02,.92,1.28,1.87,.8,.84,marble,.005)
    for x in(-1.4,.3):lathe(x,1.58,.84,[(.12,0),(.21,.08),(.22,.13),(.2,.13),(.1,.03),(0,.02)],porc);tube([(x,1.36,.84),(x,1.36,1.1),(x,1.42,1.14),(x,1.5,1.1)],.012,gold)
    box(-1.9,.8,1.285,1.3,1.1,2.1,mat('mirror',(210,212,214),.02,1),uvfit=True)
    for a in((-1.93,-1.9,1.07,2.13),(.8,.83,1.07,2.13)):box(a[0],a[1],1.285,1.31,a[2],a[3],led)
    for h in(1.07,2.1):box(-1.93,.83,1.285,1.31,h,h+.03,led)
    vase(-.55,1.58,.84,.7);sprig(-.55,1.58,1.05,.36,45,5)
    lathe(-.85,6.9,0,[(.34,0),(.4,.03),(.47,.3),(.52,.56),(.5,.585),(.47,.56),(.4,.25),(.3,.14),(0,.13)],porc,56,sx=1.72,sz=1);tub=lathe(-.85,6.9,.42,[(.435,0),(0,.002)],mat('bathwater',(200,226,226),.03),48,sx=1.72)
    tube([(-.85,6.2,0),(-.85,6.2,.95),(-.85,6.3,1.0),(-.85,6.45,.97)],.016,gold);cyl(.55,6.9,0,.42,.2,marble);cushion(.55,6.9,.47,.3,.22,.07,sheet);cushion(.55,6.9,.53,.28,.2,.07,sheet)
    box(.35,1.8,2.4,2.43,0,2.2,glassm());box(.35,.38,2.4,4.2,0,2.2,glassm());box(.4,1.82,2.45,4.2,0,.04,marble);tube([(1.7,3.3,2.2),(1.3,3.3,2.2)],.012,gold);cyl(1.3,3.3,2.16,2.18,.14,gold)
    pot(-2.8,7.2,1.2,10);box(-2.6,-1.1,3.0,3.9,.002,.02,rug3b(),.004,kind=0)
    for a,b in((.012,.045),(.335,.365),(.445,.47),(.52,.545),(.79,.82),(.965,.99)):curtain(at,L*a,L*b)
    ceiling([(cx,cz,2.55),(6.6,4.4,0.0001+1.6),(-7,1.6,1.4)],[(-1.6,-6.4,2.4,-8.3+1.2),(-1.6,-5.6,2.6,-6.3),(2.2,1.98,10.2,1.98),(-10.2,-1.3,-4,-1.3),(-3.3,4.6,1.7,4.6),(-3.2,-2.2,-8.5,-2.2)],
      [(1.6,-1.2),(3.2,-.4),(6,.1),(8.3,-1.4),(9.0,-4),(7.2,-7),(4,-7.4),(2.2,-6),(-.6,-1.2),(-2.6,-1.6),(1,-3.6),(-1.4,-3.6),(3.6,3),(3.6,5),(5,6.6),(8.6,3.4),(9,5.4),(-8.6,3),(-5.3,3),(-7,4.8),(-2.4,2.6),(-.5,2.6),(-2.4,6.4),(.8,6.2),(-.8,7.6),(-7,-2.8),(-4.6,-2.8)])
def rug3b():return mat('rugplain',(214,200,182),.95,sheen=.3,bump=(4,.5))
def penthouse():
    g=outline(GW,GD,GR);at,L=shell()
    poly(rect(g,-20,20,-20,.9),-.05,0,marble,name='floor');poly(rect(g,3.6,20,.9,20),-.05,0,marble);poly(rect(g,-20,3.6,.9,20),-.05,.002,herr)
    opencore()
    wallx(-10.6,3.6,.9,trav,plaster,door=(-4.9,-3.95));wallz(-1.6,8.95,3.6,plaster,white);wallz(.9,8.95,-3.4,plaster,white)
    box(3.52,7.9,-1.7,-1.5,0,H,wal,.004,kind=.5)
    for i in range(22):x=8.1+i*.12;box(x,x+.05,-1.68,-1.52,0,H,slat,kind=.5)
    box(4.5,6.6,-1.76,-1.7,.75,2.45,gold,.006);box(4.55,6.55,-1.775,-1.75,.8,2.4,art2,uvfit=True)
    box(6.9,7.8,-2.2,-1.75,.0,.5,dark,.01);box(6.88,7.82,-2.22,-1.74,.5,.53,marble,.005);vase(7.55,-2.0,.53,.9,gold);books(7.15,-1.98,.53)
    # bar
    box(-2.72,-2.42,-8.0,-4.4,0,H,dark);[box(-2.42,-2.2,-7.9,-4.5,h,h+.03,wal) for h in(1.2,1.6,2.0,2.4)];[box(-2.42,-2.4,-7.9,-4.5,h-.03,h,led) for h in(1.6,2.0,2.4)]
    for h in(1.23,1.63,2.03):
        for i in range(24):
            z=-7.8+i*.14;m=mat('btl%d'%(i%3),[(40,80,40),(150,80,20),(190,200,200)][i%3],.08);lathe(-2.3,z,h,[(.035,0),(.037,.02),(.037,.17),(.012,.22),(.012,.28+.02*(i%2)),(0,.28)],m,10)
    box(-2.72,-2.1,-8.0,-4.4,.0,.9,wal,.004);box(-2.72,-2.08,-8.0,-4.4,.9,.94,green,.004)
    box(-1.1,-.5,-7.6,-4.7,.1,1.02,amberg(),.004);box(-1.15,-.35,-7.65,-4.65,1.02,1.07,dark,.004);box(-1.12,-1.08,-7.62,-4.68,0,1.02,wal)
    for z in(-7.1,-6.15,-5.2):stool(.0,z)
    vase(-.75,-7.2,1.07,.8);sprig(-.75,-7.2,1.33,.6,70,12);lathe(-.75,-5.6,1.07,[(.05,0),(.12,.05),(.13,.08),(.12,.08),(0,.015)],porc)
    # salon
    cx,cz=4.6,-5.0;box(1.9,7.3,-7.6,-2.45,.002,.02,rug2,uvfit=True,kind=0)
    for a0,a1 in((62,262),(-62,36)):
        arc(cx,cz,1.32,2.2,.06,.42,a0,a1,boucle,.09,90);arc(cx,cz,1.95,2.34,.06,.76,a0,a1,boucle,.13,90);arc(cx,cz,2.05,2.32,0,.07,a0+2,a1-2,dark,.01,60)
    for a,m in((-52,linen),(-30,taupe),(-8,linen),(14,rust),(76,rust),(98,linen),(132,linen),(160,rust),(178,taupe),(214,linen),(236,rust),(250,linen)):
        q=math.radians(a);cushion(cx+1.84*math.cos(q),cz+1.84*math.sin(q),.62,.46,.46,.17,m,-a-90,-66)
    cyl(cx,cz,.3,.35,.85,marble,bev=.015,seg=64);cyl(cx,cz,.02,.3,.55,oak,seg=48);bpy_ball(cx-.3,cz+.15,.35,.12,gold);lathe(cx+.2,cz-.2,.35,[(.05,0),(.13,.06),(.14,.09),(.13,.09),(0,.02)],porc);books(cx+.1,cz+.45,.35,20)
    for r,h in((1.0,2.15),(.6,2.42)):
        arc(cx,cz,r-.02,r+.03,h,h+.05,0,360,gold,.008,80);arc(cx,cz,r-.035,r-.02,h+.005,h+.04,0,360,led,.004,80)
        for i in range(int(44*r)):a=i/int(44*r)*6.283;l=.08+.12*((i*7)%5)/5;tube([(cx+r*math.cos(a),cz+r*math.sin(a),h),(cx+r*math.cos(a),cz+r*math.sin(a),h-l)],.0025,gold,seg=4);lathe(cx+r*math.cos(a),cz+r*math.sin(a),h-l-.07,[(0,0),(.016,.035),(0,.075)],mat('crystal',(255,244,226),.05,emit=1.6,ecol=(1,.86,.66)),6)
    for i in range(3):a=i*2.09;tube([(cx+math.cos(a),cz+math.sin(a),2.2),(cx+math.cos(a)*.1,cz+math.sin(a)*.1,H)],.003,gold,seg=4)
    cyl(cx,cz,H-.04,H,.14,dark)
    piano(8.6,-4.6,60,pianoB);lathe(1.35,-7.6,0,[(.36,0),(.42,.06),(.42,.4),(.39,.44),(.36,.44),(.36,.36),(0,.36)],white,40);shrub(1.35,-7.6,.36,2.0,.72,700,.15,leafm,stem,'tree',31)
    pot(9.6,-2.3,1.3)
    # dining gallery
    box(-2.9,2.5,-1.05,.05,.72,.76,marble,.008);box(-2.2,-1.9,-.75,-.25,0,.72,bronze,.006);box(1.5,1.8,-.75,-.25,0,.72,bronze,.006)
    for i in range(5):
        x=-2.3+i*1.05;place('SheenChair',x,-1.42,0,1,180,want=['fabric','wood','metal'],remap=lambda n,me:rust if 'fabric' in n else oak,dec=.16);place('SheenChair',x,.42,0,1,0,want=['fabric','wood','metal'],remap=lambda n,me:rust if 'fabric' in n else oak,dec=.16)
        plates(x,-.8);plates(x,-.2)
    for x in(-1.8,-.2,1.4):vase(x,-.5,.76,.6);sprig(x,-.5,.95,.34,45,int(x*10)+40)
    box(-2.3,1.9,-.53,-.47,1.98,2.02,bronze);[cyl(x,-.5,2.02,H,.004,black,seg=6) for x in(-2,1.6)]
    for i in range(9):bpy_ball(-2.1+i*.475,-.5,1.78,.085,shade)
    box(-1.9,1.3,.79,.82,1.15,2.45,art3,uvfit=True)
    # spa
    c=[(6.95+(x)*1,4.5+z) for x,z in outline(5.2,5.2,1.0,8)];poly(c,0,.52,deck,kind=1)
    px,pz=6.95,4.5;arc(px,pz,1.62,1.92,.44,.6,0,360,marble,.05,80);cyl(px,pz,.521,.53,1.64,water,seg=80)
    for i in range(4):cyl(8.5+.22*i,2.35+.12*(i%2),.52,.66+.05*(i%3),.05,sheet,seg=20);lathe(8.5+.22*i,2.35+.12*(i%2),.66+.05*(i%3),[(.012,0),(.014,.02),(0,.05)],flame,8)
    for q in(0,1):cushion(5.0,2.5,.56+q*.07,.42,.3,.08,sheet);cushion(8.9,6.7,.56+q*.07,.42,.3,.08,sheet)
    box(6.3,7.6,1.45,1.9,0,.26,deck)
    for z in(7.6,):
        for x in(4.6,5.7):
            box(x-.34,x+.34,z-.95,z+.75,.26,.36,oak,.02);box(x-.32,x+.32,z-.93,z+.2,.36,.45,linen,.04,seg=3);cushion(x,z+.5,.62,.64,.85,.12,linen,0,-38);cushion(x,z+.45,.75,.42,.24,.12,taupe,0,-38)
            for dx in(-.3,.3):
                for dz in(-.85,.65):cyl(x+dx,z+dz,0,.27,.02,dark,seg=8)
    pot(9.3,6.4,1.35);ptree(9.75,.4,2.1,14);box(3.62,3.72,-1.3,1.6,0,H,wal,kind=.5);box(3.85,5.2,-1.35,-.95,.4,.46,oak,.01);[box(x,x+.05,-1.35,-.95,0,.4,dark) for x in(3.9,5.1)]
    for x in(4.1,4.5,4.9):cushion(x,-1.15,.5,.3,.26,.09,sheet)
    # dressing
    box(-3.3,3.5,1.0,1.55,0,2.7,wal,.004,kind=.5);[box(-3.28+i*.85,-3.28+i*.85+.83,1.55,1.56,.08,2.66,wal,.002) for i in range(8)];box(2.95,3.5,1.6,6.2,0,2.7,wal,.004,kind=.5)
    box(-1.1,.9,3.6,4.6,0,.86,wal,.006);box(-1.13,.93,3.57,4.63,.86,.9,mat('blue',(92,112,128),.12),.004);books(-.6,4.1,.9);cushion(.4,4.1,.94,.24,.18,.08,sheet);box(-.7,.3,6.0,6.8,.02,.42,velvet,.08,seg=4);ptree(-2.4,6.6,1.8,9)
    # master suite, bed against the dressing wall
    bed(-3.62,4.6,90,taupe);box(-7.3,-3.7,2.4,6.8,.002,.02,rug3,uvfit=True,kind=0);box(-3.5,-3.48,2.7,6.5,.9,2.7,amber,uvfit=True)
    for z in(3.1,6.1):box(-3.95,-3.5,z-.27,z+.27,.06,.5,wal,.02);box(-3.97,-3.48,z-.29,z+.29,.5,.53,marble,.006);lamp(-3.72,z,.53,1.15)
    box(-6.45,-5.95,3.9,5.3,.34,.48,velvet,.06,seg=4);[box(-6.4,-6.0,z,z+.1,0,.34,bronze) for z in(4.0,5.1)]
    box(-9.6,-7.8,1.05,1.5,.7,.74,wal,.006);[box(x,x+.05,1.1,1.45,0,.7,black) for x in(-9.5,-7.9)];lamp(-9.3,1.26,.74,1.2);dchair(-8.7,1.95,180,leather);armchair(-9.1,4.5,100);armchair(-8.3,6.2,150);cyl(-9.1,5.4,.45,.48,.27,marble);cyl(-9.1,5.4,0,.45,.03,black);floorlamp(-9.95,3.4);pot(-6.6,7.7,1.2)
    for a,b in((.33,.36),(.455,.48),(.165,.19),(.255,.28),(.29,.31),(.79,.82)):curtain(at,L*a,L*b)
    ceiling([(cx,cz,2.7),(px,pz,2.3),(-6.5,4.6,1.5)],[(-3.2,-2.3,3.0,-2.3),(3.75,-1.2,3.75,8.6),(-1.8,-8.2,-1.8,-4),(-10,1.05,-3.6,1.05),(-3.2,2.2,2.8,2.2),(7.6,-2.1,3.7,-2.1)],
      [(1.6,-3.4),(0,-3.2),(7.6,-3),(9.2,-5.4),(7,-7.8),(3,-8),(1,-6),(-1.6,-1.6),(1,-1.6),(-5.5,-2.6),(-8,-1.5),(5,1),(8,.6),(9.4,3),(9.4,6),(6,7.6),(-1,4),(1,4),(-1,6.4),(1.2,6.4),(-8.6,3),(-5,3),(-8,6.8),(-5.4,7)])
def bpy_ball(x,z,h,r,m):
    lathe(x,z,h,[(r*math.sin(math.pi*i/12),r-r*math.cos(math.pi*i/12)) for i in range(13)],m,24)
def amberg():return mat('amberglow',tex='amber',scale=1.4,rough=.3,emit=1.1)
EYES={'living':(4.5,1.05,1.5,(-.02,-1)),'kitchen':(2.05,.35,1.55,(-.36,-1)),'master':(3.55,6.9,1.5,(.62,-1)),'guest':(-4.75,3.9,1.5,(-.62,-1)),'bath':(-2.4,3.2,1.5,(.42,1)),
 'salon':(.35,-2.55,1.5,(1,-.52)),'spa':(5.3,.35,1.7,(.38,1)),'gallery':(-4.6,-2.5,1.5,(1,.34)),'suite':(-8.6,7.0,1.5,(.95,-.62))}
PLAN={k:('residence' if i<5 else 'penthouse') for i,k in enumerate(EYES)}
def build(plan):
    reset();mats();IMP.clear();globals()[plan]()
