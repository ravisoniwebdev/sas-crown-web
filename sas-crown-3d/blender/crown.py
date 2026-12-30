# The 8,811 sq ft home, laid out from the published floor plan (x east, z south, metres). Furniture and finishes are our own.
import os
_s=open(os.path.join(os.path.dirname(os.path.abspath(__file__)),'rooms.py')).read().replace('H=3.25;','H=3.5;',1)
exec(compile(_s,'rooms','exec'),globals())
import rooms
X=lambda p:(p-515)/31.6
Z=lambda p:(p-491)/31.6
GL=[ # glass lines: x0,z0,x1,z1
 (-11,-13.3,-4.2,-13.3),(-4.2,-10.1,1.68,-10.1),(4.43,-14.4,9.1,-14.4),(9.1,-14.4,13.4,-14.4),(13.4,-14.4,13.4,-9.2),
 (-11.55,-7.7,-11.55,-3.6),(-11.55,-3.0,-11.55,2.0),(-11.55,8.9,-11.55,14.4),(-11.3,14.4,-4.2,14.4),(-4.2,11.4,1.68,11.4),(2.0,12.5,6.2,12.5)]
def cshell():
    for x0,z0,x1,z1 in GL:
        L=math.dist((x0,z0),(x1,z1));n=max(2,round(L/1.55));vx=abs(x1-x0)<.01
        for i in range(n+1):
            x,z=x0+(x1-x0)*i/n,z0+(z1-z0)*i/n;box(x-.04,x+.04,z-.05,z+.05,0,H,frame,kind=.5,name='mullion')
        for h0,h1 in((0,.08),(H-.14,H),(2.72,2.77)):
            if vx:box(x0-.045,x0+.045,z0,z1,h0,h1,frame,kind=.5)
            else:box(x0,x1,z0-.045,z0+.045,h0,h1,frame,kind=.5)
def drape(x0,z0,x1,z1,m=None):
    L=math.dist((x0,z0),(x1,z1));n=int(L*26);dx,dz=(x1-x0)/L,(z1-z0)/L;p=[]
    for i in range(n+1):
        w=.05*math.sin(i*1.05)+.012*math.sin(i*.37);p.append((x0+dx*L*i/n-dz*w,z0+dz*L*i/n+dx*w))
    ribbon(p,.02,H-.03,m or curt)
def cove(x0,x1,z0,z1,r=.7,w=.05):
    pts=[(px+(x0+x1)/2,pz+(z0+z1)/2) for px,pz in outline(x1-x0,z1-z0,r,8)]
    for off,m,rr,dy in((0,led,w,.0),(.16,bronze,.03,.0),(-.16,bronze,.02,.0)):
        q=[(px+(x0+x1)/2,pz+(z0+z1)/2,H-dy) for px,pz in outline(x1-x0+2*off,z1-z0+2*off,r+off,8)]
        o=tube(q,rr,m,seg=6,closed=True);o['ceil']=1
def spots(l):
    for x,z in l:
        o=cyl(x,z,H-.012,H+.01,.05,down,seg=16);o['ceil']=1;o=lathe(x,z,H-.02,[(.055,0),(.075,0),(.075,.03),(.055,.03),(.055,0)],white,20,cap=False);o['ceil']=1
def ringlamp(x,z,rs):
    for r,h,t in rs:
        a0=set(bpy.data.objects);arc(x,z,r-.025,r+.03,h,h+.06,0,360,bronze,.008,64);arc(x,z,r-.045,r-.025,h+.008,h+.05,0,360,led,.004,64)
        M=Matrix.Translation(P(x,z,h))@Matrix.Rotation(math.radians(t),4,'X')@Matrix.Translation(-P(x,z,h))
        for o in [o for o in bpy.data.objects if o not in a0]:o.data.transform(M)
        for i in range(3):a=i*2.09;tube([(x+math.cos(a)*r,z+math.sin(a)*r,h+.03),(x,z,H)],.003,black,seg=4)
    cyl(x,z,H-.04,H,.12,bronze,seg=24)
def slabsofa(x0,x1,z0,z1,back,m,arms=True):
    """straight sofa; back: 'n','s','e','w' side that holds the backrest"""
    box(x0+.04,x1-.04,z0+.04,z1-.04,.1,.24,bronze,.01)
    d=.24;bx={'n':(x0,x1,z0,z0+d),'s':(x0,x1,z1-d,z1),'w':(x0,x0+d,z0,z1),'e':(x1-d,x1,z0,z1)}[back];box(*bx,.24,.8,m,.09,seg=4)
    ix0,ix1,iz0,iz1=x0+(d if back=='w' else 0),x1-(d if back=='e' else 0),z0+(d if back=='n' else 0),z1-(d if back=='s' else 0)
    ln=back in 'ns';L=(ix1-ix0) if ln else (iz1-iz0);n=max(1,round(L/.95))
    for i in range(n):
        if ln:
            a=ix0+L*i/n;box(a+.01,a+L/n-.01,iz0,iz1,.24,.45,m,.07,seg=4);cushion(a+L/n/2,(iz0+.12) if back=='n' else (iz1-.12),.64,L/n*.92,.46,.2,m,0 if back=='n' else 180,-66)
        else:
            a=iz0+L*i/n;box(ix0,ix1,a+.01,a+L/n-.01,.24,.45,m,.07,seg=4);cushion((ix0+.12) if back=='w' else (ix1-.12),a+L/n/2,.64,L/n*.92,.46,.2,m,90 if back=='w' else -90,-66)
def panels(x0,x1,z,m,n,side=1,h0=.15,h1=None):
    h1=h1 or H-.15;w=(x1-x0)/n
    for i in range(n):
        a,b=x0+i*w+.1,x0+(i+1)*w-.1
        for q in((a,a+.025,h0,h1),(b-.025,b,h0,h1),(a,b,h0,h0+.025),(a,b,h1-.025,h1)):box(q[0],q[1],z,z+.018*side,q[2],q[3],m,.004,kind=.5)
def panelsz(z0,z1,x,m,n,side=1,h0=.15,h1=None):
    h1=h1 or H-.15;w=(z1-z0)/n
    for i in range(n):
        a,b=z0+i*w+.1,z0+(i+1)*w-.1
        for q in((a,a+.025,h0,h1),(b-.025,b,h0,h1),(a,b,h0,h0+.025),(a,b,h1-.025,h1)):box(x,x+.018*side,q[0],q[1],q[2],q[3],m,.004,kind=.5)
def tubchair(x,z,yaw,m):
    a0=set(bpy.data.objects);arc(x,z,.27,.36,.42,.78,-200,20,m,.035,32);cyl(x,z,.38,.5,.31,m,bev=.05)
    for i in range(4):a=.785+i*1.571;tube([(x+.16*math.cos(a),z+.16*math.sin(a),.4),(x+.3*math.cos(a),z+.3*math.sin(a),0)],.012,black,seg=6)
    turn(a0,x,z,yaw)
def crownhome():
    grey=mat('greywall',(176,178,180),.6);teal=mat('teal',(18,72,86),.7,sheen=.6);mus=mat('mustard',(206,150,30),.6);offw=mat('offwhite',(226,222,214),.9,sheen=.3,bump=(5,.4));char=mat('charcoal',(72,74,78),.9,sheen=.3);tile=mat('tile',(196,190,180),.25);rugg=mat('ruggrey',(126,130,128),.95,sheen=.3,bump=(4,.6));timber=mat('timber',tex='deck',scale=1.6,rough=.45);grn=mat('lawn',(66,104,40),.95,bump=(8,1));nav=mat('navytile',(34,46,62),.2)
    # floors
    box(-11.6,9.1,-14.4,14.4,-.05,0,marble,kind=0,name='floor');box(9.1,13.5,-14.4,-8.7,-.05,.002,herr,kind=0);box(-11.5,-4.2,8.7,14.4,-.05,.003,herr,kind=0);box(-11.5,-4.2,-3.04,2.2,-.05,.003,herr,kind=0);box(-11,-4.2,-13.3,-8.4,-.05,.003,herr,kind=0);box(4.43,9.1,-14.4,-9.85,-.05,.003,herr,kind=0)
    box(-13.5,-11.6,-7.7,2.2,-.05,-.005,deck,kind=0);box(-13.5,-11.6,7.6,14.5,-.05,-.005,deck,kind=0);box(-4.15,1.63,-14.5,-10.15,-.05,.004,deck,kind=0);box(-4.15,1.63,11.45,14.5,-.05,.004,deck,kind=0);box(-11,-4.2,-14.5,-13.35,-.05,-.005,deck,kind=0);box(1.68,7.8,12.55,14.5,-.05,.0,nav,kind=0)
    box(-12.2,-6.0,2.3,8.6,-.05,.004,nav,kind=0);box(6.96,13.4,-8.6,14.4,-.05,-.002,tile,kind=0)
    cshell()
    # outer solids
    def solid(x0,x1,z0,z1,m=dark):box(x0,x1,z0,z1,0,H,m,kind=.5,name='wall')
    solid(-13.6,-13.3,-14.6,-7.9);solid(-13.6,-11,-14.6,-14.3);solid(-13.6,-11,-8.2,-7.9);wallz(-14.3,-7.9,-11.1,tile,white)
    solid(1.72,1.95,-14.6,-9.9,grey);solid(1.72,4.43,-14.6,-14.3);wallz(-14.4,-9.85,4.43,tile,grey);wallx(1.95,9.1,-9.85,plaster,grey,door=(8.1,9.0));wallz(-14.4,-8.73,9.1,grey,wal,door=(-9.75,-8.85))
    solid(13.3,13.6,-9.2,14.6);solid(7.8,13.6,14.3,14.6);solid(-12.3,-12.0,2.2,8.7);solid(-13.6,-11.5,7.4,7.7)
    # core: lobby, lifts, stairs
    wallx(6.96,13.4,-8.6,wal,trav,door=(9.3,10.2));solid(3.58,6.9,-3.4,2.8,wal);wallz(-8.6,-3.4,6.96,grey,trav,door=(-7.3,-5.3))
    for z in(-6.6,-3.3):solid(10.6,13.3,z,z+2.6,mat('lift',(120,84,64),.4))
    for z in(-6.4,-3.1):
        for sx in(0,1):box(10.56,10.6,z+.25+sx*.95,z+.25+sx*.95+.93,0,2.35,bronze,.006)
    box(7.4,10.1,-7.9,-1.2,.0,.006,mat('inlay',(150,96,64),.2),kind=0);box(7.55,9.95,-7.75,-1.35,.004,.01,marble,kind=0);cove(7.6,9.9,-7.6,-1.4,.3,.04)
    wallx(6.9,13.3,-.3,trav,plaster,door=(7.4,8.3))
    for z0 in(.2,4.6):
        for i in range(11):box(9.2+i*.3,9.2+(i+1)*.3,z0+.1,z0+1.8,0,.16*(i+1),tile,kind=.5);box(9.2+i*.3,9.2+(i+1)*.3,z0+2.1,z0+3.8,0,.16*(22-i) if .16*(22-i)<H else H,tile,kind=.5)
        wallx(9.0,13.3,z0+4.15,plaster)
    wallz(.0,9.2,9.0,plaster,plaster,door=(1.0,1.9));solid(10.6,13.3,9.4,11.8,mat('lift',(120,84,64),.4));wallz(2.8,14.3,6.96,plaster,plaster,door=(9.4,10.3));wallx(6.96,13.3,12.0,plaster,plaster,door=(8.4,9.2))
    # partitions
    wallx(-11.1,-4.2,-8.4,plaster,grey);wallz(-13.3,-8.4,-4.2,plaster,trav,door=(-9.5,-8.6));wallx(-11.55,-4.6,-3.3,wal,plaster,t=.32);wallz(-3.1,2.2,-4.2,plaster,grey,door=(-2.9,-2.0));wallx(-12.0,-4.2,2.2,plaster,tile,door=(-6.0,-5.1));wallx(-12.0,-4.2,5.2,tile);wallx(-11.55,-4.2,8.7,tile,wal,door=(-6.0,-5.1));wallz(2.2,8.7,-4.2,plaster,grey);wallz(8.7,14.4,-4.2,plaster,grey,door=(9.6,10.6));wallz(2.3,5.1,-8.4,tile,wal);wallz(5.3,8.6,-8.4,tile,wal)
    wallz(-3.58,5.2,1.68,grey,plaster,door=(3.0,3.9));wallx(1.68,3.58,-3.58,grey,trav);wallx(1.68,3.58,-.5,trav,plaster);wallx(1.68,6.9,5.2,plaster,grey);wallz(8.0,12.5,1.68,grey,grey);wallz(5.2,12.5,6.6,grey,plaster,door=(11.3,12.1))
    # living: seen from the foyer
    box(-7.4,-4.4,-8.3,-8.24,0,H,wal,.004,kind=.5)
    for i in range(12):
        x=-7.25+i*.25;h=[.4,1.1,.2,1.6,.8,.3][i%6];box(x,x+.018,-8.24,-8.222,h,h+1.4+(i%3)*.35,gold)
    R2=random.Random(8)
    for i in range(26):
        a=R2.random()*6.283;r=.52*math.sqrt(R2.random());cx,ch=-5.9+r*math.cos(a),1.95+r*math.sin(a);o=cyl(0,0,0,.02,.13+.05*R2.random(),gold if i%4==0 else char,seg=20);o.data.transform(Matrix.Translation(P(cx,-8.17+.05*R2.random(),ch))@Matrix.Rotation(math.radians(90+R2.uniform(-14,14)),4,'X'))
    panels(-11.3,-7.5,-8.31,white,4)
    box(-10.6,-3.0,-7.7,-4.2,.002,.022,rugg,.004,kind=0)
    slabsofa(-9.6,-5.6,-7.6,-6.6,'n',offw);slabsofa(-10.4,-9.4,-7.5,-4.6,'w',offw)
    for x,z,m in((-8.8,-7.1,mus),(-6.3,-7.1,char),(-5.9,-7.08,teal),(-9.9,-5.0,mus),(-9.88,-6.9,teal)):cushion(x,z,.66,.46,.46,.17,m,0 if z<-7 and x>-9.5 else 90,-60)
    lounge(-6.7,-4.75,175);lounge(-5.4,-4.9,200)
    cyl(-7.6,-5.75,.3,.36,.62,black,bev=.012,seg=56);cyl(-7.6,-5.75,.02,.3,.35,bronze,seg=40);cyl(-6.75,-5.95,.4,.44,.36,marble,bev=.01,seg=48);cyl(-6.75,-5.95,.02,.4,.05,gold);books(-7.8,-5.7,.36,15);vase(-7.35,-5.85,.36,.6,gold);sprig(-7.35,-5.85,.55,.34,40,3)
    floorlamp(-4.9,-7.6);ringlamp(-7.6,-5.8,[(.75,2.55,4),(.5,2.35,-6)]);cove(-10.8,-4.6,-7.9,-3.9,.8);ptree(-10.9,-4.1,2.1,5)
    # deck side of the living, screens and foyer
    ringlamp(-1.2,-6.9,[(.8,2.55,-4),(.52,2.32,6)]);cove(-3.8,3.2,-9.7,-4.0,.8);armchair(-2.6,-8.8,160,teal);armchair(-.6,-8.9,200,teal);cyl(-1.6,-9.0,.45,.48,.3,marble,seg=40);cyl(-1.6,-9.0,0,.45,.03,black);sprig(-1.6,-9.0,.48,.3,40,9)
    for i in range(4):
        z=-6.1+i*.75;x=3.6;box(x-.03,x+.03,z,z+.6,.0,2.9,gold,.004,kind=.5)
        for j in range(9):
            for k in range(2):box(x-.035,x+.035,z+.06+k*.25,z+.29+k*.25,.1+j*.31,.37+j*.31,char,.01)
    box(3.75,6.6,-3.95,-3.55,.72,.86,wal,.006);box(3.72,6.63,-3.97,-3.53,.86,.89,marble,.006);vase(4.3,-3.75,.89,1);vase(6.0,-3.75,.89,1.1,gold);sprig(6.0,-3.75,1.25,.6,60,14);box(4.7,5.6,-3.5,-3.44,1.3,2.5,art3,uvfit=True)
    box(6.7,6.86,-8.5,-7.4,0,H,wal,kind=.5)
    # family living and dining
    panelsz(-3.0,2.8,1.59,white,5,-1);panelsz(2.4,8.5,-4.1,white,5,1)
    box(-3.9,.9,-1.4,3.6,.002,.022,rug1,uvfit=True,kind=0);slabsofa(-4.0,-3.0,-1.0,2.8,'w',taupe);slabsofa(-2.6,.6,2.9,3.9,'s',taupe);tubchair(-2.2,-1.2,180,teal);tubchair(-.7,-1.2,180,teal)
    for z,m in((-.5,rust),(.6,linen),(2.3,teal)):cushion(-3.45,z,.66,.46,.46,.17,m,90,-60)
    for x,m in((-2.1,linen),(.1,rust)):cushion(x,3.35,.66,.46,.46,.17,m,180,-60)
    box(-2.2,-.6,.4,1.6,.3,.36,marble,.02);box(-2.0,-.8,.6,1.4,0,.3,black,.01);books(-1.7,.8,.36);lathe(-1.0,1.1,.36,[(.05,0),(.14,.06),(.15,.09),(.14,.09),(0,.02)],gold)
    box(1.25,1.58,-2.6,2.2,.35,.62,wal,.006);box(1.55,1.585,-1.5,1.1,1.0,2.45,black,.006);vase(1.4,1.8,.62,.8);vase(1.4,-2.2,.62,.7,gold)
    cove(-3.6,1.1,-2.9,4.3,.7);ringlamp(-1.3,.8,[(.7,2.6,3),(.42,2.42,-7)])
    box(-2.35,.0,6.3,9.7,.72,.77,marble,.012);box(-1.55,-.8,6.9,7.1,0,.72,bronze,.006);box(-1.55,-.8,8.9,9.1,0,.72,bronze,.006)
    for i in range(4):
        z=6.75+i*.83;tubchair(-2.75,z,90,teal);tubchair(.4,z,-90,teal)
        for x in(-2.0,-.35):
            plates(x,z)
    tubchair(-1.18,5.8,180,teal);tubchair(-1.18,10.2,0,teal);vase(-1.18,8.0,.77,.8);sprig(-1.18,8.0,1.0,.42,60,18)
    box(-1.28,-1.08,6.6,9.4,2.1,2.14,bronze);[cyl(-1.18,z,2.14,H,.004,black,seg=6) for z in(6.9,9.1)]
    for i in range(8):bpy_ball(-1.18,6.75+i*.36,1.92,.08,shade)
    box(-4.1,-3.65,6.0,9.6,.3,.9,wal,.006);box(-4.1,-3.6,5.98,9.62,.9,.93,marble,.005);box(-4.1,-4.06,6.6,9.0,1.25,2.75,art1,uvfit=True) if 0 else box(-4.1,-4.05,7.0,8.6,1.2,2.9,art2,uvfit=True);vase(-3.85,6.4,.93,1.1);lamp(-3.85,9.2,.93,1.2);cove(-3.5,1.0,5.6,10.7,.6)
    # kitchen
    box(1.9,6.5,5.32,5.95,0,.9,wal,.005);box(1.88,6.5,5.3,5.98,.9,.94,marble,.004);box(1.9,6.5,5.32,5.72,1.55,H,wal,.005);box(1.9,6.5,5.32,5.4,.94,1.55,green);box(1.95,6.45,5.68,5.72,1.53,1.55,led);box(3.6,4.4,5.45,5.9,.938,.945,black)
    box(5.95,6.52,6.1,11.0,0,2.6,wal,.005);[box(5.93,5.95,z,z+.01,.1,2.55,black) for z in(6.9,7.6,8.3,9.0,9.7,10.4)];[box(5.92,5.95,z+.06,z+.62,a,b,black,.004) for z in(7.6,8.3) for a,b in((.8,1.3),(1.38,1.9))];box(5.95,6.52,6.1,11.0,2.6,H,grey)
    box(2.9,4.5,7.5,10.2,.9,.95,marble,.005);box(2.95,4.15,7.55,10.15,.08,.9,green,.004);box(4.12,4.16,7.6,10.1,.06,.09,led)
    for z in(8.0,8.85,9.7):stool(4.75,z);pendant(3.7,z,1.85,.15)
    tube([(3.2,9.4,.95),(3.2,9.4,1.3),(3.26,9.4,1.37),(3.38,9.4,1.37),(3.42,9.4,1.27)],.013,gold);lathe(3.5,8.1,.95,[(.05,0),(.16,.05),(.18,.09),(.165,.09),(.04,.015)],porc)
    for i in range(5):a=i*1.3;lathe(3.5+.07*math.cos(a),8.1+.07*math.sin(a),.97,[(0,0),(.035,.012),(.045,.045),(.035,.075),(0,.088)],orange,12)
    vase(3.4,9.95,.95,.8);sprig(3.4,9.95,1.2,.45,60,6);box(1.8,2.35,11.0,12.4,0,.9,wal,.005);box(1.8,2.4,10.98,12.42,.9,.94,marble,.004)
    # master
    bed(-7.9,14.05,0,taupe) if 0 else None
    a0=set(bpy.data.objects);bed(-7.9,14.1,180,taupe);night(-9.4,13.6);night(-6.4,13.6,-1)
    box(-10.3,-5.4,10.7,13.6,.004,.024,rug3,uvfit=True,kind=0);box(-8.7,-7.1,11.1,11.6,.34,.48,velvet,.06,seg=4);[box(x,x+.1,11.15,11.55,0,.34,bronze) for x in(-8.65,-7.25)]
    box(-10.9,-6.4,8.8,9.25,.32,.6,wal,.006);box(-9.6,-7.4,8.8,8.84,1.0,2.25,black,.006);vase(-10.5,9.0,.6,.9);box(-11.0,-10.2,8.79,8.82,0,H,wal);armchair(-10.4,11.0,60);cyl(-10.6,12.0,.45,.48,.27,marble);cyl(-10.6,12.0,0,.45,.03,black);floorlamp(-10.9,13.4);panelsz(8.9,9.5,-4.29,white,1,-1);panelsz(10.7,14.2,-4.29,white,3,-1);cove(-10.6,-5.2,9.6,13.7,.6)
    # bedrooms
    bed(-7.8,1.95,180,velvet);night(-9.3,1.5);night(-6.3,1.5,-1);box(-10.1,-5.4,-1.6,1.4,.004,.022,rug2,uvfit=True,kind=0);slabsofa(-11.3,-10.4,-2.6,.4,'w',peach);box(-9.0,-6.8,-3.12,-3.08,1.0,2.2,black);box(-9.6,-6.2,-3.12,-2.7,.3,.55,wal,.006)
    bed(-7.6,-8.65,180,peach);night(-9.1,-9.1);night(-6.1,-9.1,-1);box(-9.9,-5.3,-12.0,-9.2,.004,.022,rug1,uvfit=True,kind=0);box(-5.0,-4.4,-13.0,-11.0,.7,.74,wal,.006);dchair(-5.3,-12.0,90,leather);box(-11.0,-10.5,-13.0,-9.0,0,2.7,wal,kind=.5)
    bed(6.7,-10.15,180,rust);night(5.2,-10.6);night(8.2,-10.6,-1);box(4.9,8.6,-13.2,-10.8,.004,.022,rug3,uvfit=True,kind=0)
    # wardrobes and baths
    for z0,z1 in((2.35,5.05),(5.35,8.5)):box(-8.25,-7.7,z0,z1,0,2.7,wal,kind=.5);box(-4.9,-4.3,z0,z1,0,2.7,wal,kind=.5);box(-6.9,-6.0,(z0+z1)/2-.4,(z0+z1)/2+.4,0,.85,wal,.006)
    for z in(3.4,6.6):box(-9.0,-8.5,z-.9,z+1.0,.5,.84,marble,.006);lathe(-8.75,z,.84,[(.12,0),(.2,.08),(.2,.13),(.1,.03),(0,.02)],porc);lathe(-11.2,z+.6,0,[(.18,0),(.22,.38),(.2,.42),(0,.42)],porc);box(-8.52,-8.49,z-.8,z+.9,1.1,2.2,led if 0 else mat('mirror',(210,212,214),.02,1))
    # office
    box(10.2,13.0,-12.6,-11.6,.72,.76,wal,.01);[box(x,x+.06,-12.5,-11.7,0,.72,black) for x in(10.4,12.7)];dchair(11.6,-13.1,0,leather);dchair(10.9,-11.0,180,char);dchair(12.2,-11.0,180,char);lamp(12.7,-12.1,.76,1.2);books(10.8,-12.2,.76,10);box(11.3,11.9,-12.35,-12.05,.76,.775,black,.004)
    box(9.2,9.55,-13.9,-10.2,0,H,wal,kind=.5);[box(9.55,9.78,-13.8,-10.3,h,h+.03,wal) for h in(.5,.95,1.4,1.85,2.3,2.75)]
    R3=random.Random(3);cs=[rust,dark,linen,taupe,teal,mus,paper,char]
    for h in(.53,.98,1.43,1.88,2.33):
        z=-13.75
        while z<-10.5:
            w=R3.uniform(.025,.06);hh=R3.uniform(.2,.33)
            if R3.random()<.86:box(9.57,9.57+R3.uniform(.14,.19),z,z+w,h,h+hh,R3.choice(cs),.002)
            z+=w+.004
    slabsofa(11.4,13.1,-9.6,-8.9,'s',char);box(10.2,13.0,-12.9,-10.3,.004,.02,rugplain(),kind=0);cove(10.1,12.9,-13.6,-9.6,.5);pot(10.2,-9.5,1.1)
    # puja niche with a warm lit stone wall
    box(3.3,3.5,-3.4,-.7,0,H,amber,uvfit=True,kind=.5);box(2.9,3.3,-2.9,-1.2,0,.75,marble,.01);lathe(3.1,-2.05,.75,[(.05,0),(.08,.03),(.02,.08),(.02,.32),(.09,.38),(.1,.41),(0,.39)],gold,24);[lathe(3.1,z,.75,[(.03,0),(.05,.03),(0,.03)],gold,16) for z in(-2.6,-1.5)]
    # decks
    solid_g=mat('stripe',(150,152,152),.7)
    for i in range(18):box(-4.19,-4.12+(.02 if i%2 else 0),-14.4+i*.235,-14.4+(i+1)*.235-.01,0,H,solid_g if i%2 else white,kind=.5)
    for h,z0,z1 in((2.5,-13.6,-11.2),(1.95,-13.0,-10.8),(1.4,-13.6,-11.6)):
        box(-4.1,-3.88,z0,z1,h,h+.1,dark);bm=bmesh.new();q=random.Random(int(h*10))
        for i in range(420):
            z=q.uniform(z0,z1);o_=Vector((q.uniform(.2,1),q.uniform(-.5,.5),q.uniform(-1,.3)));leaf(bm,P(-3.98+q.uniform(-.1,.12),z,h+.1-abs(q.gauss(0,.2))),o_,Vector((0,0,1)),.11,.06)
        o=finish(bm,'leaves',leafm);o['plant']=1
    slabsofa(-4.05,-3.1,-13.9,-11.0,'w',char);cyl(-.3,-12.4,.7,.74,.72,marble,bev=.01,seg=56);cyl(-.3,-12.4,0,.7,.07,bronze);cyl(-.3,-12.4,0,.03,.38,bronze,seg=40)
    for i in range(4):a=.6+i*1.571;tubchair(-.3+1.08*math.cos(a),-12.4+1.08*math.sin(a),math.degrees(-a)+90+180,mus)
    lathe(-.3,-12.4,.74,[(.05,0),(.17,.07),(.19,.1),(.17,.1),(0,.02)],dark);cyl(-2.6,-11.2,.42,.45,.25,black);cyl(-2.6,-11.2,0,.42,.02,black);pot(1.25,-14.0,1.0,20)
    for z in(12.5,):
        for x in(-3.3,-2.2):box(x-.34,x+.34,z-.6,z+1.2,.26,.36,oak,.02);box(x-.32,x+.32,z-.58,z+.6,.36,.45,linen,.04,seg=3);cushion(x,z+.9,.62,.64,.85,.12,linen,0,-38)
    tubchair(.2,13.2,-60,teal);cyl(1.0,12.6,.45,.48,.25,marble);cyl(1.0,12.6,0,.45,.02,black);pot(1.1,13.9,1.0);tubchair(-12.6,-5.5,90,mus);tubchair(-12.6,-1.0,90,mus);pot(-12.6,-3.2,1.0,60);pot(-12.7,1.5,1.0);pot(-12.7,13.6,1.1);tubchair(-12.5,10.6,90,mus)
    # ceilings: plaster inside, timber on the decks
    for x0,x1,z0,z1,m in((-11.6,9.1,-10.1,14.4,ceilm),(-11.6,-4.2,-13.3,-10.1,ceilm),(1.68,13.5,-14.4,-10.1,ceilm),(9.1,13.5,-10.1,14.4,ceilm),(-4.2,1.68,-14.5,-10.1,timber)):
        if m is ceilm and x0==-11.6 and x1==9.1:
            for a,b in((-10.1,11.4),):o=box(x0,x1,a,b,H,H+.1,m);o['ceil']=1
            o=box(x0,-4.2,11.4,14.4,H,H+.1,m);o['ceil']=1;o=box(1.68,9.1,11.4,14.4,H,H+.1,m);o['ceil']=1;o=box(-4.2,1.68,11.4,14.5,H,H+.1,timber);o['ceil']=1
        else:o=box(x0,x1,z0,z1,H,H+.1,m);o['ceil']=1
    spots([(-10,-7.2),(-8.2,-4.0),(-6,-7.4),(-5,-4.6),(-3.2,-9.2),(.8,-9.2),(2.8,-7),(5.2,-7.4),(5.2,-5.4),(-3.4,-2.6),(1,-2.4),(-3.4,2.4),(1,3.6),(-3.3,5.2),(.9,5.8),(-3.3,10.6),(.9,10.4),(2.6,6.8),(5.2,7.4),(5.2,9.6),(2.6,11.2),(-10.6,9.6),(-5,9.4),(-5,13),(-10.4,-2),(-5.2,-2),(-5.2,1),(-9.8,-12.6),(-5.4,-10),(5.2,-13.6),(8.4,-13.6),(10.2,-9.4),(12.8,-10),(8.7,-5),(8.7,-2.6),(2.6,-2),(-3.6,-14),(.9,-14),(1,-11),(-3,-10.8),(-3.4,14),(1,12),(-10.4,3.6),(-10.4,6.8),(-6.4,3.6),(-6.4,6.8)])
    drape(-11.3,-7.5,-11.3,-6.9);drape(-11.3,-4.4,-11.3,-3.75);drape(-4.0,-9.85,-3.2,-9.85);drape(.8,-9.85,1.6,-9.85);drape(-4.0,11.15,-3.1,11.15);drape(.7,11.15,1.55,11.15);drape(-11.3,9.2,-11.3,10.2);drape(-11.3,13.6,-11.3,14.2);drape(-5.4,14.15,-4.4,14.15);drape(-11.1,14.15,-10.2,14.15);drape(-11.3,-2.9,-11.3,-2.2);drape(-10.8,-13.1,-9.9,-13.1);drape(9.7,-14.15,10.3,-14.15);drape(13.15,-9.9,13.15,-9.3);drape(4.7,-14.15,5.4,-14.15)
def rugplain():return rug3b()
EYES={'living':(1.3,-5.2,1.55,(-1,-.28)),'family':(.75,-2.95,1.55,(-.27,1)),'master':(-4.75,9.6,1.55,(-1,.72)),'kitchen':(2.15,6.5,1.55,(.62,1)),'office':(9.95,-9.35,1.55,(.62,-1)),'deck':(1.15,-10.5,1.6,(-.85,-1))}
def build(plan='crown'):
    rooms_reset();mats();IMP.clear();crownhome()
rooms_reset=reset
