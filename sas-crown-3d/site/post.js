// The camera: soft contact shadows, glow around lights, a gentle film grade. The scene arrives already tone mapped.
import * as T from 'three';
import { SKY, U } from './core.js';
export function camera3(R, small) {
  const rt = new T.WebGLRenderTarget(4, 4, { type: T.HalfFloatType, samples: small ? 2 : 4, colorSpace: T.SRGBColorSpace, generateMipmaps: false, depthTexture: new T.DepthTexture(4, 4, T.UnsignedIntType) });
  rt.isXRRenderTarget = true; // three then tone maps and encodes into it, exactly as it would on the canvas
  const half = () => new T.WebGLRenderTarget(4, 4, { type: T.UnsignedByteType, depthBuffer: false }), aoT = half(), fogT = half(), dn = [0, 1, 2, 3, 4, 5].map(() => new T.WebGLRenderTarget(4, 4, { type: T.HalfFloatType, depthBuffer: false })), up = [0, 1, 2, 3, 4].map(() => new T.WebGLRenderTarget(4, 4, { type: T.HalfFloatType, depthBuffer: false }));
  const cam = new T.OrthographicCamera(-1, 1, 1, -1, 0, 1), quad = new T.Mesh(new T.PlaneGeometry(2, 2)), sc = new T.Scene(); quad.frustumCulled = false; sc.add(quad);
  const vs = 'varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}', M = (fragmentShader, uniforms) => new T.ShaderMaterial({ vertexShader: vs, fragmentShader, uniforms, depthTest: false, depthWrite: false, toneMapped: false });
  const px = { value: new T.Vector2() }, inv = { value: new T.Matrix4() }, pr = { value: new T.Matrix4() }, nf = { value: new T.Vector2() }, D = { value: rt.depthTexture }, C = { value: rt.texture };
  const LIN = 'uniform sampler2D D;uniform vec2 nf;float lin(vec2 u){float z=texture2D(D,u).r;return nf.x*nf.y/(nf.y-z*(nf.y-nf.x));}';
  const ao = M(`varying vec2 v;${LIN}uniform vec2 px;uniform mat4 inv;
    vec3 pos(vec2 u){float z=lin(u);vec4 p=inv*vec4(u*2.-1.,.5,1.);vec3 r=p.xyz/p.w;return r*(z/-r.z);}
    void main(){ vec2 c0=v+px*.5; float z=lin(c0); if(z>2600.){gl_FragColor=vec4(1.);return;} vec3 p=pos(c0); vec3 dx1=pos(c0+vec2(px.x,0.))-p,dx2=p-pos(c0-vec2(px.x,0.)),dy1=pos(c0+vec2(0.,px.y))-p,dy2=p-pos(c0-vec2(0.,px.y)); vec3 dx=abs(dx1.z)<abs(dx2.z)?dx1:dx2,dy=abs(dy1.z)<abs(dy2.z)?dy1:dy2; vec3 n=normalize(cross(dx,dy));
      vec2 g=floor(gl_FragCoord.xy); float rot=fract(52.9829189*fract(dot(mod(g,4.),vec2(.06711056,.00583715))*31.7))*6.2832; float o=0.; float asp=px.y/px.x;
      for(int k=0;k<2;k++){ float rad=k==0?.011:.040; float R=rad*z*1.1; float s=0.; for(int i=0;i<9;i++){ float a=rot+float(i)*2.399963,r=sqrt((float(i)+.6)/9.)*rad; vec2 u=c0+vec2(cos(a)/asp*1.,sin(a))*r*1.45; vec3 q=pos(u)-p; float l=length(q); s+=max(dot(n,q)/l-.10,0.)*smoothstep(R*2.6,R*.8,l); } o+=s/9.*(k==0?1.5:1.15); }
      gl_FragColor=vec4(vec3(clamp(1.-o,0.,1.)),1.); }`, { D, nf, px, inv });
  // glow: light above the threshold is spread over six sizes and gathered again
  const down = M('varying vec2 v;uniform sampler2D S;uniform vec2 px;uniform float th;void main(){vec3 s=vec3(0.);float w=0.;for(int i=0;i<5;i++){vec2 o=i==0?vec2(0.):vec2(i<3?-1.:1.,(i&1)==0?-1.:1.);vec3 c=min(texture2D(S,v+o*px).rgb,1.);float k=i==0?2.:1.;if(th>0.){float l=max(c.r,max(c.g,c.b));float e=clamp((l-th)/(1.-th),0.,1.);c*=e*e*(1.+1.4*e);k/=1.+l;}s+=c*k;w+=k;}gl_FragColor=vec4(s/w,1.);}', { S: { value: null }, px, th: { value: 0 } });
  const upM = M('varying vec2 v;uniform sampler2D S,P;uniform vec2 px;uniform float k;void main(){vec3 s=vec3(0.);for(int i=0;i<8;i++){float a=float(i)*.7854;s+=texture2D(S,v+vec2(cos(a),sin(a))*px*1.6).rgb;}gl_FragColor=vec4(texture2D(P,v).rgb+s/8.*k,1.);}', { S: { value: null }, P: { value: null }, px, k: { value: 1 } });
  // mist you can look into: the ray is walked from the lens to what it hits, and at each step the sun may or may not reach it past the towers
  const LN = 10, lampP = [...Array(LN)].map(() => new T.Vector4()), cw = { value: new T.Matrix4() }, cp = { value: new T.Vector3() };
  const fog = M(`varying vec2 v;${SKY}${LIN}uniform mat4 inv,cw;uniform vec3 cp;uniform float fogK,far_;uniform vec4 LP[${LN}];
    void main(){ float z=min(lin(v),1400.); vec4 e=inv*vec4(v*2.-1.,.5,1.); vec3 r=e.xyz/e.w; r/=-r.z; float len=length(r)*z; vec3 d=normalize(mat3(cw)*r); float g=.72,mu=dot(d,sunDir); float ph=(1.-g*g)/pow(1.+g*g-2.*g*mu,1.5)*.080+.05; float mo=.05+.10*pow(max(mu,0.),8.);
      float jt=fract(52.9829189*fract(dot(floor(gl_FragCoord.xy),vec2(.06711056,.00583715)))); float T_=1.; vec3 S=vec3(0.); const int N=14; float L=min(len,1100.); vec3 hz=skyAt(normalize(vec3(d.x,.05,d.z)));
      for(int i=0;i<N;i++){ float a=(float(i)+jt)/float(N),b=(float(i)+1.+jt)/float(N); float t=L*a*a,dt=min(L,L*b*b)-t; vec3 p=cp+d*t; float h=max(p.y,0.); float n=texture2D(noise,p.xz/310.+vec2(time*.0035+h*.006,h*.019)).g*.6+texture2D(noise,p.xz/74.+vec2(-time*.006+h*.013,h*.031)).b*.4; float den=fogK*.0021*(exp(-h/38.)*(.25+1.5*smoothstep(.25,.75,n))+.10*exp(-h/220.)); float k=1.-exp(-den*dt); float s=towerSh(p); vec3 li=sunCol*(1.-ov)*mix(ph,mo,night)*s+hz*mix(.62,.80,ov)+vec3(1.,.70,.40)*lampK*night*.016*exp(-h/30.); S+=T_*k*li; T_*=1.-k; }
      for(int i=0;i<${LN};i++){ vec4 l=LP[i]; if(l.w<=0.)continue; vec3 o=l.xyz-cp; float b=dot(o,d),h=sqrt(max(dot(o,o)-b*b,.012)); float c=(atan((len-b)/h)+atan(b/h))/h; S+=vec3(1.,.74,.44)*c*l.w*night*lampK*(.005+.011*fogK); }
      gl_FragColor=vec4(S,T_); }`, { D, nf, inv, cw, cp, LP: { value: lampP }, far_: { value: 1 } }); Object.assign(fog.uniforms, U);
  const fin = M(`varying vec2 v;uniform sampler2D C,A,B1,F;${LIN}uniform vec2 px,apx,fpx;uniform float aoK,night,time,room,bk,sat,con,ov,rain;uniform vec3 shT,hiT;
    float hash(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
    vec3 dis(vec3 x){return pow(clamp((x*(2.51*x+.03))/(x*(2.43*x+.59)+.14),0.,1.),vec3(1./2.2));}
    void main(){ vec3 c=texture2D(C,v).rgb; vec3 bl=(texture2D(C,v+vec2(px.x,0.)).rgb+texture2D(C,v-vec2(px.x,0.)).rgb+texture2D(C,v+vec2(0.,px.y)).rgb+texture2D(C,v-vec2(0.,px.y)).rgb)*.25; c+=clamp((c-bl)*.22,-.05,.05);
      float z=lin(v); if(aoK>.01){ float s=0.,w=0.; for(int i=0;i<16;i++){ vec2 o=(vec2(i%4,i/4)-1.5)*apx; float q=exp(-abs(lin(v+o)-z)/(z*.014+.06))+1e-4; s+=texture2D(A,v+o).r*q; w+=q; } float a=mix(1.,s/w,aoK*exp(-z/1500.)*step(z,2600.)); float l=dot(c,vec3(.3,.6,.1)); a=mix(a,1.,smoothstep(.45,.95,l)*night); c*=mix(vec3(a),vec3(1.),vec3(.0,.03,.06)*(1.-night)); }
      if(room<.5){ vec4 s=vec4(0.);float w=0.; for(int i=0;i<9;i++){ vec2 o=(vec2(i%3,i/3)-1.)*fpx; float zz=lin(v+o),q=exp(-abs(zz-z)/(z*.06+.4))+1e-4; s+=texture2D(F,v+o)*q; w+=q; } s/=w; vec3 in_=dis(s.rgb); c=c*mix(s.a,1.,.12)+in_*(1.-c*.55); }
      vec3 g=texture2D(B1,v).rgb*bk; c=1.-(1.-min(c,1.))*(1.-clamp(g,0.,1.));
      // grade: split toning, contrast around mid grey, saturation
      float l=dot(c,vec3(.3,.59,.11)); c*=mix(shT,hiT,smoothstep(.05,.80,l)); c=mix(c,c*c*(3.-2.*c),con); l=dot(c,vec3(.3,.59,.11)); c=mix(vec3(l),c,sat); vec2 q=v-.5; c*=1.-dot(q,q)*.36; c+=(hash(gl_FragCoord.xy+fract(time)*61.)-.5)*.018; gl_FragColor=vec4(c,1.); }`, { C, A: { value: aoT.texture }, F: { value: fogT.texture }, B1: { value: up[0].texture }, D, nf, px, apx: { value: new T.Vector2() }, fpx: { value: new T.Vector2() }, aoK: { value: 1 }, night: U.night, time: U.time, ov: U.ov, rain: U.rain, room: { value: 0 }, bk: { value: .2 }, sat: { value: 1 }, con: { value: .2 }, shT: { value: new T.Vector3(1, 1, 1) }, hiT: { value: new T.Vector3(1, 1, 1) } });
  const s = new T.Vector2(); let W = 0, H = 0; const pass = (m, t) => { quad.material = m; R.setRenderTarget(t); R.render(sc, cam); };
  // the mirror: the same scene from under the floor, half size
  const mt = new T.WebGLRenderTarget(4, 4, { type: T.HalfFloatType, samples: 0, colorSpace: T.SRGBColorSpace, generateMipmaps: false }); mt.isXRRenderTarget = true; const blank = new T.DataTexture(new Uint8Array(4), 1, 1); blank.needsUpdate = true; U.mirT.value = blank;
  const vc = new T.PerspectiveCamera(), pl = new T.Plane(), n = new T.Vector3(0, 1, 0), t1 = new T.Vector3(), t2 = new T.Vector3(), q4 = new T.Vector4(), v4 = new T.Vector4(); let mf = 0;
  function reflect(scene, c, y, hide, every) {
    if (mf++ % every && U.mirOn.value) { U.mirT.value = mt.texture; return; } vc.near = c.near; vc.far = c.far; vc.projectionMatrix.copy(c.projectionMatrix); vc.position.set(c.position.x, 2 * y - c.position.y, c.position.z); c.getWorldDirection(t1); t1.y *= -1; t2.copy(vc.position).add(t1); vc.up.set(0, 1, 0).applyQuaternion(c.quaternion); vc.up.y *= -1; vc.up.negate(); vc.lookAt(t2); vc.updateMatrixWorld(); vc.matrixWorldInverse.copy(vc.matrixWorld).invert();
    U.mirM.value.set(.5, 0, 0, .5, 0, .5, 0, .5, 0, 0, .5, .5, 0, 0, 0, 1).multiply(vc.projectionMatrix).multiply(vc.matrixWorldInverse);
    pl.setFromNormalAndCoplanarPoint(n, t2.set(0, y + .03, 0)).applyMatrix4(vc.matrixWorldInverse); q4.set(pl.normal.x, pl.normal.y, pl.normal.z, pl.constant); const P = vc.projectionMatrix, e = P.elements; v4.set((Math.sign(q4.x) + e[8]) / e[0], (Math.sign(q4.y) + e[9]) / e[5], -1, (1 + e[10]) / e[14]); q4.multiplyScalar(2 / q4.dot(v4)); e[2] = q4.x; e[6] = q4.y; e[10] = q4.z + 1; e[14] = q4.w; vc.projectionMatrixInverse.copy(P).invert();
    U.mirT.value = blank; const h = hide.map(o => o.visible); hide.forEach(o => o.visible = false); R.setRenderTarget(mt); R.render(scene, vc); hide.forEach((o, i) => o.visible = h[i]); U.mirT.value = mt.texture; U.mirY.value = y; U.mirOn.value = 1;
  }
  return {
    rt, look: fin.uniforms, lamps(L, c) { const a = L.map(p => [p, (p[0] - c.x) ** 2 + (p[1] - c.y) ** 2 + (p[2] - c.z) ** 2]).sort((x, y) => x[1] - y[1]); for (let i = 0; i < LN; i++) a[i] && a[i][1] < 14400 ? lampP[i].set(...a[i][0], 1) : lampP[i].set(0, 0, 0, 0); },
    render(scene, c, { night, room, lite, mirror, hide, every = 1 }) {
      R.getDrawingBufferSize(s); if (s.x != W || s.y != H) { W = s.x; H = s.y; const z = (t, k) => t.setSize(Math.max(2, W >> k), Math.max(2, H >> k)); rt.setSize(W, H); mt.setSize(Math.max(2, W >> 1), Math.max(2, H >> 1)); z(aoT, 1); fogT.setSize(Math.max(2, Math.round(W / 3)), Math.max(2, Math.round(H / 3))); dn.forEach((t, i) => z(t, i + 1)); up.forEach((t, i) => z(t, i + 1)); }
      if (mirror != null) reflect(scene, c, mirror, hide || [], every); else { U.mirOn.value = 0; U.mirT.value = blank; }
      R.setRenderTarget(rt); R.render(scene, c); nf.value.set(c.near, c.far); inv.value.copy(c.projectionMatrixInverse); cw.value.copy(c.matrixWorld); cp.value.copy(c.position); const sh = R.shadowMap.enabled; R.shadowMap.enabled = false; const f = fin.uniforms; f.aoK.value = room || lite ? 0 : .95; f.room.value = room ? 1 : 0;
      if (f.aoK.value) { px.value.set(1 / W, 1 / H); pass(ao, aoT); } f.apx.value.set(2 / W, 2 / H); f.fpx.value.set(3 / W, 3 / H); if (!room) pass(fog, fogT);
      const Du = down.uniforms, Uu = upM.uniforms; for (let i = 0; i < 6; i++) { Du.S.value = i ? dn[i - 1].texture : rt.texture; Du.th.value = i ? 0 : .90 - .36 * night; px.value.set(1 / (W >> i), 1 / (H >> i)); pass(down, dn[i]); }
      for (let i = 4; i >= 0; i--) { Uu.S.value = i == 4 ? dn[5].texture : up[i + 1].texture; Uu.P.value = dn[i].texture; Uu.k.value = .92; px.value.set(1 / (W >> (i + 1)), 1 / (H >> (i + 1))); pass(upM, up[i]); }
      f.bk.value = (.045 + .20 * night) * (room ? .45 : 1); px.value.set(1 / W, 1 / H); pass(fin, null); R.shadowMap.enabled = sh;
    }
  };
}
