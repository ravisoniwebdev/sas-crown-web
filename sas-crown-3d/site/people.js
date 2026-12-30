// People. Models and motion capture: Microsoft Rocketbox (MIT). Loaded after the page has opened, animated only where you look.
import * as T from 'three';
import { std, SKY, U } from './core.js';
import { levelY } from './data.js';
const A = 'a/p/', bytes = s => Uint8Array.from(atob(s), c => c.charCodeAt(0)), i16 = s => new Int16Array(bytes(s).buffer), H = Math.PI / 2;
// who, where (x, z, heading: 0 looks south), what. In a walk, the list holds the way points.
const roof = levelY(56) + .15, sky = (x, z) => [x - 29.7, z - 4.8];
const PLACES = {
  gate: { c: [4, 3, 6], r: 95, y: .06, p: [['m7', [10.6, 4.6, .3], 'stand'], ['m5', [1.4, 9.7, 1.6], 'talk'], ['f4', [2.55, 9.55, -1.5], 'listen'], ['m3', [[-6, 14.5], [15, 11.5]], 'walk'], ['f2', [[13.5, -1.5], [1.5, 2.2]], 'walk'], ['m6', [12.6, 7.6, -2.3], 'phone']] },
  pool: { c: [-20, 3, -42], r: 95, y: .06, p: [['f1', [-14.2, -33.3, 1.7], 'talk'], ['m4', [-13.0, -33.6, -1.4], 'listen'], ['m1', [[-4, -31], [-36, -30.6]], 'walk'], ['f3', [[-37, -34.5], [-36.7, -56]], 'walk'], ['f2', [-19, -51.1, 0], 'sit'], ['m2', [-16, -51.1, 0], 'sit'], ['m7', [-9, -53.6, -.8], 'stand']] },
  club: { c: [46, 4, -44], r: 95, y: .06, p: [['f4', [41.2, -45.2, 1.3], 'talk'], ['m2', [42.4, -44.9, -1.7], 'listen'], ['m3', [[37, -49], [60, -45.5]], 'walk'], ['f1', [[52, -43], [36, -38]], 'walk'], ['m5', [47.4, -42.6, -2.6], 'phone']] },
  sky: { c: [-33, roof, -8], r: 75, y: roof, p: [['f1', [...sky(-4.6, -1.2), 1.4], 'talk'], ['m6', [...sky(-3.5, -1.1), -1.6], 'listen'], ['f3', [...sky(-10.9, -11.7), .2], 'sit'], ['m4', [...sky(-9.9, -11.7), -.2], 'sit'], ['m1', [sky(-2.4, 7), sky(-2.4, -12)], 'walk'], ['f2', [...sky(-12.2, 5.4), -H], 'phone']] },
  home: { y: 0, p: [['f1', [-7.1, -6.95, .15], 'sit'], ['m4', [-9.75, -5.75, H], 'sit'], ['m6', [-2.5, -6.9, 1.9], 'talk'], ['f4', [-1.5, -7.25, -1.2], 'listen'], ['f2', [-3.45, .5, H], 'sit'], ['m3', [[.95, 4.9], [.95, -.4]], 'walk'], ['m1', [-1.2, -13, .95], 'sit'], ['f3', [-2.35, -13.75, Math.PI], 'phone'], ['f1', [-8.9, 10.35, -H], 'phone'], ['f3', [2.35, 9.3, H], 'stand'], ['m2', [3.5, 10.95, Math.PI], 'talk'], ['m5', [11.65, -13.0, 0], 'sit']] },
};
const SETS = { talk: ['talk_02', 'talk_relaxed_01', 'listen_01'], listen: ['listen_01', 'listen_accept_01', 'listen_01', 'talk_02'], stand: ['idle_01', 'idle_look_around_01'], phone: ['phone'], sit: ['sit_01', 'sit_look_around'] };
export function people(R, scene, cam, post, small) {
  const G = new T.Group(); scene.add(G); const looks = {}, sets = {}, S = { on: false, home: null }, ind = { value: 0 }, homeMats = [], all = []; let C = null, tex = new T.TextureLoader();
  const q0 = new T.Quaternion(), q1 = new T.Quaternion(), v0 = new T.Vector3(), v1 = new T.Vector3();
  const map = (n, srgb) => new Promise(ok => tex.load(A + n + '.webp', t => { if (srgb) t.colorSpace = T.SRGBColorSpace; t.anisotropy = 4; ok(t); }, undefined, () => ok(null)));
  // ---- look: geometry, skin, hair and cloth of one person
  async function look(n) {
    const d = await (await fetch(A + n + '.json')).json(), g = new T.BufferGeometry(), p = i16(d.p), f = new Float32Array(p.length); for (let i = 0; i < p.length; i++) f[i] = p[i] / 32767 * 2.2; g.setAttribute('position', new T.BufferAttribute(f, 3));
    g.setAttribute('normal', new T.BufferAttribute(new Int8Array(bytes(d.nm).buffer), 3, true)); const u = i16(d.uv), uf = new Float32Array(u.length); for (let i = 0; i < u.length; i++) uf[i] = u[i] / 8192; g.setAttribute('uv', new T.BufferAttribute(uf, 2)); g.setAttribute('skinIndex', new T.BufferAttribute(bytes(d.j), 4)); g.setAttribute('skinWeight', new T.BufferAttribute(bytes(d.w), 4, true)); g.setIndex(new T.BufferAttribute(new Uint16Array(bytes(d.i).buffer), 1));
    const mats = { out: [], home: [] }; for (const [i, [k, s, c]] of d.groups.entries()) { g.addGroup(s, c, i); const [m, nm] = await Promise.all([map(n + '_' + k, 1), k == 'opacity' && n != 'm7' ? null : map(n + '_' + k + '_n')]); if (nm) nm.colorSpace = T.NoColorSpace;
      for (const w of ['out', 'home']) { const hair = k == 'opacity' && n != 'm7'; const mt = std({ map: m, normalMap: nm, roughness: k == 'head' ? .58 : .82, side: hair ? 2 : 0, alphaTest: hair ? .42 : 0, color: 0xffffff }, sh => { sh.fragmentShader = 'uniform float ind;\n' + sh.fragmentShader.replace('#include <opaque_fragment>', `{ vec3 wn=inverseTransformDirection(normalize(vNormal),viewMatrix),vd=normalize(cameraPosition-vW); float rim=pow(1.-max(dot(wn,vd),0.),3.);
          ${k == 'head' ? 'outgoingLight+=diffuseColor.rgb*vec3(.9,.35,.22)*sunCol*pow(clamp(dot(wn,sunDir)+.35,0.,1.),2.)*.05;' : ''} outgoingLight+=diffuseColor.rgb*skyT*rim*.25; outgoingLight+=diffuseColor.rgb*vec3(1.,.74,.48)*lampK*night*(.30+.25*wn.y+.2*max(dot(wn,vd),0.));
          ${w == 'home' ? `vec3 key=normalize(vd+vec3(.2,.9,.1)); vec3 L=vec3(1.,.87,.70)*lampK*(.20+.62*max(dot(wn,key),0.)+.18*wn.y)+skyT*(.26+.44*max(dot(wn,normalize(vec3(-.9,.25,-.2))),0.))+amb*.25; float ao=mix(.55,1.,smoothstep(.0,.9,vW.y-feet)); outgoingLight=mix(outgoingLight,diffuseColor.rgb*L*ao*.98,ind);` : ''} }
          #include <opaque_fragment>`).replace('void main() {', 'uniform float feet;\nvoid main() {'); }, { ind, feet: S.feet ||= { value: 0 } }); mt.customProgramCacheKey = () => 'ppl' + w + k + hair; mt.envMapIntensity = .5; mats[w].push(mt); if (w == 'home') homeMats.push(mt); } }
    looks[n] = { d, g, mats, by: Object.fromEntries(d.bones.map((b, i) => [b[0], i])), female: n[0] == 'f' };
  }
  // a crisp shadow: the same body pressed onto the ground along the sun, only where the sun reaches
  const shade = new T.ShadowMaterial({ transparent: true, depthWrite: false, color: 0x05070c }); shade.onBeforeCompile = sh => { Object.assign(sh.uniforms, U, { gy: { value: 0 } }); shade.userData.sh = sh; sh.vertexShader = 'uniform vec3 sunDir;uniform float gy;varying vec3 vS;\n' + sh.vertexShader.replace('#include <worldpos_vertex>', 'vec4 worldPosition=modelMatrix*vec4(transformed,1.);worldPosition.xyz-=sunDir*max(worldPosition.y-gy,0.)/max(sunDir.y,.05);worldPosition.y=gy+.012;vS=worldPosition.xyz;gl_Position=projectionMatrix*viewMatrix*worldPosition;'); sh.fragmentShader = 'varying vec3 vS;\n' + SKY + sh.fragmentShader.replace(/gl_FragColor = vec4\([^;]*\);/, 'gl_FragColor=vec4(color,.62*getShadowMask()*towerSh(vS)*smoothstep(.04,.12,sunDir.y)*(1.-night));'); };
  shade.stencilWrite = false; shade.polygonOffset = true; shade.polygonOffsetFactor = -2; shade.polygonOffsetUnits = -2; shade.depthWrite = true; shade.depthFunc = T.LessDepth;
  const cv = document.createElement('canvas'); cv.width = cv.height = 64; { const x = cv.getContext('2d'), g = x.createRadialGradient(32, 32, 2, 32, 32, 31); g.addColorStop(0, 'rgba(0,0,0,.62)'); g.addColorStop(.45, 'rgba(0,0,0,.28)'); g.addColorStop(1, 'rgba(0,0,0,0)'); x.fillStyle = g; x.fillRect(0, 0, 64, 64); }
  const spotM = new T.MeshBasicMaterial({ map: new T.CanvasTexture(cv), transparent: true, depthWrite: false, toneMapped: false, polygonOffset: true, polygonOffsetFactor: -3, polygonOffsetUnits: -3 }), spotG = new T.PlaneGeometry(1, 1).rotateX(-H);
  // ---- motion
  const clip = (l, k) => C[(l.female ? 'f_' : 'm_') + k];
  function pose(P, c, t, out, walk) { // fills out: one quaternion per bone, then the pelvis
    const n = c.n, L = walk ? n - 1 : (n - 1) * 2, f = ((t * c.fps) % L + L) % L; let a = Math.floor(f), k = f - a, b = a + 1; if (!walk) { if (a >= n - 1) { a = L - a; b = a - 1; } } if (b < 0) b = 0; if (b > n - 1) b = n - 1; const bones = P.look.d.bones;
    for (let i = 0; i < bones.length; i++) { const T_ = c.t[bones[i][0]], o = i * 4; if (T_) { const x = a * 4, y = b * 4; for (let j = 0; j < 4; j++) out[o + j] = (T_[x + j] * (1 - k) + T_[y + j] * k) / 32767; } else { const s = c.s[bones[i][0]] || bones[i][3]; for (let j = 0; j < 4; j++) out[o + j] = s[j]; } }
    const e = bones.length * 4, A_ = c.p[a], B_ = c.p[b]; for (let j = 0; j < 3; j++) out[e + j] = A_[j] * (1 - k) + B_[j] * k; if (walk) { out[e + 2] = 0; out[e] = 0; }
  }
  function apply(P) { const n = P.bones.length, a = P.a, b = P.b, w = P.w; for (let i = 0; i < n; i++) { q0.fromArray(a, i * 4); if (w > 0) { q1.fromArray(b, i * 4); q0.slerp(q1, w); } P.bones[i].quaternion.copy(q0.normalize()); } const e = n * 4, B = P.bones[0].position; B.fromArray(a, e); if (w > 0) B.lerp(v0.fromArray(b, e), w); B.y += P.lift; }
  // feet to the floor: how far the lowest sole hangs above or below it in this clip
  function ground(P, c, walk) { const key = P.n + c.key; if (S[key] != null) return S[key]; let lo = 9; const rest = P.look.rest; P.w = 0; P.lift = 0; for (let i = 0; i < 6; i++) { pose(P, c, i / 6 * (c.n - 1) / c.fps, P.a, walk); apply(P); P.bones[0].updateMatrixWorld(true); for (const k of ['L Foot', 'R Foot', 'L Toe0', 'R Toe0']) { const y = v1.setFromMatrixPosition(P.bones[P.look.by[k]].matrixWorld).y - P.obj.matrixWorld.elements[13]; lo = Math.min(lo, y - rest[k]); } } return S[key] = -lo; }
  function make(n, at, act, y, home) {
    const l = looks[n]; if (!l) return null; const d = l.d, bones = d.bones.map(b => { const o = new T.Bone(); o.position.fromArray(b[2]); o.quaternion.fromArray(b[3]); return o; }); d.bones.forEach((b, i) => { if (b[1] >= 0) bones[b[1]].add(bones[i]); });
    const obj = new T.Group(), m = new T.SkinnedMesh(l.g, l.mats[home ? 'home' : 'out']); obj.add(m); m.add(bones[0]); bones[0].updateMatrixWorld(true); if (!l.rest) { l.rest = {}; for (const k of ['L Foot', 'R Foot', 'L Toe0', 'R Toe0']) l.rest[k] = v1.setFromMatrixPosition(bones[l.by[k]].matrixWorld).y; }
    const sk = new T.Skeleton(bones); m.bind(sk, new T.Matrix4()); m.frustumCulled = false; m.receiveShadow = true;
    const sh = new T.SkinnedMesh(l.g, d.groups.map(() => shade)); sh.bind(sk, new T.Matrix4()); sh.frustumCulled = false; sh.receiveShadow = true; sh.renderOrder = 2; obj.add(sh); const sp = new T.Mesh(spotG, spotM); sp.position.y = .015; const sit = act == 'sit'; sp.scale.set(sit ? .7 : .95, 1, sit ? 1.1 : .8); sp.position.z = sit ? .35 : 0; sp.renderOrder = home ? 94 : 1; obj.add(sp);
    const N = bones.length * 4 + 3, P = { n, look: l, obj, m, sh, sp, bones, a: new Float32Array(N), b: new Float32Array(N), w: 0, lift: 0, act, home, y, t: Math.random() * 9, i: Math.floor(Math.random() * 2) };
    if (act == 'walk') { P.path = at; P.leg = 0; P.s = 0; P.go = 1; P.len = Math.hypot(at[1][0] - at[0][0], at[1][1] - at[0][1]); P.s = Math.random() * P.len * .6; P.yaw = Math.atan2(at[1][0] - at[0][0], at[1][1] - at[0][1]); P.walkClip = clip(l, home ? 'walk_stroll_01' : 'walk_01'); P.v = P.walkClip.p[P.walkClip.n - 1][2] / ((P.walkClip.n - 1) / 15); P.idle = clip(l, 'idle_look_around_01'); P.hold = 0; P.mix = 0; P.k = 0; }
    else { obj.position.set(at[0], y, at[1]); obj.rotation.y = at[2]; P.cur = clip(l, SETS[act][P.i % SETS[act].length]); P.next = null; }
    obj.position.y = y; if (P.path) P.gw = ground(P, P.walkClip, true), P.gi = ground(P, P.idle, false); else P.gc = ground(P, P.cur, false); all.push(P); return P;
  }
  function tick(P, dt) {
    if (P.path) {
      const A_ = P.path[P.leg], B_ = P.path[1 - P.leg], want = Math.atan2(B_[0] - A_[0], B_[1] - A_[1]);
      if (P.hold > 0) { P.hold -= dt; if (P.hold <= 0) { P.leg = 1 - P.leg; P.s = 0; } } else { let dy = Math.atan2(Math.sin(want - P.yaw), Math.cos(want - P.yaw)); P.yaw += Math.sign(dy) * Math.min(Math.abs(dy), dt * 1.9); const slow = Math.abs(dy) > .15 ? .45 : 1, end = Math.min(1, (P.len - P.s) / .5 + .15); P.s += P.v * dt * slow * Math.min(1, end) * P.k; if (P.s >= P.len - .05) P.hold = 2.5 + Math.random() * 4; }
      P.k += ((P.hold > 0 ? 0 : 1) - P.k) * Math.min(1, dt * 4.5); P.t += dt; const k = Math.min(1, P.s / P.len); P.obj.position.set(A_[0] + (B_[0] - A_[0]) * k, P.y, A_[1] + (B_[1] - A_[1]) * k); P.obj.rotation.y = P.yaw;
      pose(P, P.walkClip, P.t, P.a, true); pose(P, P.idle, P.t, P.b, false); P.w = 1 - P.k; P.lift = P.gw * P.k + P.gi * (1 - P.k);
    } else {
      P.t += dt; const len = (P.cur.n - 1) / 15; pose(P, P.cur, P.t, P.a, false);
      if (!P.next && P.t > Math.max(6, len * 2) && SETS[P.act].length > 1) { P.i++; P.next = clip(P.look, SETS[P.act][P.i % SETS[P.act].length]); P.t2 = 0; P.gn = ground(P, P.next, false); P.w = 0; pose(P, P.cur, P.t, P.a, false); }
      if (P.next) { P.t2 += dt; pose(P, P.next, P.t2, P.b, false); const x = Math.min(1, P.t2 / .9); P.w = x * x * (3 - 2 * x); P.lift = P.gc * (1 - P.w) + P.gn * P.w; if (x >= 1) { [P.a, P.b] = [P.b, P.a]; P.cur = P.next; P.gc = P.gn; P.t = P.t2; P.next = null; P.w = 0; } } else { P.w = 0; P.lift = P.gc; }
    }
    apply(P);
  }
  return {
    S, G, all, async load() {
      C = await (await fetch(A + 'clips.json')).json(); for (const k in C) { C[k].key = k; for (const b in C[k].t) C[k].t[b] = i16(C[k].t[b]); }
      for (const n of ['m6', 'f4', 'f1', 'm4', 'm7', 'm5', 'm3', 'f2', 'm1', 'f3', 'm2']) { await look(n); await new Promise(r => setTimeout(r, 30)); }
      for (const k in PLACES) { const g = sets[k] = new T.Group(); g.visible = false; const L = small && k != 'home' ? PLACES[k].p.slice(0, 5) : PLACES[k].p; for (const [n, at, act] of L) { const P = make(n, at, act, PLACES[k].y, k == 'home'); if (P) g.add(P.obj); } G.add(g); }
      R.setRenderTarget(post.rt); for (const k in sets) sets[k].visible = true; await R.compileAsync(scene, cam).catch(() => 0); for (const k in sets) sets[k].visible = false; S.on = true;
    },
    // home: the open unit and how far it is furnished; room: standing inside the 360 view
    update(dt, unit, furn, room, rain) {
      if (!S.on) return; ind.value = room ? 1 : 0; for (const p in sets) { const g = sets[p], L = PLACES[p]; let on; if (p == 'home') { on = !!unit && (room ? true : furn > .92); if (on) { g.position.set(unit.x, unit.y + (room ? 0 : .06), unit.z); S.feet.value = unit.y; } } else on = !room && Math.hypot(cam.position.x - L.c[0], cam.position.y - L.c[1], cam.position.z - L.c[2]) < L.r; g.visible = on; if (!on) continue;
        if (shade.userData.sh) shade.userData.sh.uniforms.gy.value = p == 'home' ? unit.y + .06 : L.y; for (const o of g.children) { const P = all.find(a => a.obj == o); tick(P, dt); if (p != 'home') { const q = o.position, dry = p == 'gate' && q.x > 0 && q.x < 17 && q.z > -5 && q.z < 6.2; o.visible = !rain || dry; } P.sh.visible = p != 'home' && U.night.value < .75 && U.sunDir.value.y > .04; if (p == 'home') { P.m.renderOrder = room ? 95 : 0; if (room) P.m.visible = P.sp.visible = Math.hypot(cam.position.x - unit.x - o.position.x, cam.position.z - unit.z - o.position.z) > 1.1; else P.m.visible = P.sp.visible = true; } } }
      for (const m of homeMats) { m.transparent = room; m.opacity = 1; } 
    }
  };
}
