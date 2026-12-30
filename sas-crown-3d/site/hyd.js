// Backdrop: Durgam Cheruvu with its cable-stayed bridge and the Knowledge City offices behind it.
// The real place lies about 6 km north-east of the site; here it is drawn closer. Shapes are our own reading, without signs.
import * as T from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { std, outline, sweep, boxAt } from './core.js';
import { dotM, shadowed } from './world.js';
export const F = [.682, -.731], R = [.731, .682], BX = { n: 0, a: [...Array(32)].map(() => new T.Vector4()), b: [...Array(32)].map(() => new T.Vector2()) };
export const mirror = (u, v, w, d, h, k) => { if (BX.n < 32) { BX.a[BX.n].set(u, v, w / 2, d / 2); BX.b[BX.n++].set(h, k); } };
const RY = -Math.atan2(R[1], R[0]);
export const at = (u, v) => [u * R[0] + v * F[0], u * R[1] + v * F[1]];
const V3 = (u, y, v) => { const [x, z] = at(u, v); return new T.Vector3(x, y, z); };
const HEAD = 'varying vec2 vQ;\n', VS = s => HEAD + s.replace('#include <begin_vertex>', '#include <begin_vertex>\nvQ=uv;');
// every facade is a grid in metres: uv = distance along the wall, height
const facade = (o, code) => { const m = std({ color: 0xffffff, roughness: .5, ...o }, sh => { sh.vertexShader = VS(sh.vertexShader); sh.fragmentShader = HEAD + 'vec3 glow;float gls;float bnd(float x,float a,float w){return smoothstep(a-w,a+w,x);}\n' + sh.fragmentShader.replace('#include <map_fragment>', `vec2 q=vQ,pw=fwidth(vQ)*.7; float flat_=step(.7,abs(inverseTransformDirection(normalize(vNormal),viewMatrix).y)); glow=vec3(0.); gls=0.; ${code}
    if(flat_>.5){diffuseColor.rgb=vec3(.42,.41,.39);glow*=0.;gls=0.;}`).replace('#include <roughnessmap_fragment>', 'float roughnessFactor=mix(roughness,.10,gls);').replace('#include <metalnessmap_fragment>', 'float metalnessFactor=mix(0.,.35,gls);').replace('#include <opaque_fragment>', `if(gls>.02&&flat_<.5){ vec3 wn=inverseTransformDirection(normalize(vNormal),viewMatrix),vd=normalize(vW-cameraPosition); vec2 pn=floor(q/vec2(1.8,4.)); float fa=clamp(1.3-pw.x*.5,0.,1.); wn=normalize(wn+vec3(h21(pn)-.5,(h21(pn+7.)-.5)*.6,h21(pn+13.)-.5)*.035*fa); vec3 rr=reflect(vd,wn); float fk=.22+.78*pow(1.-max(dot(-vd,wn),0.),4.); float sky_=smoothstep(-.03,.05,rr.y+.05*(texture2D(noise,vec2(atan(rr.x,rr.z)*.9,.4)).g-.6)); vec3 rs=mix(vec3(.07,.085,.06)*(amb+sunCol*.4),skyAt(normalize(vec3(rr.x,max(rr.y,.01),rr.z))),sky_)+sunCol*pow(max(dot(rr,sunDir),0.),300.)*2.; outgoingLight=mix(outgoingLight,rs*vec3(.86,.97,1.),clamp(fk*gls,0.,1.)); }
#include <opaque_fragment>`).replace('#include <emissivemap_fragment>', 'totalEmissiveRadiance+=glow*night*night*lampK;'); }); m.customProgramCacheKey = () => code; return m; };
const lit = (cw, ch, p) => `vec2 c=floor(q/vec2(${cw},${ch}));float o=mix(${p}*.5,step(h21(c),${p}*(.35+1.1*h21(floor(c/vec2(9.,1.))+5.)))*(.35+.65*h21(c.yx+3.)),clamp(1.4-max(pw.x/float(${cw}),pw.y/float(${ch}))*2.,0.,1.));`;
const M = {
  glass: facade({}, `float fl=fract(q.y/4.),mu=fract(q.x/1.8);float a=clamp(1.2-pw.x*.7,0.,1.);float ln=max(1.-bnd(fl,.10,pw.y/4.+.01),(1.-bnd(mu,.05,pw.x/1.8+.01))*.8)*a;gls=1.-ln*.8;diffuseColor.rgb=mix(vec3(.055,.125,.165)*(.9+.16*h21(floor(q/vec2(1.8,4.)))*a),vec3(.20,.27,.31),ln);${lit('5.4', '4.', '.42')}glow=vec3(1.,.80,.55)*o*gls*.13;`),
  deep: facade({}, `float fl=fract(q.y/3.9);float ln=1.-bnd(fl,.14,pw.y/3.9+.01);gls=1.-ln*.6;diffuseColor.rgb=mix(vec3(.028,.060,.095),vec3(.14,.20,.27),ln);${lit('4.2', '3.9', '.36')}glow=vec3(.95,.84,.66)*o*gls*.12;`),
  band: facade({}, `float fl=fract(q.y/4.);float w=bnd(fl,.50,pw.y/4.+.02);gls=1.-w;diffuseColor.rgb=mix(vec3(.07,.11,.14),vec3(.86,.86,.84),w);${lit('3.4', '4.', '.5')}glow=vec3(1.,.84,.60)*o*(1.-w)*.3;`),
  book: facade({}, `vec2 g=q/vec2(4.6,4.4),f=fract(g),id=floor(g);vec2 e=pw/vec2(4.6,4.4)+.01;float in_=bnd(f.x,.11,e.x)*(1.-bnd(f.x,.92,e.x))*bnd(f.y,.12,e.y)*(1.-bnd(f.y,.90,e.y));float k=h21(id);vec3 pan=mix(vec3(.10,.10,.12),vec3(.36,.17,.12),step(.55,k)*step(f.x,.5));pan=mix(pan,vec3(.07,.24,.34),step(.90,k));gls=in_*step(f.x,.55)*.8;diffuseColor.rgb=mix(vec3(.66,.55,.46),pan,in_);glow=vec3(1.,.70,.40)*in_*step(k,.5)*.42;`),
  flats: facade({}, `vec2 g=q/vec2(3.4,3.2),f=fract(g);vec2 e=pw/vec2(3.4,3.2)+.01;float w=bnd(f.x,.28,e.x)*(1.-bnd(f.x,.74,e.x))*bnd(f.y,.25,e.y)*(1.-bnd(f.y,.78,e.y));diffuseColor.rgb=mix(vec3(.80,.74,.69),vec3(.16,.15,.16),w);${lit('3.4', '3.2', '.4')}glow=vec3(1.,.76,.48)*o*w*.6;`),
  dome: facade({ side: 2 }, `vec2 g=q*vec2(48.,14.),f=abs(fract(g)-.5);float l=max(bnd(f.x,.46,fwidth(g.x)),bnd(f.y,.45,fwidth(g.y)));gls=1.-l;diffuseColor.rgb=mix(vec3(.05,.27,.26),vec3(.70,.78,.76),l*.7);flat_=0.;glow=mix(vec3(.10,.62,.52),vec3(1.,.78,.45),smoothstep(.35,.0,q.y))*(.35-.2*l);`),
  pale: std({ color: 0xd5d8da, roughness: .55 }), road: std({ color: 0x3b3c40, roughness: .9 }), rail: std({ color: 0xc9c7bd, roughness: .7 }), rock: std({ color: 0x85705a, roughness: 1 }),
};
export function hyderabad() {
  const G = new T.Group(), B = {}; BX.n = 0; const put = (k, g) => { const n = g.index ? g.toNonIndexed() : g; for (const a of Object.keys(n.attributes)) if (!['position', 'normal', 'uv'].includes(a)) n.deleteAttribute(a); (B[k] ||= []).push(n); };
  const place = (g, u, v, a = 0) => { const [x, z] = at(u, v); return g.rotateY(RY + a).translate(x, 0, z); };
  const tower = (k, u, v, w, d, h, a = 0, r = .4, y0 = 0) => { mirror(u, v, w, d, h, { glass: 0, deep: 1, band: 2, flats: 2 }[k]); put(k, place(sweep(outline(w, d, r, r > 1 ? 8 : 2), [[0, y0], [0, h]], 'top'), u, v, a)); put('pale', place(boxAt(w * .5, 4, d * .5, 0, h + 2, 0), u, v, a)); put(k == 'glass' || k == 'deep' ? k : 'pale', place(sweep(outline(w, d, r, 2), [[0, h], [0, h + 1.6]]), u, v, a)); };
  // glass offices
  tower('glass', 322, 655, 66, 40, 99, .1); tower('glass', 398, 678, 62, 38, 88, .1); tower('glass', 366, 690, 40, 30, 80, .1);
  tower('glass', -236, 612, 62, 42, 94, -.15); tower('deep', -308, 650, 50, 36, 72, -.1); tower('glass', -398, 602, 66, 42, 86, -.2); tower('deep', -480, 640, 60, 40, 76); tower('deep', 150, 690, 60, 40, 74); tower('glass', 40, 700, 56, 36, 82, .1); tower('deep', -70, 690, 64, 38, 70, -.1); tower('glass', -160, 700, 46, 36, 88);
  tower('deep', 545, 650, 74, 42, 74, .15); tower('glass', 628, 600, 60, 40, 82, .2); tower('deep', 700, 560, 56, 40, 66, .2);
  // the hotel shaped like an open book: two leaning wings
  for (const s of [-1, 1]) { const g = sweep(outline(46, 18, .3, 2), [[0, 5], [0, 47]], 'top').toNonIndexed(), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i); p.setX(i, x + (s * x > 0 ? s * (y - 5) * .17 : 0)); } g.computeVertexNormals(); g.rotateY(-s * .16).translate(s * 22.5, 0, s > 0 ? 0 : 1); put('book', place(g, 236, 592, .08)); put('pale', place(boxAt(42, 5, 15, s * 21, 2.5, 0), 236, 592, .08)); }
  // stepped white offices with rounded corners, and the low curved one
  tower('band', 292, 520, 50, 30, 24, .5, 9); tower('band', 322, 540, 46, 30, 32, .5, 8); tower('band', 352, 560, 42, 28, 44, .5, 6); tower('band', 486, 470, 56, 34, 22, .35, 10); tower('band', -330, 530, 48, 28, 28, -.3, 9);
  // pale apartments and the faceted tower at the right edge
  for (const o of [-22, 0, 22]) tower('flats', 452 + o, 610, 20, 22, 60 + (o ? 0 : 3), .1); for (const o of [-14, 14]) tower('flats', -120 + o, 600, 24, 20, 56, .1);
  { tower('deep', 556, 548, 34, 30, 58, .5); const g = boxAt(20, 62, 26, -14, 31, 9).toNonIndexed(), p = g.attributes.position; for (let i = 0; i < p.count; i++) p.setX(i, p.getX(i) + (p.getY(i) - 30) * (p.getZ(i) > 9 ? .22 : -.06)); g.computeVertexNormals(); put('band', place(g, 556, 548, .5)); }
  // the glass dome on the shore
  { const g = new T.SphereGeometry(30, 64, 24, 0, 6.2832, 0, 1.45); g.translate(0, -3.6, 0).scale(1, .82, 1); const uv = g.attributes.uv; put('dome', place(g, 222, 476)); put('pale', place(new T.CylinderGeometry(31.5, 32, 1.6, 64).translate(0, .8, 0), 222, 476)); put('pale', place(new T.TorusGeometry(7, .5, 8, 40).rotateX(Math.PI / 2).translate(0, 20.6, 0), 222, 476)); }
  // rocks on the near bank
  for (let i = 0; i < 46; i++) { const u = -560 + i * 25 + 9 * Math.sin(i * 7.1), n = 188 + 10 * Math.sin(i * 3.3) - Math.max(0, u - 60) * .19, s = 2.5 + 3 * Math.abs(Math.sin(i * 5.7)); if (u > 270 && u < 420) continue; put('rock', place(new T.DodecahedronGeometry(s, 1).scale(1.5, .7, 1), u, n, i)); }
  mirror(236, 592, 100, 18, 47, 4); mirror(222, 476, 52, 52, 19, 0); mirror(0, 470, 1300, 30, 13, 3); for (const [x, z, w, h] of [[-59.2, -18.4, 28, 248], [-29.7, -4.8, 28, 228], [11.8, -20.1, 28, 248], [24.8, 19.7, 25, 248], [52.5, 23.7, 25, 224]]) mirror(x * R[0] + z * R[1], x * F[0] + z * F[1], w, w, h, 1);
  // ---- the bridge
  const path = new T.CatmullRomCurve3([[455, -20, 5], [402, 62, 11], [305, 205, 17], [235, 302, 18.5], [165, 400, 17], [92, 500, 12], [20, 548, 8], [-90, 566, 5]].map(([u, v, y]) => V3(u, y, v))), N = 120, P = path.getSpacedPoints(N), side = P.map((p, i) => { const a = P[Math.max(0, i - 1)], b = P[Math.min(N, i + 1)]; return new T.Vector3(-(b.z - a.z), 0, b.x - a.x).normalize(); });
  const strip = (o0, o1, y0, y1) => { const V = [], I = [], U = []; const c = [[o0, y0], [o0, y1], [o1, y1], [o1, y0]]; for (let j = 0; j < 4; j++) { const [a, b] = [c[j], c[(j + 1) % 4]], s = V.length / 3; for (let i = 0; i <= N; i++) for (const q of [a, b]) { V.push(P[i].x + side[i].x * q[0], P[i].y + q[1], P[i].z + side[i].z * q[0]); U.push(i, q[0]); } for (let i = 0; i < N; i++) { const k = s + i * 2; I.push(k, k + 1, k + 2, k + 2, k + 1, k + 3); } } const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(V, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(U, 2)); g.setIndex(I); g.computeVertexNormals(); return g; };
  M.road.side = M.rail.side = M.pale.side = 2; put('road', strip(-13, 13, -.4, 0)); put('pale', strip(-12.6, 12.6, -2.2, -.45)); for (const e of [-13, 12.6]) put('rail', strip(e, e + .4, -.4, 1.1)); put('rail', strip(-1.3, 1.3, 0, .5)); for (const e of [-7, 6.8]) put('rail', strip(e, e + .18, 0, .03));
  const dots = [], stays = [], led = []; for (let i = 2; i < N; i += 3) for (const e of [-12, 12]) dots.push(P[i].x + side[i].x * e, P[i].y + 7, P[i].z + side[i].z * e);
  const near = p => { let b = 0, d = 1e9; P.forEach((q, i) => { const s = Math.hypot(q.x - p.x, q.z - p.z); if (s < d) { d = s; b = i; } }); return b; }, seg = N / path.getLength();
  for (const [u, v] of [[305, 205], [165, 400]]) { const c = V3(u, 0, v), i0 = near(c), ang = Math.atan2(side[i0].x, side[i0].z) + Math.PI / 2;
    const s = new T.Shape([[-2.6, 0], [-2.6, 30], [-5.2, 44], [-3.4, 60], [-1.6, 66], [1.6, 66], [3.4, 60], [5.2, 44], [2.6, 30], [2.6, 0]].map(q => new T.Vector2(...q))); const g = new T.ExtrudeGeometry(s, { depth: 3.4, bevelSize: .8, bevelThickness: .8, bevelSegments: 2, steps: 1 }).translate(0, 0, -1.7); put('pale', g.rotateY(ang).translate(c.x, 0, c.z)); put('pale', new T.CylinderGeometry(4.5, 5, 15, 24).translate(c.x, 7.5, c.z));
    for (const e of [-1, 1]) for (let k = 1; k <= 14; k++) { const i = Math.round(i0 + e * (10 + k * 7.4) * seg); if (i < 1 || i >= N) continue; const a = P[i].clone(), b = new T.Vector3(c.x, 34 + k * 2, c.z), d = b.clone().sub(a), l = d.length(), g2 = new T.CylinderGeometry(.2, .2, l, 5).applyQuaternion(new T.Quaternion().setFromUnitVectors(new T.Vector3(0, 1, 0), d.clone().normalize())).translate((a.x + b.x) / 2, (a.y + b.y) / 2, (a.z + b.z) / 2); (stays).push(g2.toNonIndexed()); }
    led.push(c.x, 68, c.z); }
  for (const i of [6, 14, 96, 104, 112]) put('pale', new T.CylinderGeometry(1.6, 1.6, P[i].y, 16).translate(P[i].x, P[i].y / 2 - 1.5, P[i].z));
  for (const k in B) G.add(new T.Mesh(mergeGeometries(B[k]), M[k]));
  // the real bridge is known for its coloured night lighting
  G.add(new T.Mesh(mergeGeometries(stays), std({ color: 0xf2f4f6, roughness: .4 }, sh => { sh.fragmentShader = sh.fragmentShader.replace('#include <emissivemap_fragment>', 'totalEmissiveRadiance+=mix(vec3(.25,.45,1.),vec3(.95,.25,.75),.5+.5*sin(vW.x*.03+time*.25))*night*night*1.5;'); })));
  const pg = new T.BufferGeometry(); pg.setAttribute('position', new T.Float32BufferAttribute(dots, 3)); G.add(new T.Points(pg, dotM(.8)));
  const pathV = P.map(p => [p.x, p.z, p.y]); return { group: G, path: pathV };
}
