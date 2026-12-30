import * as T from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { BX, F as VF, R as VR } from './hyd.js';
import { U, SKY, END, MIR, bind, std, raw, pbr, outline, sweep, along, boxAt, lathe } from './core.js';
import { FH, units, levelY, rooms, blocks, W, D } from './data.js';
const rnd = (s => () => (s = Math.imul(s ^ s >>> 15, 2246822519) + 0x9e3779b9 | 0, ((s ^ s >>> 13) >>> 0) / 4294967296))(77);
const M4 = new T.Matrix4(), Q = new T.Quaternion(), V = new T.Vector3(), Y = new T.Vector3(0, 1, 0);
export const world = new T.Group();
export const shadowed = o => { o.castShadow = o.receiveShadow = true; return o; };

// ---------- sky dome
export function sky() {
  const m = new T.Mesh(new T.SphereGeometry(5000, 48, 24), raw({
    side: T.BackSide, depthWrite: false, toneMapped: false, vertexShader: 'varying vec3 d;void main(){d=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader: 'varying vec3 d;void main(){vec3 n=normalize(d);float k=max(dot(n,sunDir),0.),vis=smoothstep(.02,.12,sunDir.y)*(1.-smoothstep(.15,.55,night)*step(17.,20.)*1.);n.y=max(n.y,.002);vec3 c=skyAt(n)+(1.-ov)*sunT*step(.0,d.y)*vis*(smoothstep(.99990,.99997,k)*5.+pow(k,900.)*.55+pow(k,60.)*.10);gl_FragColor=vec4(enc(c),1.);}'
  })); m.frustumCulled = false; m.renderOrder = -5; m.onBeforeRender = (r, s, c) => { m.position.copy(c.position); m.updateMatrixWorld(); m.modelViewMatrix.multiplyMatrices(c.matrixWorldInverse, m.matrixWorld); }; return m;
}
// ---------- the land: one plane that reads three drawn maps
export function ground(tx) {
  const m = std({ color: 0xffffff, roughness: 1 }, sh => {
    sh.fragmentShader = sh.fragmentShader.replace('void main() {', `${MIR}uniform sampler2D sA,sS,sG;vec3 tnn=vec3(0.,0.,0.);float rg=1.,mk=0.,pud=0.; uniform vec4 BA[32];uniform vec2 BB[32]; uniform sampler2D g1,g2,court; vec4 gA,gB; float wat,asp; vec3 N0;
    float edge(float s,float R,float px){return clamp((s-.5)*2.*R/max(px,.02)+.5,0.,1.);}
    void main() {`).replace('#include <map_fragment>', `
    vec2 p=vW.xz; float r=length(p), px=length(fwidth(p)); vec2 uv=p/2400.+.5; uv.y=1.-uv.y;
    gA=texture2D(g1,uv); gB=texture2D(g2,uv); if(max(abs(p.x),abs(p.y))>1195.){gA=vec4(0.);gB=vec4(0.);}
    vec3 n1=texture2D(noise,p/3.1).rgb,n2=texture2D(noise,p/47.).rgb,n3=texture2D(noise,p/390.).rgb; float near=exp(-px*3.);
    vec3 n4=texture2D(noise,p.yx/11.3+.37).rgb,n5=texture2D(noise,p/151.+.61).rgb; vec3 grass=mix(vec3(.040,.062,.020),vec3(.098,.105,.042),smoothstep(.3,.7,n2.b*.5+n5.b*.5)); grass=mix(grass,vec3(.175,.155,.082),smoothstep(.50,.68,n3.g*.4+n5.r*.35+n4.g*.25)*.75); grass=mix(grass,vec3(.26,.175,.108),smoothstep(.54,.66,n5.g*.5+n2.r*.3+n4.b*.2)*.8);
    float fw=edge(gA.r,20.,px+1.4); float a=n3.b*3.; float st=sin((p.x*cos(a)+p.y*sin(a))*.42); st=st/(abs(st)+fwidth(st)*1.5+.15);
    vec3 fair=vec3(.055,.100,.030); grass=mix(grass,fair,fw*.8);
    grass*=.62+.76*mix(.5,n1.r,near*.9+.1)*(.6+.8*n1.g);
    float sand=edge(gA.g+(n2.r-.5)*.06,8.,px+.12); vec3 col=mix(grass,vec3(.34,.235,.15)*(.7+.5*n2.g),sand);
    col*=mix(1.,.72,edge(gA.g+.05,8.,px+.3)-sand);
    float rd=(gB.r-.5)*12.; float pth=edge(gB.r,6.,px+.1); col=mix(col,vec3(.30,.275,.235)*(.7+.5*n1.g),smoothstep(-2.6-px,-1.6,rd)*(1.-pth)*.75); float fdA=exp(-px*6.); vec4 tA=texture2D(sA,p/2.),tG=texture2D(sG,p/3.); col*=mix(1.,.45+.95*tG.b,fdA); tnn=vec3((tG.rg*2.-1.)*fdA*1.1,0.); rg=.97; vec3 tar=vec3(.072,.072,.074)*(.75+.5*n1.g)*(.8+.4*n2.g)*mix(1.,.35+1.55*tA.b,fdA); tnn=mix(tnn,vec3((tA.rg*2.-1.)*fdA,0.),pth); rg=mix(rg,.86,pth); mk=pth; float cl=gB.g*5.; float inr=exp(-px*1.2); tar=mix(tar,vec3(.62,.60,.54),(1.-smoothstep(.12,.30+px*.5,cl))*inr*.75); tar=mix(tar,vec3(.6),(1.-smoothstep(.08,.2+px*.4,abs(rd-.7)))*inr*.5*step(cl,4.99)); col=mix(col,tar,pth);
    float des=smoothstep(1050.,1700.,r+300.*(n3.b-.5))*.55; col=mix(col,vec3(.15,.145,.085)*(.7+.6*n5.b),des);
    col*=1.-.62*gB.b;
    wat=edge(gA.b,12.,px+.1)*(1.-des); col=mix(col,vec3(.30,.26,.19),clamp(edge(gA.b+.07,12.,px+.6)-wat,0.,1.)*.8);
    asp=0.; vec2 q=p/280.+.5; q.y=1.-q.y;
    if(q.x>0.&&q.x<1.&&q.y>0.&&q.y<1.){ vec4 c=texture2D(court,q); float s=(c.r-.5)*6., v=(c.g-.5)*6.; float e=px*.7+.02;
      float A=smoothstep(-e,e,s); vec3 as=vec3(.082,.080,.080)*(.7+.6*n1.r)*(.8+.45*n2.g)*mix(1.,.35+1.55*tA.b,fdA); as*=1.-.35*smoothstep(.03,.0,abs(n2.b-.5))*near;
      vec2 br=p*vec2(2.6,5.2); br.x+=.5*mod(floor(br.y),2.); vec2 f=abs(fract(br)-.5); float jo=smoothstep(.42,.5,max(f.x,f.y))*near; vec3 cob=vec3(.25,.235,.22)*(.75+.5*h21(floor(br)))*(1.-.6*jo);
      vec2 b2=p/vec2(1.2,.6); b2.x+=.5*mod(floor(b2.y),2.); vec2 f2=abs(fract(b2)-.5); vec4 tS=texture2D(sS,p/2.4); vec3 pav=vec3(.50,.455,.40)*mix(.92,tS.b*1.32,mix(.45,1.,fdA));
      col=mix(col,as,A); float band=smoothstep(-e,e,s-.25)*smoothstep(-e,e,1.15-s); col=mix(col,cob,band);
      col=mix(col,pav,smoothstep(-e,e,v)); float pv=smoothstep(-e,e,v); asp=A*(1.-pv); wat*=1.-A; tnn=mix(tnn,vec3((tA.rg*2.-1.)*fdA,0.),A); vec2 cn=(fract(br)-.5); tnn=mix(tnn,vec3(sign(cn)*smoothstep(.34,.5,abs(cn))*vec2(.5,-.5)*near,0.),band); tnn=mix(tnn,vec3((tS.rg*2.-1.)*fdA,0.),pv); rg=mix(rg,.84,A); rg=mix(rg,.72+(.7-tS.b)*.5,max(pv,0.)); mk=max(mk,max(A,pv)); }
    if(wet>.01){ pud=smoothstep(.50,.60,n2.g*.55+n4.r*.25+texture2D(noise,p/19.).b*.2)*mk*wet; col*=1.-wet*mix(.30,.48,mk); col=mix(col,col*.62+vec3(.004,.005,.005),pud); rg=mix(rg,mix(.62,.26,mk),wet); rg=mix(rg,.05,pud); tnn*=1.-.45*wet; tnn*=1.-.95*pud; }
    diffuseColor.rgb=col;`)
      .replace('#include <lights_fragment_end>', '#include <lights_fragment_end>\n{float ts=towerSh(vW);reflectedLight.directDiffuse*=ts;reflectedLight.directSpecular*=ts;}')
      .replace('#include <normal_fragment_maps>', `{vec2 bq=vW.xz/2.3;float e0=texture2D(noise,bq).r,e1=texture2D(noise,bq+vec2(.004,0.)).r,e2=texture2D(noise,bq+vec2(0.,.004)).r; vec3 bn=normalize(vec3((e0-e1)*1.2*(1.-mk)+tnn.x,1.,(e0-e2)*1.2*(1.-mk)-tnn.y)); bn.xz+=rings(vW.xz)*pud*.5; bn=normalize(bn); normal=normalize(mix(normal,normalize((viewMatrix*vec4(bn,0.)).xyz),exp(-px*7.)*.92));}`)
      .replace('#include <roughnessmap_fragment>', 'float roughnessFactor=rg;')
      .replace('gl_FragColor.rgb=hazeTo(', `{ vec3 vd=normalize(vW-cameraPosition); float fr=.03+.97*pow(1.-max(-vd.y,0.),5.); vec2 of=tnn.xy*vec2(.03,-.03)*(1.-pud)+rings(vW.xz)*.018*max(pud,wat); if(wat>.01){ vec2 g=(texture2D(noise,vW.xz/vec2(34.,9.)+time*.006).gb+texture2D(noise,vW.zx/vec2(13.,21.)-time*.009).gb-1.); of+=g*vec2(.012,.05); } vec4 mc=mirror(vW,of); float k=max(mk*wet*clamp(fr*.8+.05,0.,.5),pud*clamp(fr+.22,0.,.93)); k=max(k,mk*fr*.22); k=mix(k,clamp(fr*1.05+.10,0.,.88),wat); vec3 mm=mix(mc.rgb,mc.rgb*vec3(.78,.90,.85),wat); gl_FragColor.rgb=mix(gl_FragColor.rgb,mm,mc.a*k); }
 gl_FragColor.rgb=hazeTo(`)
      .replace('#include <opaque_fragment>', `if(wat>.001){ vec3 vd=normalize(vW-cameraPosition); float dl=length(vW-cameraPosition); vec2 w=vW.xz; vec2 g=(texture2D(noise,w/vec2(34.,9.)+time*.006).gb+texture2D(noise,w.yx/vec2(13.,21.)-time*.009).gb-1.)*vec2(.05,.13)*(1.+40./dl)*(.45+1.1*texture2D(noise,w/vec2(210.,120.)).g);
      vec3 wn=normalize(vec3(g.x,1.,g.y)); vec3 rf=reflect(vd,wn); rf.y=abs(rf.y)+.012; vec3 rc=skyAt(normalize(rf)); float fr=.05+.95*pow(1.-max(dot(-vd,wn),0.),4.);
      float cs=smoothstep(.5,.62,texture2D(noise,vec2(rf.x/rf.y*0.+atan(rf.x,-rf.z)*1.9,.31)).g+.12)*smoothstep(.16,.05,rf.y)*step(rf.z,.1); rc=mix(rc,rc*vec3(.52,.5,.58)+vec3(.16,.09,.03)*lampK*night*texture2D(noise,w/vec2(2.,40.)).r,cs*.7);
      // what stands on the shore is mirrored: the ray is traced against the real boxes
      vec2 A=vec2(${VR[0].toFixed(3)},${VR[1].toFixed(3)}),F_=vec2(${VF[0].toFixed(3)},${VF[1].toFixed(3)}); vec2 o2=vec2(dot(w,A),dot(w,F_)),d2=vec2(dot(rf.xz,A),dot(rf.xz,F_)); d2+=vec2(1e-5); float best=1e9; vec3 bc=vec3(0.); float cov=0.;
      for(int i=0;i<32;i++){ vec4 b=BA[i]; if(b.z<.5)continue; vec2 t0=(b.xy-b.zw-o2)/d2,t1=(b.xy+b.zw-o2)/d2,lo=min(t0,t1),hi=max(t0,t1); float n=max(lo.x,lo.y),e=min(hi.x,hi.y); if(n<e&&n>0.&&n<best){ float hy=n*rf.y; if(hy<BB[i].x){ best=n; cov=smoothstep(BB[i].x,BB[i].x*.72,hy); float k=BB[i].y; float side=lo.x>lo.y?.8:1.; vec3 q=k<.5?vec3(.10,.19,.24):k<1.5?vec3(.05,.10,.15):k<2.5?vec3(.42,.41,.39):k<3.5?vec3(.030,.055,.018):vec3(.34,.27,.21); float wn_=step(.5,h21(floor(vec2(hy/4.,(lo.x>lo.y?o2.y+d2.y*n:o2.x+d2.x*n)/5.))+float(i))); bc=q*(amb*1.1+sunCol*.34*side)+vec3(1.,.72,.42)*lampK*night*night*wn_*.22*step(.5,abs(k-3.)); } } }
      rc=mix(rc,bc,cov*.92);
      outgoingLight=mix(outgoingLight,mix(vec3(.012,.050,.034)*(amb+sunCol*.34),mix(rc,vec3(dot(rc,vec3(.3,.5,.2))),.35)*vec3(.66,.80,.74),clamp(fr,0.,1.)),wat);}
      #include <opaque_fragment>`);
  }, { BA: { value: BX.a }, BB: { value: BX.b }, g1: { value: tx.golf1 }, g2: { value: tx.golf2 }, court: { value: tx.court }, sA: { value: tx.s_asphalt }, sS: { value: tx.s_stone }, sG: { value: tx.s_soil } });
  m.envMapIntensity = .95;
  const g = mergeGeometries([new T.PlaneGeometry(320, 320, 1, 1), new T.RingGeometry(1, 2, 4, 1).scale(0, 0, 0)]);
  const a = new T.Mesh(new T.CircleGeometry(4600, 64).rotateX(-Math.PI / 2), m); a.receiveShadow = true; a.renderOrder = -1; return a;
}
// tall neighbours that stand between you and the towers duck out of the view
// ---------- neighbours in Kokapet: apartment towers, offices, low houses
export function city(data, small) {
  const lamps = data.lamps, houses = data.city; data = houses; const list = data.map((b, i) => [b[0], b[3] / 2 + (b[7] || 0), b[1], b[2], b[3], b[4], b[5], (b[6] + .12 + .76 * rnd()) / 3]), tips = data.filter(b => b[3] > 90).flatMap(b => [b[0], b[3] + 2, b[1]]);
  const g = new T.BoxGeometry(1, 1, 1), sc = new T.InstancedBufferAttribute(new Float32Array(list.length * 4), 4); g.setAttribute('sz', sc);
  const m = std({ color: 0xffffff, roughness: .55, metalness: .1 }, sh => {
    sh.vertexShader = 'attribute vec4 sz;flat varying vec4 vS;varying vec3 vL,vNl;\n' + sh.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nvS=sz;vL=position*sz.xyz;vNl=normal; { vec3 ic=(instanceMatrix*vec4(0.,0.,0.,1.)).xyz; vec2 cd=cameraPosition.xz; float L=length(cd); float t=dot(ic.xz,cd)/max(L*L,1.); float off=length(ic.xz-cd*clamp(t,0.,1.2)); float hid=smoothstep(190.,130.,off)*step(.12,t)*smoothstep(150.,230.,L)*step(30.,sz.y); transformed.y=mix(transformed.y,(transformed.y+.5)*.12-.5,hid); }');
    sh.fragmentShader = 'flat varying vec4 vS;varying vec3 vL,vNl;float win;vec3 wl;\n' + sh.fragmentShader.replace('#include <map_fragment>', `
    float side=step(abs(vNl.y),.5); float u=abs(vNl.x)>.5?vL.z:vL.x; float y=vL.y+vS.y*.5+(vW.y-vL.y-vS.y*.5); y=vW.y; float id=vS.w;
    float kind=floor(id*3.),q=fract(id*3.); vec2 cs=kind>1.5?vec2(3.2,3.3):kind>.5?vec2(1.8+q,3.9):vec2(3.1+q,3.15); vec2 g=vec2(u/cs.x+.5,y/cs.y); vec2 f=fract(g),c=floor(g); vec2 pw=fwidth(g); float aa=clamp(1.3-max(pw.x,pw.y)*1.1,0.,1.);
    vec2 fr=kind>1.5?vec2(.3,.3):kind>.5?vec2(.05,.12):vec2(.2,.22); vec2 b=smoothstep(fr-pw,fr+pw,f)*(1.-smoothstep(1.-fr-pw,1.-fr+pw,f)); win=mix((1.-2.*fr.x)*(1.-2.*fr.y),b.x*b.y,aa)*side;
    float w1=fract(q*7.3),w2=fract(q*13.7); float pk=floor(w1*5.); vec3 wall=pk<1.?vec3(.66,.60,.50):pk<2.?vec3(.70,.69,.66):pk<3.?vec3(.58,.50,.41):pk<4.?vec3(.52,.53,.53):vec3(.68,.62,.55); vec3 acc=w2<.25?vec3(.33,.19,.12):w2<.5?vec3(.17,.18,.20):w2<.75?vec3(.42,.30,.20):vec3(.36,.38,.40); if(kind>.5&&kind<1.5)wall=mix(vec3(.20,.23,.27),vec3(.34,.36,.38),w1); if(kind>1.5){ float s=w1*9.; wall=s<2.?vec3(.66,.62,.53):s<3.6?vec3(.64,.49,.25):s<4.8?vec3(.62,.36,.25):s<5.5?vec3(.36,.52,.40):s<6.3?vec3(.33,.46,.58):s<7.2?vec3(.45,.43,.40):s<8.?vec3(.45,.24,.17):vec3(.72,.70,.68); wall*=.78+.2*w2; acc=wall*.6; }
    if(kind<.5){float bay=fract(u/9.3+w2);float ba=step(.64,bay)*side;wall=mix(wall,acc,ba*smoothstep(.30,.36,f.y)*aa*.85);wall=mix(wall,acc,step(.82,fract(u/27.9+w1))*side*.9);win*=mix(1.,.8,ba);} vec3 dn=texture2D(noise,vec2(u,y)/vec2(7.,31.)+id).rgb,dm=texture2D(noise,vec2(u,y)/53.+id*3.).rgb; wall*=mix(1.,.74+.42*dn.g*.6+.32*dm.b*.6,side*step(abs(kind-1.),.5)<.5?1.:.35); float hb=vS.y; wall*=mix(1.,.80,side*smoothstep(3.,0.,y)); wall*=1.-.22*side*smoothstep(2.2,0.,hb-y)*dn.r; { vec2 rp=abs(vL.xz)/(vS.xz*.5); float rim=smoothstep(1.-.7/vS.x,1.,rp.x)+smoothstep(1.-.7/vS.z,1.,rp.y); wall=mix(wall,mix(vec3(.33,.31,.28),vec3(.40,.27,.20),step(.72,w2))*(.6+.7*texture2D(noise,vL.xz/9.+id).g)*mix(1.,1.35,min(rim,1.)),(1.-side)); } if(vS.y<2.6){wall=q>.5?vec3(.05,.05,.055):wall*.8;win=0.;}
    // windows sit back from the wall: a shadow falls from the lintel and the side the sun comes from
    vec3 wN=normalize(vNl.x*vec3(1.,0.,0.)+vNl.z*vec3(0.,0.,1.)); float depth=kind>.5&&kind<1.5?.06:.28; float sh1=smoothstep(1.-fr.y-depth*1.3/cs.y-.05,1.-fr.y,f.y)*side; wl=vec3(0.);
    vec3 gc=kind<.5?vec3(.055,.065,.072):vec3(.045,.070,.095); gc=mix(gc,vec3(.30,.28,.24),step(.66,h21(c+id*53.))*step(abs(kind-1.),.5)<.5?step(.70,h21(c+id*53.))*.55*aa:0.); gc*=1.-.7*sh1*aa;
    diffuseColor.rgb=mix(wall,gc,win*.94);
    float h=h21(c+vec2(id*91.,floor(vNl.x*2.+vNl.z*5.+.5)*17.)); float blk=h21(floor(c/vec2(3.,2.))+id*31.); float on=step(h,.06+.34*blk*blk+.25*fract(id*19.)*step(.5,blk)); on=mix(.26,on,aa); if(kind>1.5)on*=.55;
    wl=mix(vec3(1.,.66,.34),vec3(1.,.86,.66),h21(c.yx+id*7.))*on*win*(.45+.9*h21(c+3.7));`)
      .replace('#include <lights_fragment_end>', '#include <lights_fragment_end>\n{float ts=towerSh(vW);reflectedLight.directDiffuse*=ts;reflectedLight.directSpecular*=ts;}')
      .replace('#include <roughnessmap_fragment>', 'float roughnessFactor=mix(.82,.08,win*.9);')
      .replace('#include <emissivemap_fragment>', 'totalEmissiveRadiance+=wl*night*night*.85;');
  });
  m.envMapIntensity = .8;
  const im = new T.InstancedMesh(g, m, list.length); list.forEach((b, i) => { Q.setFromAxisAngle(Y, -b[6]); im.setMatrixAt(i, M4.compose(V.set(b[0], b[1], b[2]), Q, new T.Vector3(b[3], b[4], b[5]))); sc.setXYZW(i, b[3], b[4], b[5], b[7]); }); im.frustumCulled = false;
  const G = new T.Group(); G.add(im);
  // real floor edges, sunshades and roof parapets, so nothing is a plain box
  const far = small ? 650 : 1500, sl = [], pa = []; data.forEach((b, i) => { const [x, z, w, h, d, r, k, up] = b; if (up || Math.hypot(x, z) > far || k == 1 && w < 24) return; const q = list[i][7], tall = k == 0, step = tall ? 3.15 : k == 1 ? 3.9 : 3.3, o = tall ? 1.5 : k == 1 ? .25 : .9; if (tall && w < 10) return; for (let y = step; y < h - .5; y += step) sl.push([x, y, z, w + o, tall ? .5 : k == 1 ? .3 : .16, d + (tall ? 1.1 : o), r, q, h]); pa.push([x, h, z, w + .3, tall ? 1.5 : k == 1 ? 1.4 : 1, d + .3, r, q, h]); });
  const ring = mergeGeometries([[1, .0, 0, .5], [1, 0, 0, -.5], [0, 1, .5, 0], [0, 1, -.5, 0]].map(([a, , x, z]) => a ? new T.BoxGeometry(1, 1, .022).translate(x, .5, z * .98) : new T.BoxGeometry(.022, 1, 1).translate(x * .98, .5, z)));
  const extra = (geo, L, tone) => { const at = new T.InstancedBufferAttribute(new Float32Array(L.length * 4), 4); geo.setAttribute('ct', at); const mt = std({ color: 0xffffff, roughness: .85 }, sh => { sh.vertexShader = 'attribute vec4 ct;flat varying float vI;\n' + sh.vertexShader.replace('#include <project_vertex>', `vI=ct.w; { vec2 cd=cameraPosition.xz; float L=length(cd); float t=dot(ct.xy,cd)/max(L*L,1.); float off=length(ct.xy-cd*clamp(t,0.,1.2)); float hid=smoothstep(190.,130.,off)*step(.12,t)*smoothstep(150.,230.,L)*step(30.,ct.z); vec4 ip=instanceMatrix*vec4(transformed,1.); if(hid>.5&&ip.y>ct.z*.12)transformed*=0.; }\n#include <project_vertex>`); sh.fragmentShader = 'flat varying float vI;\n' + sh.fragmentShader.replace('#include <map_fragment>', `float q=fract(vI*3.),w1=fract(q*7.3),w2=fract(q*13.7),pk=floor(w1*5.);vec3 wall=pk<1.?vec3(.66,.60,.50):pk<2.?vec3(.70,.69,.66):pk<3.?vec3(.58,.50,.41):pk<4.?vec3(.52,.53,.53):vec3(.68,.62,.55); if(vI*3.>2.)wall=vec3(.60,.56,.50)*(.8+.3*w2); else if(vI*3.>1.)wall=vec3(.42,.44,.46); diffuseColor.rgb=wall*${tone};`).replace('#include <lights_fragment_end>', '#include <lights_fragment_end>\n{float ts=towerSh(vW);reflectedLight.directDiffuse*=ts;reflectedLight.directSpecular*=ts;}'); }); const im = new T.InstancedMesh(geo, mt, L.length); L.forEach((b, i) => { Q.setFromAxisAngle(Y, -b[6]); im.setMatrixAt(i, M4.compose(V.set(b[0], b[1], b[2]), Q, new T.Vector3(b[3], b[4], b[5]))); at.setXYZW(i, b[0], b[2], b[8], b[7]); }); im.frustumCulled = false; G.add(im); };
  extra(new T.BoxGeometry(1, 1, 1), sl, '.98'); extra(ring, pa, '.92');
  const lg = new T.BufferGeometry(); lg.setAttribute('position', new T.Float32BufferAttribute(lamps.flatMap(p => [p[0], 7, p[1]]), 3)); G.add(new T.Points(lg, dotM(1.15)));
  const pg = new T.BufferGeometry(); pg.setAttribute('position', new T.Float32BufferAttribute(tips, 3));
  G.add(new T.Points(pg, raw({ transparent: true, depthWrite: false, blending: T.AdditiveBlending, vertexShader: 'uniform float time;varying float b;void main(){vec4 p=modelViewMatrix*vec4(position,1.);b=.55+.45*sin(time*2.2+position.x);gl_PointSize=clamp(5200./-p.z,2.,9.);gl_Position=projectionMatrix*p;}', fragmentShader: 'varying float b;void main(){float d=length(gl_PointCoord-.5);gl_FragColor=vec4(vec3(1.,.16,.08)*smoothstep(.5,.05,d)*b*night,1.);}' })));
  return G;
}
// ---------- trees: flat pictures, relit by the hour. list: [x,z,kind,scale,(y)]
const SZ = [8.32, 8.32, 8.809, 8.32, 2.634];
export function trees(list, tx, shadow) {
  const g = new T.InstancedBufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute([-.5, 0, 0, .5, 0, 0, .5, 1, 0, -.5, 1, 0], 3)); g.setIndex([0, 1, 2, 0, 2, 3]); g.instanceCount = list.length;
  const A = new T.InstancedBufferAttribute(new Float32Array(list.length * 4), 4), B = new T.InstancedBufferAttribute(new Float32Array(list.length * 3), 3);
  list.forEach((t, i) => { A.setXYZW(i, t[0], t[4] || 0, t[1], t[3]); B.setXYZ(i, t[2], rnd() * 8, rnd()); }); g.setAttribute('iA', A); g.setAttribute('iB', B);
  const m = raw({
    side: T.DoubleSide, uniforms: { t1: { value: tx.trees1 }, t2: { value: tx.trees2 }, SZ: { value: SZ } }, alphaToCoverage: !shadow, transparent: !!shadow, depthWrite: !shadow, polygonOffset: !!shadow, polygonOffsetFactor: -2, polygonOffsetUnits: -4,
    vertexShader: `attribute vec4 iA;attribute vec3 iB;uniform float SZ[5];uniform vec3 sunDir;varying vec2 uA,uB;varying float mx,hue,kd;varying vec3 vW,L;
    void main(){ int k=int(iB.x+.5); float s=SZ[k]*iA.w; vec3 b=iA.xyz; if(k<3)b.y-=1.75*iA.w; vec3 w; float row=0.,ang;
    ${shadow ? `vec2 h=normalize(sunDir.xz); ang=atan(h.x,h.y); vec3 rt=vec3(h.y,0.,-h.x); float len=min(1./max(tan(asin(clamp(sunDir.y,.05,1.))),.2),3.2); w=b+rt*position.x*s-vec3(h.x,0.,h.y)*position.y*s*len; w.y=iA.y+.06; L=vec3(0.);`
        : `vec3 c=cameraPosition-(b+vec3(0.,s*.5,0.)); float el=asin(clamp(c.y/length(c),-1.,1.)); vec2 h=normalize(c.xz+vec2(1e-4)); ang=atan(h.x,h.y); row=step(.35,el); float e=row>.5?.593:.105; vec3 rt=vec3(h.y,0.,-h.x); vec3 up=normalize(vec3(-h.x*sin(e),cos(e),-h.y*sin(e)));
      w=b+vec3(0.,s*.5,0.)+rt*position.x*s+up*(position.y-.5)*s; L=vec3(dot(sunDir,rt),sunDir.y,dot(sunDir.xz,h));`}
    float f=mod(iB.y-ang/.785398,8.); float i0=floor(f),i1=mod(i0+1.,8.); mx=smoothstep(.25,.75,f-i0); vec2 q=vec2(position.x+.5,position.y)*.992+.004;
    float y=1.-(float(k)*2.+row+1.-q.y)/10.; uA=vec2((i0+q.x)/8.,y); uB=vec2((i1+q.x)/8.,y); hue=iB.z; kd=iB.x; vW=w; gl_Position=projectionMatrix*viewMatrix*vec4(w,1.);}`,
    fragmentShader: `uniform sampler2D t1,t2;varying vec2 uA,uB;varying float mx,hue,kd;varying vec3 vW,L;
    void main(){ vec4 a=mix(texture2D(t1,uA),texture2D(t1,uB),mx); ${shadow ? `float o=a.a*.62*clamp(max(sunCol.r,sunCol.b)*.5,0.,1.)*exp(-length(vW-cameraPosition)/520.); if(o<.01)discard; gl_FragColor=vec4(vec3(.012,.02,.012),o);` : `
      float al=clamp((a.a-.42)/max(fwidth(a.a),.001)+.5,0.,1.); if(al<.05)discard; vec3 b=mix(texture2D(t2,uA).rgb,texture2D(t2,uB).rgb,mx); vec3 r=a.rgb*a.rgb*.8; vec2 fb=b.rg*b.rg*.8;
      vec3 li=sunCol*towerSh(vW)*(max(L.x,0.)*r.r+max(-L.x,0.)*r.g+max(L.y,0.)*r.b+max(L.z,0.)*fb.x+max(-L.z,0.)*fb.y*1.2)*1.75; li+=amb*(r.r+r.g+r.b*2.6+fb.x*.6+fb.y)*.62+gnd*(r.r+r.g)*.4;
      vec3 lf=mix(vec3(.066,.142,.036),vec3(.135,.175,.052),hue*hue); float hq=fract(hue*13.7); lf=mix(lf,vec3(.165,.150,.055),step(.95,hq)); lf=mix(lf,vec3(.045,.105,.038),step(hq,.30)); if(kd>2.5&&kd<3.5)lf=vec3(.13,.19,.07); if(kd>3.5)lf=vec3(.10,.17,.05); lf*=.72+.55*fract(hue*7.); lf*=mix(.62,1.12,smoothstep(.0,.8,r.b+fb.x)); vec3 c=li*mix(lf,vec3(.42,.33,.25),clamp(b.b,0.,1.));
      gl_FragColor=vec4(c,al); ${END} gl_FragColor.rgb=hazeTo(gl_FragColor.rgb,vW);`}}`
  });
  const o = new T.Mesh(g, m); o.frustumCulled = false; if (shadow) o.renderOrder = 1; o.userData.A = A; return o;
}
// ---------- the towers: every part is one mesh, repeated for all floors of the five blocks
const GL = [ // glass: x0,z0,x1,z1 and the way it faces
  [-11, -13.35, -4.2, -13.35, 0, -1], [-4.2, -10.15, 1.68, -10.15, 0, -1], [4.43, -14.45, 13.45, -14.45, 0, -1], [13.45, -14.45, 13.45, -9.1, 1, 0],
  [-11.6, -7.8, -11.6, 2.1, -1, 0], [-11.6, 8.8, -11.6, 14.45, -1, 0], [-11.6, 14.45, -4.2, 14.45, 0, 1], [-4.2, 11.45, 1.68, 11.45, 0, 1], [1.68, 12.55, 7.7, 12.55, 0, 1]];
const h0 = FH - .36;
function pane(l, y0, y1, off = 0) { const P = [], N = [], U = [], I = []; let s = 0; l.forEach((g, i) => { let [a, b, c, d, nx, nz] = g; if ((c - a) * nz - (d - b) * nx < 0) [a, b, c, d] = [c, d, a, b]; const L = Math.hypot(c - a, d - b), o = i * 4; P.push(a + nx * off, y0, b + nz * off, c + nx * off, y0, d + nz * off, c + nx * off, y1, d + nz * off, a + nx * off, y1, b + nz * off); for (let k = 0; k < 4; k++) N.push(nx, 0, nz); U.push(s, 0, s + L, 0, s + L, 1, s, 1); I.push(o, o + 1, o + 2, o, o + 2, o + 3); s += L + 1.7; }); const q = new T.BufferGeometry(); q.setAttribute('position', new T.Float32BufferAttribute(P, 3)); q.setAttribute('normal', new T.Float32BufferAttribute(N, 3)); q.setAttribute('uv', new T.Float32BufferAttribute(U, 2)); q.setIndex(I); return q; }
const bx = (x0, x1, y0, y1, z0, z1) => boxAt(x1 - x0, y1 - y0, z1 - z0, (x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2);
export function towers(tx, small) {
  const G = new T.Group(), n = units.length, parts = [], up = {};
  const add = (geo, mat, o = {}) => { const m = new T.InstancedMesh(geo, mat, n); m.frustumCulled = false; if (o.sh !== 0) { m.castShadow = true; m.receiveShadow = true; } m.userData = o; parts.push(m); G.add(m); return m; };
  const pale = pbr({ color: 0xc9cbcc, roughness: .55, metalness: .04 }, tx.s_plaster, 4.05, 1), dark = pbr({ color: 0x24272b, roughness: .38, metalness: .4 }, tx.s_metal, 2.03, 1.1, { avg: .82 }), rib = std({ color: 0xb9bec4, roughness: .3, metalness: .55 }), frame = std({ color: 0x1f2023, roughness: .4, metalness: .5 }), soff = std({ color: 0x9b8069, roughness: .6 });
  const lit = std({ color: 0xb9babd, roughness: .6 }, sh => { sh.fragmentShader = sh.fragmentShader.replace('#include <opaque_fragment>', `{vec3 wn=inverseTransformDirection(vNormal,viewMatrix); if(wn.y<-.6)outgoingLight=vec3(.34,.22,.14)*(amb*.7+sunCol*.10)+vec3(1.,.66,.36)*lampK*night*.42*(.55+.45*sin(vW.x*1.7)*sin(vW.z*1.7));}\n#include <opaque_fragment>`); });
  add(sweep(outline(W + .1, D + .1, .3, 2), [[-.2, -.36], [0, -.34], [.02, -.02], [-.03, 0]], 'both'), lit);
  // cladding: dark core side, pale blocks and jambs, bright vertical ribs
  add(mergeGeometries([bx(12.9, 13.72, -.36, FH - .36, -8.9, 14.72), bx(7.7, 13.72, -.36, FH - .36, 13.95, 14.72), bx(-12.35, -11.6, -.36, FH - .36, 2.1, 8.8), bx(6.4, 7.75, -.36, FH - .36, 12.5, 14.1), bx(-11.7, -10.9, -.36, FH - .36, -8.4, -7.8)]), dark);
  add(mergeGeometries([bx(-13.75, -10.9, -.36, FH - .36, -14.78, -7.9), bx(1.62, 4.45, -.36, FH - .36, -14.78, -9.9), bx(-4.5, -4.12, -.36, FH - .36, -14.75, -10.1), bx(-4.5, -4.12, -.36, FH - .36, 11.4, 14.78), bx(1.6, 2.0, -.36, FH - .36, 11.4, 14.78), bx(-13.75, -11.5, -.36, FH - .36, 1.95, 2.3), bx(-13.75, -11.5, -.36, FH - .36, 7.45, 7.8), bx(-13.78, -13.2, -.36, FH - .36, 14.0, 14.78), bx(12.95, 13.78, -.36, FH - .36, -9.5, -8.8), bx(13.1, 13.75, -.36, FH - .36, -14.78, -14.2)]), pale);
  const rb = []; for (let z = -8; z < 14.6; z += 1.13) rb.push(bx(13.7, 13.92, -.36, FH - .36, z, z + .11)); for (let x = 8.2; x < 13.7; x += 1.13) rb.push(bx(x, x + .11, -.36, FH - .36, 14.7, 14.9)); for (const z of [-14.2, -12.4, -10.6, -8.8]) rb.push(bx(-13.93, -13.74, -.36, FH - .36, z, z + .16)); for (const x of [-13.2, -11.9, 1.95, 3, 4.05]) rb.push(bx(x, x + .16, -.36, FH - .36, -14.95, -14.76)); for (let z = 2.6; z < 8.6; z += .55) rb.push(bx(-12.45, -12.33, -.36, FH - .36, z, z + .06));
  add(mergeGeometries(rb), rib);
  // glass, with a furnished room behind it
  const PER = 1.6, gg = pane(GL, .02, h0), ids = new T.InstancedBufferAttribute(new Float32Array(n * 3), 3); units.forEach((u, i) => ids.setXYZ(i, u.i, u.m, u.sky ? 1 : 0)); gg.setAttribute('id', ids);
  const E = ['living', 'family', 'master', 'kitchen', 'office'].map(k => new T.Vector3(...rooms[k].eye));
  add(gg, raw({
    uniforms: { mini: { value: tx.mini }, hot: up.hot = { value: -1 }, hotK: up.hotK = { value: 0 }, EY: { value: E } },
    vertexShader: 'attribute vec3 id;varying vec3 vP,vW,vN;flat varying vec3 vI;varying float vA;void main(){vP=position;vA=uv.x;vI=id;vec4 w=modelMatrix*instanceMatrix*vec4(position,1.);vW=w.xyz;vN=vec3(normal.x*id.y,0.,normal.z*id.y);gl_Position=projectionMatrix*viewMatrix*w;}',
    fragmentShader: `uniform sampler2D mini;uniform vec3 EY[5];uniform float hot,hotK;varying vec3 vP,vW,vN;flat varying vec3 vI;varying float vA;
    vec4 pic(vec3 h,int r,float col){vec3 d=normalize(h-(r==0?EY[0]:r==1?EY[1]:r==2?EY[2]:r==3?EY[3]:EY[4]));vec2 u=vec2(atan(d.x,-d.z)/6.283185+.5,clamp((asin(d.y)*57.2958+64.)/120.,.004,.996));return texture2D(mini,vec2((clamp(u.x,.002,.998)+col)*.5,1.-(float(r)+1.-u.y)/5.));}
    void main(){ vec3 vd=normalize(vW-cameraPosition),rd=vec3(vd.x*vI.y,vd.y,vd.z*vI.y); vec3 n=normalize(vN); float F=vI.x; float bay=floor(vA/${PER}),fx=fract(vA/${PER});
      vec3 ro=vP,q=ro+rd*.3; vec3 a0=vec3(-11.5,0.,-8.3),a1=vec3(6.9,3.5,-3.5),b0=a0,b1=a1; int r=0;
      if(q.x>9.1&&q.z<-8.){a0=b0=vec3(9.2,0.,-14.4);a1=b1=vec3(13.4,3.5,-8.7);r=4;}
      else if(q.x>1.68&&q.z<-8.){a0=vec3(4.4,0.,-14.4);a1=vec3(9.,3.5,-9.9);b0=vec3(-11.5,0.,8.7);b1=vec3(-4.2,3.5,14.4);r=2;}
      else if(q.x>1.68){a0=b0=vec3(1.7,0.,5.3);a1=b1=vec3(6.6,3.5,12.5);r=3;}
      else if(q.x>-4.2){ if(q.z<0.){a0=b0=vec3(-4.2,0.,-10.1);} else {a0=b0=vec3(-4.1,0.,-3.4);a1=b1=vec3(1.6,3.5,11.4);r=1;} }
      else if(q.z<-8.4){a0=vec3(-11.,0.,-13.3);a1=vec3(-4.2,3.5,-8.4);b0=vec3(-11.5,0.,8.7);b1=vec3(-4.2,3.5,14.4);r=2;}
      else if(q.z>-3.3){ b0=vec3(-11.5,0.,8.7);b1=vec3(-4.2,3.5,14.4);r=2; if(q.z<5.){a0=vec3(-11.5,0.,-3.1);a1=vec3(-4.2,3.5,2.2);} else {a0=b0;a1=b1;} }
      vec3 iv=1./(abs(rd)+1e-5); vec3 e=(mix(a0,a1,step(0.,rd))-ro)*sign(rd)*iv; float t=max(min(e.x,min(e.y,e.z)),0.); vec3 h=ro+rd*t; h=b0+(h-a0)/(a1-a0)*(b1-b0);
      float rk=h11(F*3.7+float(r)*11.3+floor(q.x*.2)); float on=rk<.38?.05:.45+.75*h11(F*1.9+float(r)*5.1); if(vI.z>.5)on=1.25; vec4 a=pic(h,r,0.),b=pic(h,r,1.); vec3 lit=a.rgb*1.5*lampK*on,c=lit+b.rgb*1.2*skyT*.7;
      if(b.r+b.g+b.b<.003&&a.r+a.g+a.b<.003)c=skyAt(normalize(vec3(vd.x,max(vd.y,.03),vd.z)))*.6;
      float hh=h21(vec2(bay,F*1.7)),cu=0.; if(hh<.10)cu=1.; else if(hh<.22)cu=step(fx,.35); else if(hh<.32)cu=step(.7,fx); if(vI.z>.5)cu=0.;
      float fo=.5+.5*sin(vA*34.+2.*sin(vA*9.)); vec3 cc=vec3(.72,.65,.55)*(.55+.45*fo)*(lampK*on*(.20+.22*smoothstep(3.6,.0,vP.y))*vec3(1.,.78,.52)*1.1+skyT*.16+sunCol*max(dot(n,sunDir),0.)*.34+amb*.26); c=mix(c,cc,cu*.93);
      float fl=smoothstep(.03,.0,abs(fx-.5)-.47)+smoothstep(.05,.0,abs(vP.y-2.75)-.03)+smoothstep(.0,.05,vP.y-3.42); c=mix(c,vec3(.016)*(amb*2.+sunCol*.5),clamp(1.-smoothstep(.0,.03,abs(fx-.5)*-1.+.485)+smoothstep(.05,.02,abs(vP.y-2.75))+smoothstep(3.42,3.47,vP.y),0.,1.));
      float ndv=max(dot(-vd,n),0.); vec3 rf=reflect(vd,normalize(n+.018*vec3(h11(bay+F*7.)-.5,h11(bay*3.+F)-.5,h11(bay*5.+F)-.5))); vec3 rs=rf.y>0.?skyAt(vec3(rf.x,max(rf.y,.01),rf.z)):mix(vec3(.05,.07,.035)*(amb+sunCol*.35),skyAt(normalize(vec3(rf.x,.02,rf.z))),exp(rf.y*9.)); rs+=sunCol*pow(max(dot(rf,sunDir),0.),240.)*1.6;
      float k=clamp(.22+.78*pow(1.-ndv,3.6),0.,1.); c=c*(1.-k)*vec3(.62,.68,.71)*mix(1.,2.3,night)+rs*k*vec3(.90,.97,1.02); if(abs(F-hot)<.5)c+=vec3(1.,.72,.4)*hotK*(.12+.5*c);
      gl_FragColor=vec4(c,1.);${END}gl_FragColor.rgb=hazeTo(gl_FragColor.rgb,vW);}`
  }), { glass: 1 });
  // rails
  // mullions and transoms with real depth, posts on the balconies, a table for two
  const mu = []; for (const [a, b, c, d, nx, nz] of GL) { const L = Math.hypot(c - a, d - b), n = Math.max(1, Math.round(L / 1.6)); for (let i = 0; i <= n; i++) { const x = a + (c - a) * i / n + nx * .06, z = b + (d - b) * i / n + nz * .06; mu.push(bx(x - .035, x + .035, .02, h0, z - .035, z + .035)); } for (const y of [.06, 2.75, h0 - .05]) mu.push(nx ? bx(a + nx * .06 - .035, a + nx * .06 + .035, y - .035, y + .035, Math.min(b, d), Math.max(b, d)) : bx(Math.min(a, c), Math.max(a, c), y - .035, y + .035, b + nz * .06 - .035, b + nz * .06 + .035)); }
  add(mergeGeometries(mu), frame, { sh: 0, glass: 1 });
  if (!small) { const f = [], cy = (r, h, x, y, z) => new T.CylinderGeometry(r, r, h, 14).translate(x, y, z); for (const [x, z] of [[-12.75, -3.4], [-12.75, 11.2], [-7.6, 13.6], [4.8, 13.6]]) { f.push(cy(.33, .03, x, .5, z), cy(.03, .5, x, .25, z), cy(.18, .02, x, .02, z)); for (const e of [-1, 1]) { const lx = x > -12 ? e * .8 : 0, lz = x > -12 ? 0 : e * .8; f.push(boxAt(.52, .08, .52, x + lx, .40, z + lz), boxAt(.46, .3, .46, x + lx, .2, z + lz), boxAt(x > -12 ? .07 : .52, .42, x > -12 ? .52 : .07, x + lx + (x > -12 ? e * .25 : 0), .62, z + lz + (x > -12 ? 0 : e * .25))); } } add(mergeGeometries(f.map(q => q.index ? q.toNonIndexed() : q)), std({ color: 0x6d6257, roughness: .75 }), { sh: 0 }); }
  // facade lighting: slim warm lines that come on at dusk
  const led = std({ color: 0x9a9a98, roughness: .5 }, sh => { sh.fragmentShader = sh.fragmentShader.replace('#include <emissivemap_fragment>', 'totalEmissiveRadiance+=vec3(1.,.80,.54)*smoothstep(.25,.75,night)*lampK*4.2;'); });
  add(mergeGeometries([bx(-13.99, -13.93, -.36, h0 + .02, -8.02, -7.96), bx(-13.99, -13.93, -.36, h0 + .02, 14.8, 14.86), bx(4.42, 4.48, -.36, h0 + .02, -14.98, -14.92), bx(-13.86, -13.8, -.36, h0 + .02, -14.86, -14.8), bx(13.92, 13.98, -.36, h0 + .02, -8.96, -8.9), bx(13.92, 13.98, -.36, h0 + .02, 14.76, 14.82)]), led, { sh: 0 });
  add(mergeGeometries([bx(-14, -13.94, -.86, -.8, -8.1, 14.95), bx(-13.95, 2, -.86, -.8, 14.97, 15.03), bx(-13.95, 4.5, -.86, -.8, -15.03, -14.97)]), led, { band: 1, sh: 0 });
  const rails = [[-13.55, -7.8, -13.55, 1.95, -1, 0], [-13.55, 7.8, -13.55, 14.0, -1, 0], [-4.1, -14.6, 1.6, -14.6, 0, -1], [-10.9, -14.6, -4.5, -14.6, 0, -1], [-13.2, 14.62, -4.5, 14.62, 0, 1], [-4.1, 14.62, 1.6, 14.62, 0, 1], [2.0, 14.62, 7.7, 14.62, 0, 1]];
  { const ps = []; for (const r of rails) { const L = r[4] ? r[3] - r[1] : r[2] - r[0], n = Math.round(L / 1.5); for (let i = 0; i <= n; i++) { const x = r[4] ? r[0] : r[0] + L * i / n, z = r[4] ? r[1] + L * i / n : r[1]; ps.push(bx(x - .02, x + .02, 0, 1.12, z - .02, z + .02)); } } if (!small) add(mergeGeometries(ps), frame, { sh: 0 }); }
  add(mergeGeometries(rails.map(r => r[4] ? bx(r[0] - .04, r[0] + .04, 1.1, 1.17, r[1], r[3]) : bx(r[0], r[2], 1.1, 1.17, r[1] - .04, r[1] + .04))), frame, { sh: 0 });
  add(pane(rails, .02, 1.1), raw({
    transparent: true, depthWrite: false, side: 2, vertexShader: 'varying vec3 vW,vN;varying float vA;void main(){vec4 w=modelMatrix*instanceMatrix*vec4(position,1.);vW=w.xyz;vA=uv.x;vN=mat3(instanceMatrix)*normal;gl_Position=projectionMatrix*viewMatrix*w;}',
    fragmentShader: `varying vec3 vW,vN;varying float vA;void main(){vec3 d=normalize(vW-cameraPosition),n=normalize(vN);if(dot(d,n)>0.)n=-n;vec3 r=reflect(d,n);float f=.06+.9*pow(1.-max(dot(-d,n),0.),4.);float j=1.-smoothstep(.0,.02,abs(fract(vA/1.5)-.5));vec3 c=skyAt(vec3(r.x,abs(r.y)+.02,r.z))+sunCol*pow(max(dot(r,sunDir),0.),90.);gl_FragColor=vec4(c,clamp(f+.05+j*.3,0.,1.));${END}gl_FragColor.rgb=hazeTo(gl_FragColor.rgb,vW);}`
  }), { sh: 0 });
  // the pale portal frames that tie several storeys together
  add(mergeGeometries([bx(-13.95, -13.5, -.75, .28, -8.1, 14.9), bx(-13.95, 2.0, -.75, .28, 14.5, 14.98), bx(-13.95, 4.5, -.75, .28, -14.98, -14.5)]), pale, { band: 1 });
  // glow on the floor you point at
  const halo = new T.Mesh(sweep(outline(W + .9, D + .9, .3, 2), [[0, -.09], [0, .09]]), raw({ side: 2, transparent: true, blending: T.AdditiveBlending, depthWrite: false, uniforms: { k: up.hotK }, vertexShader: 'void main(){gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: 'uniform float k;void main(){gl_FragColor=vec4(vec3(1.,.86,.6)*k*1.5,1.);}' })), halo2 = halo.clone(); G.add(halo, halo2);
  // plants on the balconies
  const pl = []; for (const u of units) for (const [x, z, a, b] of [[-13.1, -7.2, 0, 1.2], [-13.1, .8, 0, 1.2], [-13.1, 8.6, 0, 1.2], [-13.0, 13.3, .7, .3], [1.2, -14.1, .3, .3], [-3.6, 14.1, .5, .2], [4.6, 14.1, 2, .1]]) if (rnd() < .72) pl.push([u.i, x + (rnd() - .5) * a * 2, z + (rnd() - .5) * b * 2, .32 + rnd() * .34]);
  const leaves = trees(pl.map(p => [0, 0, 4, p[3], 0]), tx); G.add(leaves);
  // roofs
  const roof = {}, disc = c => std({ color: c, roughness: .8 }), rt = [];
  for (const t in blocks) {
    const b = blocks[t], g = roof[t] = new T.Group(); g.position.set(b.x, levelY(b.top + 1), b.z); g.scale.set(b.s, 1, b.s); if (b.m < 0) g.rotation.y = Math.PI; G.add(g);
    const w = [], dk = [], wd = []; w.push(sweep(outline(W + .1, D + .1, .3, 2), [[-.2, -.36], [0, -.34], [.02, 0]], 'both'));
    for (const [x0, x1, z0, z1] of [[-13.8, -13.4, -14.8, 14.8], [-13.8, 13.8, 14.4, 14.8], [-13.8, 13.8, -14.8, -14.4]]) w.push(bx(x0, x1, -.3, 1.3, z0, z1)); dk.push(bx(13.3, 13.75, -.3, 1.3, -14.8, 14.8));
    if (b.heli) { w.push(bx(3.2, 13, 0, 3.4, -7.5, 13)); dk.push(bx(5, 12.4, 3.4, 5.0, -5.5, 5)); wd.push(bx(-12.6, -3.5, .02, .12, 6, 13.6)); const hx = -6, hz = -5.6; dk.push(new T.CylinderGeometry(7.4, 7.0, .35, 56).toNonIndexed().translate(hx, 3.0, hz)); for (let i = 0; i < 8; i++) { const a = i * .785; dk.push(bx(hx + Math.cos(a) * 6 - .1, hx + Math.cos(a) * 6 + .1, 0, 3, hz + Math.sin(a) * 6 - .1, hz + Math.sin(a) * 6 + .1)); } const top = new T.Mesh(new T.CircleGeometry(7.3, 56).rotateX(-Math.PI / 2), disc(0x4c6f69)), ring = new T.Mesh(new T.RingGeometry(6.7, 7.1, 56).rotateX(-Math.PI / 2), disc(0xd9b13a)), H = new T.Mesh(mergeGeometries([bx(-2.2, -1.5, 0, .02, -2.8, 2.8), bx(1.5, 2.2, 0, .02, -2.8, 2.8), bx(-1.5, 1.5, 0, .02, -.35, .35)]), disc(0xeeeeee)); top.position.set(hx, 3.19, hz); ring.position.set(hx, 3.21, hz); H.position.set(hx, 3.21, hz); g.add(top, ring, H); }
    if (b.sky) { // Sky Club terrace: timber deck, pergola, pool, lounge seats
      wd.push(bx(-13, 6.4, .02, .14, -14, 14)); w.push(bx(6.6, 13.2, 0, 4.2, -9, 14)); for (let i = 0; i < 24; i++) wd.push(bx(-12.6, -3.6, 3.15, 3.33, -13.4 + i * .42, -13.28 + i * .42)); for (const [x, z] of [[-12.4, -13.2], [-3.8, -13.2], [-12.4, -3.9], [-3.8, -3.9]]) dk.push(bx(x - .1, x + .1, 0, 3.2, z - .1, z + .1)); dk.push(bx(-12.7, -3.5, 3.0, 3.16, -13.5, -13.3), bx(-12.7, -3.5, 3.0, 3.16, -4, -3.8));
      for (const [x, z, a, c] of [[-10.4, -11.8, 3, 1], [-11.7, -9.6, 1, 3], [-5.4, -11.8, 2.4, 1], [-9.4, 9.6, 3.2, 1], [-11.4, 7.6, 1, 3], [-4.2, 10.6, 2.6, 1]]) w.push(bx(x - a / 2, x + a / 2, .14, .55, z - c / 2, z + c / 2), a > c ? bx(x - a / 2, x + a / 2, .5, .95, z - c / 2, z - c / 2 + .22) : bx(x - a / 2, x - a / 2 + .22, .5, .95, z - c / 2, z + c / 2));
      for (const [x, z] of [[-8.6, -9], [-5, -9], [-9, 7.4], [-4.2, 8.4]]) dk.push(new T.CylinderGeometry(.6, .6, .4, 28).toNonIndexed().translate(x, .36, z)); for (const [x, z] of [[-9.2, 1.4], [-5, 2.2], [-1, 9.6]]) { w.push(new T.ConeGeometry(1.9, .55, 20).toNonIndexed().translate(x, 2.9, z)); dk.push(bx(x - .04, x + .04, 0, 2.7, z - .04, z + .04)); for (let i = 0; i < 4; i++) { const a = i * 1.57 + .5; w.push(bx(x + Math.cos(a) * 1.1 - .24, x + Math.cos(a) * 1.1 + .24, .14, .6, z + Math.sin(a) * 1.1 - .24, z + Math.sin(a) * 1.1 + .24)); } dk.push(new T.CylinderGeometry(.55, .55, .06, 24).toNonIndexed().translate(x, .82, z)); }
      w.push(bx(1.4, 6.3, .1, .5, -13.6, -4)); const p = new T.Mesh(new T.PlaneGeometry(4.4, 9).rotateX(-Math.PI / 2), water(0x4bc6dc, 1.2)); p.position.set(3.85, .52, -8.8); g.add(p); const pd = new T.BufferGeometry(), dd = []; for (let i = 0; i < 5; i++) for (let j = 0; j < 4; j++) dd.push(-12 + i * 2, 3.0, -12.6 + j * 2.7); for (let i = 0; i < 12; i++) dd.push(-13.2, .4, -13 + i * 2.35); pd.setAttribute('position', new T.Float32BufferAttribute(dd, 3)); g.add(new T.Points(pd, dotM(.14)));
      for (const [x, z, k, s] of [[-.6, -12.4, 0, .34], [-.8, 12.6, 2, .36], [-12.4, 12.4, 0, .33], [-1.4, -3, 4, .8], [-12.6, 3.6, 4, .8], [-6.6, 12.9, 4, .7], [.4, 4, 4, .8]]) rt.push([b.x + x, b.z + z, k, s, levelY(b.top + 1) + .1]); }
    if (t == 'V') { w.push(bx(2, 13, 0, 3.6, -6, 13)); dk.push(bx(5, 12, 3.6, 5.2, -3, 6)); }
    const ni = l => mergeGeometries(l.map(q => q.index ? q.toNonIndexed() : q)); g.add(shadowed(new T.Mesh(ni(w), pale))); if (dk.length) g.add(shadowed(new T.Mesh(ni(dk), frame))); if (wd.length) { const q = ni(wd), p = q.attributes.position, v = q.attributes.uv; for (let i = 0; i < v.count; i++) v.setXY(i, p.getZ(i) / 1.6, p.getX(i) / 1.6); g.add(shadowed(new T.Mesh(q, pbr({ color: 0x8a5f3f, roughness: .55 }, tx.s_deck, 1.4, 1, { mir: 1, dry: .3, avg: .74 })))); }
  }
  const rl = trees(rt, tx); G.add(rl);
  // the shared core between IV and V
  const lk = blocks.IV, lm = new T.Mesh(boxAt(6.4, levelY(55) + 1, 15, (blocks.IV.x + blocks.V.x) / 2, (levelY(55) + 1) / 2, 21.6), dark); G.add(shadowed(lm));
  // heights
  const lift = new Float32Array(n), S = new T.Vector3(), PV = new T.Vector3(); let key = '';
  const K0 = { I: 0, II: 0, III: 0, IV: 0, V: 0 };
  function set(open, k, gk, nb = K0, lv = 1) { // open floor, how far its tower is lifted, glass gone, lift of the neighbours above level lv
    const kk = (open ? open.i + '/' + k.toFixed(4) + '/' + gk.toFixed(3) : '-') + lv + Object.values(nb).map(x => x.toFixed(3)); if (kk == key) return false; key = kk; const kt = {}; for (const t in blocks) kt[t] = open && open.t == t ? k : nb[t]; const L0_ = open ? open.l : lv, up_ = (t, l) => kt[t] > 0 && l > L0_ ? kt[t] * (50 + (l - L0_) * 3.4) : 0;
    units.forEach((u, i) => { lift[i] = up_(u.t, u.l); const hide = lift[i] > 48; Q.setFromAxisAngle(Y, u.m < 0 ? Math.PI : 0); PV.set(u.x, u.y + lift[i], u.z);
      for (const m of parts) { let y = 1; if (m.userData.glass && u == open) y = 1 - gk; const off = hide || (m.userData.band && u.l % 9 != 1); S.set(off ? 1e-5 : u.s, off ? 1e-5 : y || 1e-5, off ? 1e-5 : u.s); m.setMatrixAt(i, M4.compose(PV, Q, S)); } });
    parts.forEach(m => m.instanceMatrix.needsUpdate = true); const q = Math.max(kt.IV, kt.V); lm.scale.y = 1 - q * (1 - Math.min(1, levelY(L0_ + 1) / levelY(55)));
    for (const t in blocks) { const L = up_(t, blocks[t].top + 1); roof[t].position.y = levelY(blocks[t].top + 1) + L; roof[t].visible = L < 48; if (blocks[t].sky) { const a = rl.userData.A; rt.forEach((r, i) => a.setY(i, L > 48 ? -900 : r[4] + L)); a.needsUpdate = true; } }
    const a = leaves.userData.A; pl.forEach((p, i) => { const u = units[p[0]]; a.setXYZ(i, u.x + u.m * u.s * p[1], lift[u.i] > 48 ? -900 : u.y + lift[u.i] + .02, u.z + u.m * u.s * p[2]); }); a.needsUpdate = true; return true;
  }
  function hover(u) { up.hot.value = u ? u.i : -1; halo.visible = halo2.visible = !!u; if (u) for (const [h, y] of [[halo, u.y], [halo2, u.y + FH - .36]]) { h.position.set(u.x, y, u.z); h.scale.set(u.s, 1, u.s); } }
  hover(null); set(null, 0, 0); return { group: G, set, hover, hotK: up.hotK, lift };
}
export const dotM = s => raw({ transparent: true, depthWrite: false, blending: T.AdditiveBlending, uniforms: { s: { value: s } }, vertexShader: 'uniform float s;void main(){vec4 p=modelViewMatrix*vec4(position,1.);gl_PointSize=clamp(s*1900./-p.z,1.5,26.);gl_Position=projectionMatrix*p;}', fragmentShader: 'void main(){float d=length(gl_PointCoord-.5)*2.;gl_FragColor=vec4(vec3(1.,.74,.42)*(smoothstep(1.,.0,d)*.55+smoothstep(.35,.1,d))*lampK*night,1.);}' });
export const water = (c, glow) => raw({
  
  uniforms: { col: { value: new T.Color(c) }, glow: { value: glow } }, vertexShader: 'varying vec3 vW;void main(){vec4 w=modelMatrix*vec4(position,1.);vW=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}',
  fragmentShader: `${MIR}uniform vec3 col;uniform float glow;varying vec3 vW;void main(){vec3 d=normalize(vW-cameraPosition);vec2 p=vW.xz;vec2 g=(vec2(texture2D(noise,p/9.+time*.02).b+texture2D(noise,p.yx/5.-time*.021).b,texture2D(noise,p/7.-time*.017).b+texture2D(noise,p.yx/4.+time*.023).b)-1.)*.10;g+=rings(vW.xz)*.35; vec3 n=normalize(vec3(g.x,1.,g.y)),r=reflect(d,n);r.y=abs(r.y);float f=.04+.96*pow(1.-max(dot(-d,n),0.),5.);float ca=pow(1.-abs(texture2D(noise,p/21.+time*.008).b-texture2D(noise,p/16.-time*.007).b),9.);vec3 b=col*(amb+sunCol*.4)*(.6+.5*ca)+col*glow*lampK*night*(.5+.7*ca);gl_FragColor=vec4(mix(b,skyAt(r)+sunCol*pow(max(dot(r,sunDir),0.),200.)*3.,f),1.);${END}{vec4 mc=mirror(vW,g*.10);gl_FragColor.rgb=mix(gl_FragColor.rgb,mc.rgb,mc.a*clamp(f*1.1+.06,0.,.8));}gl_FragColor.rgb=hazeTo(gl_FragColor.rgb,vW);}`
});

// ---------- lawn: blades that live around the camera and keep off the paving
export function grass(tx, small) {
  const n = small ? 9000 : 30000, g = new T.InstancedBufferGeometry(), P = [], I = []; for (let b = 0; b < 4; b++) { const a = b * 1.7 + .4, c = Math.cos(a), s = Math.sin(a), o = b * .035; for (const [x, y] of [[-1, 0], [1, 0], [-.6, .55], [.6, .55], [0, 1]]) P.push(x * .011 * c + Math.cos(b * 2.3) * o, y, x * .011 * s + Math.sin(b * 2.3) * o); const k = b * 5; I.push(k, k + 1, k + 2, k + 1, k + 3, k + 2, k + 2, k + 3, k + 4); } g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setIndex(I); const S = new Float32Array(n * 4); for (let i = 0; i < n * 4; i++) S[i] = rnd(); g.setAttribute('s', new T.InstancedBufferAttribute(S, 4)); g.instanceCount = n;
  const m = new T.Mesh(g, raw({ side: 2, uniforms: { court: { value: tx.court } }, vertexShader: `attribute vec4 s;uniform sampler2D court,noise;uniform float time,ov;varying vec3 vW;varying vec2 q;
    void main(){ const float B=34.; vec2 c=s.xy*B; c=mod(c-cameraPosition.xz,B)-B*.5; float d=length(c); vec2 w=c+cameraPosition.xz; vec2 u=w/280.+.5; u.y=1.-u.y; vec4 k=texture2D(court,u); float ok=step(k.r,.40)*step(k.g,.44)*step(abs(w.x),132.)*step(abs(w.y),98.)*smoothstep(B*.5,B*.36,d); float n=texture2D(noise,w/47.).b; float h=(.05+.10*s.z)*(.5+.9*n)*ok; float a=s.w*6.28; vec3 p=position; p.xz=mat2(cos(a),-sin(a),sin(a),cos(a))*p.xz*(1.+d*.10); float b=p.y*p.y; p.y*=h; p.xz+=vec2(cos(a*3.),sin(a*3.))*b*h*.45+vec2(.03,.015)*b*(sin(time*(1.6+ov)+w.x*.9+w.y*.7)+.4)*(.6+ov); if(ok<.02)p*=0.; vW=vec3(w.x+p.x,p.y,w.y+p.z); q=vec2(position.y,s.z+n); gl_Position=projectionMatrix*viewMatrix*vec4(vW,1.); }`,
    fragmentShader: `uniform float wet;varying vec3 vW;varying vec2 q;void main(){ vec3 b=mix(vec3(.030,.052,.014),mix(vec3(.080,.125,.034),vec3(.150,.150,.060),smoothstep(.9,1.5,q.y)),q.x); vec3 vd=normalize(vW-cameraPosition); float ts=towerSh(vW); vec3 c=b*(amb*1.05+sunCol*ts*(.34+.5*max(sunDir.y,0.)+.55*pow(max(dot(vd,sunDir),0.),3.)*q.x)+vec3(1.,.7,.4)*lampK*night*.08); c*=1.-.25*wet; gl_FragColor=vec4(c,1.); ${END}gl_FragColor.rgb=hazeTo(gl_FragColor.rgb,vW); }` })); m.frustumCulled = false; m.visible = false; return m;
}
