// The furnished floor (exported from Blender with baked light) and the 360 degree room pictures
import * as T from 'three';
import { U, END, std, raw } from './core.js';
const lin = (c => c);
export function furnish(gltf, lm, table, tx, r) { // r: {value 0..1} drives the wave
  const G = gltf.scene, cache = {}; G.updateMatrixWorld(true);
  G.traverse(o => { if (!o.isMesh) return; const p = o.geometry.attributes.position, f = new Float32Array(p.count * 3), v = new T.Vector3(); for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i).applyMatrix4(o.matrixWorld); f.set([v.x, v.y, v.z], i * 3); } o.geometry.setAttribute('position', new T.BufferAttribute(f, 3)); for (const k of ['uv', 'uv1']) { const a = o.geometry.attributes[k]; if (!a) continue; const q = new Float32Array(a.count * 2); for (let i = 0; i < a.count; i++) { q[i * 2] = a.getX(i); q[i * 2 + 1] = 1 - a.getY(i); } o.geometry.setAttribute(k, new T.BufferAttribute(q, 2)); } });
  G.traverse(o => { o.position.set(0, 0, 0); o.quaternion.identity(); o.scale.set(1, 1, 1); });
  G.traverse(o => {
    if (!o.isMesh) return; const n = (o.material.name || '').replace(/\.\d+$/, ''), t = table[n] || { c: [.6, .55, .5], r: .6, m: 0, e: 0 }, plant = !o.geometry.attributes.uv1;
    o.frustumCulled = false; o.castShadow = o.receiveShadow = false;
    if (cache[n + plant]) { o.material = cache[n + plant]; return; }
    const m = std({ color: new T.Color(...(t.t ? [1, 1, 1] : t.c)), roughness: Math.max(.12, t.r), metalness: t.m, map: t.t ? tx[t.t] : null, side: 2, transparent: !!t.g, opacity: t.g ? .3 : 1 }, sh => {
      sh.vertexShader = 'attribute vec2 uv1;attribute vec4 color;uniform float wv;varying vec2 vL;varying float vD;\n' + sh.vertexShader.replace('#include <begin_vertex>', `#include <begin_vertex>
      vL=uv1; float d=pow(color.r,.4545),k=${n == 'frame' ? '.5' : 'pow(color.g,.4545)'}; float a=clamp((wv*1.75-d)*1.35,0.,1.); a=1.-pow(1.-a,3.); vD=k<.25?(wv*2.2-d*1.02):1.;
      if(k>.25&&k<.75)transformed.y*=max(a,.0001); else if(k>=.75){float q=clamp((wv*1.75-d-.16)*1.5,0.,1.);q=1.-pow(1.-q,3.);transformed.y+=(1.-q)*2.4;if(q<=0.)transformed*=0.;}`);
      sh.fragmentShader = 'uniform sampler2D lm;varying vec2 vL;varying float vD;\n' + sh.fragmentShader.replace('void main() {', 'void main() { if(vD<.0)discard;')
        .replace('#include <opaque_fragment>', `vec3 L=texture2D(lm,vL).rgb; L*=L; ${plant ? 'L=vec3(.20,.16,.14)*(.55+.45*normal.y);' : n == 'curtain' ? 'L=vec3(.155,.13,.09)*(.62+.38*abs(dot(normal,normalize(vViewPosition))));' : ''}
        vec3 lamp=vec3(L.r*1.05,mix(L.b,L.r,.6),L.b*1.12)*3.6*lampK+vec3(.050,.036,.024)*lampK, skyL=skyT*L.g*2.2+amb*.30*min(1.,L.g*3.+.55)+sunCol*.05;
        outgoingLight=diffuseColor.rgb*(1.-metalness*.6)*(lamp+skyL)+reflectedLight.indirectSpecular*${t.m > .5 ? '1.' : '.55'}*clamp(L.g*3.+L.r*2.+.12,0.,1.)${t.e ? `+vec3(${t.ec.join(',')})*${t.t ? 'diffuseColor.rgb*' : ''}${Math.min(t.e, 5).toFixed(2)}*max(lampK,.3)*${t.t ? '.9' : '.55'}` : ''};
        #include <opaque_fragment>`);
    }, { lm: { value: lm }, wv: r });
    m.customProgramCacheKey = () => 'flat' + (n == 'frame') + (n == 'curtain') + plant + (t.m > .5) + t.e + !!t.t + (t.e ? t.ec : '');
    if (plant) m.color.multiplyScalar(1.5); cache[n + plant] = o.material = m;
  });
  return G;
}
export function panorama() {
  const u = { a: { value: null }, b: { value: null }, c: { value: null }, a2: { value: null }, b2: { value: null }, c2: { value: null }, w: { value: 0 }, o: { value: 0 }, s1: { value: new T.Vector3() }, s2: { value: new T.Vector3() }, mir: { value: 1 }, R1: { value: 5 } };
  const m = raw({
    uniforms: u, side: T.BackSide, transparent: true, depthTest: false, depthWrite: false, vertexShader: 'varying vec3 d;void main(){d=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader: `uniform sampler2D a,b,c,a2,b2,c2;uniform float w,o,mir,R1;uniform vec3 s1,s2;varying vec3 d;
    vec4 pic(sampler2D A,sampler2D B,sampler2D C,vec3 n){ vec2 uv=vec2(atan(n.x,-n.z)/6.283185+.5,(asin(clamp(n.y,-1.,1.))*57.29578+64.)/120.); vec2 dx=dFdx(uv),dy=dFdy(uv); dx.x-=floor(dx.x+.5); dy.x-=floor(dy.x+.5);
      vec4 l=textureGrad(A,uv,dx,dy); vec3 s=textureGrad(B,uv,dx,dy).rgb,q=textureGrad(C,uv,dx,dy).rgb; return vec4((l.rgb*1.5*lampK*1.45+s*1.2*skyT*1.15)*vec3(.9,1.,1.19)+q*2.5*sunT*vec3(1.,1.,1.1),l.a); }
    vec3 shell(vec3 n,vec3 s){ float B=dot(n,s),C=dot(s,s)-R1*R1; float t=-B+sqrt(max(B*B-C,0.)); return normalize(s+n*t); }
    void main(){ vec3 n=normalize(d); n.x*=mir; vec4 p=vec4(0.); if(w<1.)p=pic(a,b,c,shell(n,s1)); if(w>0.){ vec4 q=pic(a2,b2,c2,shell(n,s2)); p=mix(p,q,w); }
      vec3 gl=vec3(1.,.8,.6)*lampK*night*.014; float al=p.a; vec3 col=p.rgb/max(al,.03); col=mix(gl,col,smoothstep(0.,.35,al)); gl_FragColor=vec4(col,mix(.06,1.,al)*o); ${END} }`
  });
  const s = new T.Mesh(new T.SphereGeometry(3, 64, 40), m); s.renderOrder = 90; s.frustumCulled = false; s.visible = false; s.userData = u; return s;
}
