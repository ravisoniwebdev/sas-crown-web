// Shared light, haze and tone. Every material reads the same clock through U.
import * as T from 'three';
export const U = {
  time: { value: 0 }, skyA: { value: null }, skyB: { value: null }, skyM: { value: 0 },
  sunDir: { value: new T.Vector3(0, 1, 0) }, sunCol: { value: new T.Color() }, amb: { value: new T.Color() }, gnd: { value: new T.Color() },
  lampK: { value: 1 }, skyT: { value: new T.Color() }, sunT: { value: new T.Color() }, night: { value: 1 }, noise: { value: null },
  wet: { value: 0 }, rain: { value: 0 }, ov: { value: 0 }, fogK: { value: .3 }, mirT: { value: null }, mirM: { value: new T.Matrix4() }, mirOn: { value: 0 }, mirY: { value: 0 },
};
T.ShaderChunk.tonemapping_pars_fragment = T.ShaderChunk.tonemapping_pars_fragment.replace('vec3 CustomToneMapping( vec3 color ) { return color; }', `
float toneF(float x){return (x*(2.51*x+.03))/(x*(2.43*x+.59)+.14);}
vec3 CustomToneMapping( vec3 color ) { color*=toneMappingExposure; vec3 a=vec3(toneF(color.r),toneF(color.g),toneF(color.b)); float l=dot(color,vec3(.2126,.7152,.0722)); vec3 b=color/max(l,1e-4)*toneF(l); return clamp(mix(a,min(b,vec3(1.)),.3),0.,1.); }`);
export const SKY = `
uniform sampler2D skyA,skyB; uniform float skyM,time,night,lampK; uniform vec3 sunDir,sunCol,amb,gnd,skyT,sunT; uniform sampler2D noise; uniform float ov;
vec3 skyAt(vec3 d){float v=sqrt(clamp(asin(clamp(d.y,0.,1.))/1.5708,0.,1.))*.9987+.0006;vec2 uv=vec2(atan(d.x,-d.z)/6.283185+.5,v);vec3 c=mix(texture2D(skyA,uv).rgb,texture2D(skyB,uv).rgb,skyM); if(ov>.01){ vec2 q=d.xz/(max(d.y,0.)+.16); float n=texture2D(noise,q*.035+time*.0011).g*.65+texture2D(noise,q*.11-time*.0017).b*.35; n=mix(.47,n,smoothstep(.03,.26,d.y)); vec3 g=dot(c,vec3(.3,.5,.2))*vec3(.90,.98,1.06)*mix(.80,.60,smoothstep(.0,.6,d.y))*(.55+.95*n)*mix(1.,.8,night); c=mix(c,g,ov); } return c;}
vec3 enc(vec3 c){return pow(max(c,0.),vec3(1./2.2));}
vec3 hazeTo(vec3 c,vec3 w){vec3 d=w-cameraPosition;float l=length(d);float f=1.-exp(-pow(l/mix(2700.,1700.,ov),1.25));f*=mix(1.,.6,night);f=max(f,smoothstep(2300.,4400.,l));vec3 h=skyAt(normalize(vec3(d.x,l*.018,d.z)));return mix(c,enc(h),f);}
// long shadows of the towers, traced against five boxes, for everything the shadow map does not reach
float towerSh(vec3 w){ if(sunDir.y<.03||night>.75)return 1.; float s=1.; vec2 d=normalize(sunDir.xz); float tn=sunDir.y/length(sunDir.xz); for(int i=0;i<5;i++){ vec4 b=i==0?vec4(-59.2,-18.4,13.7,248.):i==1?vec4(-29.7,-4.8,13.7,228.):i==2?vec4(11.8,-20.1,13.7,248.):i==3?vec4(24.8,19.7,12.,248.):vec4(52.5,23.7,12.,224.);
  vec2 o=b.xy-w.xz; vec2 iv=1./(d+vec2(1e-4)); vec2 e=vec2(b.z,b.z+1.); vec2 t0=(o-e)*iv,t1=(o+e)*iv; vec2 lo=min(t0,t1),hi=max(t0,t1); float n=max(lo.x,lo.y),f=min(hi.x,hi.y); float pn=n*.012+.3; s*=1.-smoothstep(-pn,pn,f-n)*step(0.,n)*smoothstep(-6.,6.,b.w-(w.y+n*tn)); } return s; }
float h11(float n){return fract(sin(n*127.1)*43758.5453);}
float h21(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
`;
export const MIR = `
uniform sampler2D mirT; uniform mat4 mirM; uniform float mirOn,mirY,wet,rain;
// planar mirror: the scene drawn from below the floor, already in display colours
vec4 mirror(vec3 w,vec2 off){ if(mirOn<.5||abs(w.y-mirY)>.75)return vec4(0.); vec4 q=mirM*vec4(w,1.); vec2 u=q.xy/q.w+off; if(u.x<0.||u.x>1.||u.y<0.||u.y>1.)return vec4(0.); vec3 c=texture2D(mirT,u).rgb; return vec4(c,1.); }
// rings of rain on standing water
vec2 rings(vec2 p){ vec2 o=vec2(0.); for(int k=0;k<2;k++){ vec2 q=p*(k==0?1.6:2.7)+float(k)*7.3,c=floor(q),f=fract(q)-.5; float h=h21(c+float(k)*3.),t=fract(time*(1.1+h*.8)+h*9.); vec2 d=f-(vec2(h21(c+5.),h21(c+9.))-.5)*.5; float l=length(d); o+=d/max(l,.02)*sin((l-t*.5)*52.)*smoothstep(.09,.0,abs(l-t*.5))*(1.-t); } return o*rain; }
`;
export function bind(sh, extra) { for (const k in U) sh.uniforms[k] = U[k]; for (const k in extra || {}) sh.uniforms[k] = extra[k]; }
// a standard material that ends in our haze. patch(shader) may change it further
export function std(p, patch, extra) {
  const m = new T.MeshStandardMaterial(p);
  m.onBeforeCompile = sh => {
    bind(sh, extra);
    sh.vertexShader = 'varying vec3 vW;\n' + sh.vertexShader.replace('#include <project_vertex>', `#include <project_vertex>
    vec4 wP=vec4(transformed,1.);
    #ifdef USE_INSTANCING
    wP=instanceMatrix*wP;
    #endif
    vW=(modelMatrix*wP).xyz;`);
    sh.fragmentShader = 'varying vec3 vW;\n' + SKY + sh.fragmentShader.replace('#include <fog_fragment>', 'gl_FragColor.rgb=hazeTo(gl_FragColor.rgb,vW);');
    if (patch) patch(sh);
  };
  m.customProgramCacheKey = () => (patch ? patch.toString() : '') + JSON.stringify(Object.keys(extra || {}));
  return m;
}
export function raw(o) { const m = new T.ShaderMaterial({ ...o, uniforms: { ...(o.uniforms || {}) } }); Object.assign(m.uniforms, U); m.fragmentShader = SKY + m.fragmentShader; return m; }
export const END = '\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n';
// geometry helpers
export function outline(w, d, r, seg = 12) {
  const p = [];
  for (const [cx, cz, a0] of [[w / 2 - r, d / 2 - r, 0], [-w / 2 + r, d / 2 - r, 90], [-w / 2 + r, -d / 2 + r, 180], [w / 2 - r, -d / 2 + r, 270]])
    for (let i = 0; i <= seg; i++) { const a = (a0 + 90 * i / seg) * Math.PI / 180; p.push([cx + r * Math.cos(a), cz + r * Math.sin(a), Math.cos(a), Math.sin(a)]); }
  return p;
}
// profile: [offset outwards, height]. sweeps it round the outline; cap: 'top' | 'bottom' | 'both'
export function sweep(o, prof, cap) {
  const P = [], N = [], I = [], S = [], n = o.length, k = prof.length; let s = 0;
  for (let i = 0; i <= n; i++) {
    const a = o[i % n]; if (i) { const b = o[i - 1]; s += Math.hypot(a[0] - b[0], a[1] - b[1]); }
    for (let j = 0; j < k - 1; j++) {
      const [f, y] = prof[j], [g, z] = prof[j + 1]; const l = Math.hypot(g - f, z - y) || 1, nx = (z - y) / l, ny = -(g - f) / l;
      P.push(a[0] + a[2] * f, y, a[1] + a[3] * f, a[0] + a[2] * g, z, a[1] + a[3] * g); N.push(a[2] * nx, ny, a[3] * nx, a[2] * nx, ny, a[3] * nx); S.push(s, y, s, z);
    }
  }
  const w = (k - 1) * 2;
  for (let i = 0; i < n; i++) for (let j = 0; j < k - 1; j++) { const a = i * w + j * 2, b = a + w; I.push(a, a + 1, b, b, a + 1, b + 1); }
  const fan = (off, y, up) => { const c = P.length / 3; P.push(0, y, 0); N.push(0, up, 0); S.push(0, 0); for (const a of o) { P.push(a[0] + a[2] * off, y, a[1] + a[3] * off); N.push(0, up, 0); S.push(a[0] * .4, a[1] * .4); } for (let i = 0; i < n; i++) up > 0 ? I.push(c, c + 1 + (i + 1) % n, c + 1 + i) : I.push(c, c + 1 + i, c + 1 + (i + 1) % n); };
  if (cap == 'top' || cap == 'both') fan(...prof[k - 1], 1);
  if (cap == 'bottom' || cap == 'both') fan(...prof[0], -1);
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(N, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(S, 2)); g.setIndex(I); return g;
}
export function along(o, n) { // n evenly spaced points on the outline with tangent angle and arc length
  const q = [...o, o[0]], L = [0]; for (let i = 1; i < q.length; i++) L.push(L[i - 1] + Math.hypot(q[i][0] - q[i - 1][0], q[i][1] - q[i - 1][1]));
  const tot = L[L.length - 1], r = [];
  for (let k = 0; k < n; k++) { const s = tot * k / n; let i = 0; while (L[i + 1] < s) i++; const t = (s - L[i]) / Math.max(1e-6, L[i + 1] - L[i]); const f = j => q[i][j] + t * (q[i + 1][j] - q[i][j]); r.push({ x: f(0), z: f(1), nx: f(2), nz: f(3), a: Math.atan2(q[i + 1][1] - q[i][1], q[i + 1][0] - q[i][0]), s }); }
  r.length_ = tot; return r;
}
export const boxAt = (w, h, d, x, y, z, ry = 0) => { const g = new T.BoxGeometry(w, h, d); if (ry) g.rotateY(ry); g.translate(x, y, z); return g; };
export const lathe = (p, x, y, z, seg = 48) => new T.LatheGeometry(p.map(a => new T.Vector2(a[0], a[1])), seg).translate(x, y, z);

// a surface with depth: normal, colour variation and roughness from one tiling picture, laid on from the side the wall faces
export function pbr(p, t, S, k = 1, o = {}) {
  const m = std(p, sh => {
    sh.fragmentShader = sh.fragmentShader.replace('void main() {', `uniform sampler2D pT;${o.mir ? MIR : 'uniform float wet;'}vec3 pbN;vec4 pb;float pU;
void main() {`).replace('#include <map_fragment>', `#include <map_fragment>
    { vec3 gn=inverseTransformDirection(normalize(vNormal),viewMatrix),an=abs(gn); int ax=an.y>.6?1:an.x>an.z?0:2; vec2 q=ax==1?vW.xz:ax==0?vec2(vW.z,vW.y):vec2(vW.x,vW.y); q/=${S.toFixed(3)}; vec2 dx=dFdx(q),dy=dFdy(q); float fd=exp(-max(length(dx),length(dy))*14.); pb=textureGrad(pT,q,dx,dy); vec2 nn=(pb.rg*2.-1.)*${k.toFixed(2)}*fd; vec3 tU=ax==0?vec3(0.,0.,1.):vec3(1.,0.,0.),tV=ax==1?vec3(0.,0.,-1.):vec3(0.,1.,0.); pbN=normalize(gn+tU*nn.x+tV*nn.y); pU=smoothstep(.5,.9,gn.y);
      diffuseColor.rgb*=mix(1.,pb.b/${(o.avg || .76).toFixed(2)},mix(.6,1.,fd)); float st=texture2D(noise,vec2(q.x*.22,q.y*.035)).g; diffuseColor.rgb*=1.-wet*(pU*.42+(1.-pU)*(.10+.16*smoothstep(.35,.7,st))); }`)
      .replace('#include <roughnessmap_fragment>', `float roughnessFactor=clamp(roughness+(${(o.avg || .76).toFixed(2)}-pb.b)*.9,.06,1.); roughnessFactor=mix(roughnessFactor,.16,wet*(.45+.5*pU));`)
      .replace('#include <normal_fragment_maps>', '{ vec3 wn=mix(pbN,vec3(0.,1.,0.),pU*wet*.6); normal=normalize((viewMatrix*vec4(wn,0.)).xyz)*(dot(normal,(viewMatrix*vec4(wn,0.)).xyz)<0.?-1.:1.); }');
    if (o.mir) sh.fragmentShader = sh.fragmentShader.replace('gl_FragColor.rgb=hazeTo(', `if(pU>.5){ vec3 vd=normalize(vW-cameraPosition); float fr=.04+.96*pow(1.-max(-vd.y,0.),5.); vec4 mc=mirror(vW,pbN.xz*.05*(1.-.6*wet)+rings(vW.xz)*.02); gl_FragColor.rgb=mix(gl_FragColor.rgb,mc.rgb,mc.a*clamp(fr*mix(${(o.dry ?? .35).toFixed(2)},1.,wet)+wet*.10,0.,.9)*smoothstep(.95,.55,pb.b/${(o.avg || .76).toFixed(2)}*.7)); }gl_FragColor.rgb=hazeTo(`);
    if (o.patch) o.patch(sh);
  }, { pT: { value: t } }); m.customProgramCacheKey = () => 'pbr' + S + '/' + k + JSON.stringify([o.mir, o.dry, o.avg]) + (o.patch || ''); return m;
}
