// Rain: streaks that wrap around the camera, and splashes on the ground below it.
import * as T from 'three';
import { raw, END, U } from './core.js';
export function rainfall(small) {
  const G = new T.Group(), rnd = (s => () => (s = Math.imul(s ^ s >>> 15, 2246822519) + 0x9e3779b9 | 0, ((s ^ s >>> 13) >>> 0) / 4294967296))(9);
  const quads = (n, w) => { const g = new T.InstancedBufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute([-1, 0, 0, 1, 0, 0, 1, 1, 0, -1, 1, 0], 3)); g.setIndex([0, 1, 2, 0, 2, 3]); const s = new Float32Array(n * 4); for (let i = 0; i < s.length; i++) s[i] = rnd(); g.setAttribute('s', new T.InstancedBufferAttribute(s, 4)); g.instanceCount = n; return g; };
  const base = { transparent: true, depthWrite: false, side: 2 };
  const drops = new T.Mesh(quads(small ? 2600 : 7000), raw({ ...base, vertexShader: `attribute vec4 s;uniform float time,rain;varying float a;varying vec2 q;varying vec3 vW;
    void main(){ vec3 B=vec3(46.,30.,46.); vec3 v=vec3(1.4+.8*s.w,-(15.+5.*s.w),.7); vec3 p=s.xyz*B+v*time; p=mod(p-cameraPosition,B)-B*.5; float d=length(p); vec3 w=p+cameraPosition; vec3 dir=normalize(v),sd=normalize(cross(dir,normalize(p)));
      float wd=max(.0035+.0025*s.w,d*.00042); w+=sd*position.x*wd-dir*position.y*(.42+.30*s.w); a=smoothstep(.8,3.,d)*smoothstep(23.,12.,d)*step(s.w*.98,rain); q=position.xy; vW=w; gl_Position=projectionMatrix*viewMatrix*vec4(w,1.); }`,
    fragmentShader: `varying float a;varying vec2 q;varying vec3 vW;void main(){float e=(1.-q.x*q.x)*smoothstep(0.,.25,q.y)*smoothstep(1.,.5,q.y);vec3 c=skyT*.62+amb*.45+vec3(1.,.78,.5)*lampK*night*.16;gl_FragColor=vec4(c,a*e*.30);${END}}` }));
  const hits = new T.Mesh(quads(small ? 500 : 1500), raw({ ...base, uniforms: { gy: { value: 0 } }, vertexShader: `attribute vec4 s;uniform float time,rain,gy;varying float a,k;varying vec2 q;
    void main(){ float t=time*(2.2+s.w)+s.z*9.; k=fract(t); float c=floor(t); vec2 r=fract(sin(vec2(dot(s.xy+c*.37,vec2(127.1,311.7)),dot(s.yx+c*.71,vec2(269.5,183.3))))*43758.5453); vec2 B=vec2(44.); vec2 p=mod(r*B-cameraPosition.xz,B)-B*.5; vec3 w=vec3(p.x+cameraPosition.x,gy+.02,p.y+cameraPosition.z); vec3 rt=vec3(viewMatrix[0][0],viewMatrix[1][0],viewMatrix[2][0]); float d=distance(w,cameraPosition); w+=rt*position.x*(.018+.028*k)+vec3(0.,1.,0.)*position.y*.055*sin(k*3.14); a=step(s.w*.98,rain)*(1.-k)*smoothstep(24.,10.,d); q=position.xy; gl_Position=projectionMatrix*viewMatrix*vec4(w,1.); }`,
    fragmentShader: `varying float a,k;varying vec2 q;void main(){float r=abs(abs(q.x)-q.y*.8);float e=smoothstep(.35,.0,r)*(1.-q.y*.6);vec3 c=skyT*.7+amb*.5+vec3(1.,.78,.5)*lampK*night*.2;gl_FragColor=vec4(c,a*e*.42);${END}}` }));
  drops.frustumCulled = hits.frustumCulled = false; drops.renderOrder = 6; hits.renderOrder = 5; G.add(drops, hits); G.visible = false;
  return { group: G, update(y, near) { G.visible = U.rain.value > .02; hits.visible = near; hits.material.uniforms.gy.value = y; } };
}
