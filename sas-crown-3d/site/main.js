import * as T from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { MeshoptDecoder } from 'three/addons/libs/meshopt_decoder.module.js';
import { U, raw, SKY } from './core.js';
import { units, byId, rooms, plans, arrival, FH, levelY, blocks, SKY as CLUB } from './data.js';
import * as W from './world.js';
import { court as buildCourt } from './court.js';
import { camera3 } from './post.js';
import { people } from './people.js';
import { rainfall } from './weather.js';
import { traffic } from './traffic.js';
import { hyderabad, at } from './hyd.js';
import { furnish, panorama } from './flat.js';
import { mark, bars } from './logo.js';
const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)], A = 'a/', V3 = (x, y, z) => new T.Vector3(x, y, z);
const clamp = (x, a, b) => Math.min(b, Math.max(a, x)), lerp = (a, b, k) => a + (b - a) * k, sm = k => k * k * k * (k * (k * 6 - 15) + 10), damp = (a, b, l, dt) => lerp(a, b, 1 - Math.exp(-l * dt));
const phone = () => innerWidth <= 700, calm = matchMedia('(prefers-reduced-motion:reduce)').matches, small = Math.min(screen.width, screen.height) < 600;

// ---------- renderer
const cv = $('#c'), R = new T.WebGLRenderer({ canvas: cv, antialias: false, powerPreference: 'high-performance' });
R.toneMapping = T.CustomToneMapping; R.toneMappingExposure = 1; R.shadowMap.enabled = true; R.shadowMap.type = T.PCFSoftShadowMap; R.shadowMap.autoUpdate = false; R.info.autoReset = true;
const post = camera3(R, small), draw = () => { const near = started && !panoOn && !window.__nomir && (st.view == 'arrival' || fl && cam.position.y < 30); post.render(scene, cam, { night: U.night.value, room: panoOn, lite: window.__lite, mirror: near ? (st.spot == 'sky' ? levelY(56) + .15 : 0) : null, hide: [land, grass, wet?.group, wx.v.rain > .05 ? shadeT : null, pano].filter(Boolean), every: moveP < .8 ? 2 : 1 }); };
let land, shadeT, grass, wet;
const scene = new T.Scene(), cam = new T.PerspectiveCamera(36, 1, .3, 9000);
const sunL = new T.DirectionalLight(0xffffff, 1); sunL.castShadow = true; sunL.shadow.mapSize.setScalar(small ? 1536 : 3072); Object.assign(sunL.shadow.camera, { left: -165, right: 165, top: 165, bottom: -165, near: 10, far: 1150 }); sunL.shadow.bias = -.0006; sunL.shadow.normalBias = .2; scene.add(sunL, sunL.target); sunL.target.position.set(0, 100, 0);

// ---------- loading
let done = 0, total = 0; const count = p => { total++; return p.then(x => (done++, x)); };
async function bmp(url, o = {}) { const b = await (await fetch(url)).blob(); const q = { premultiplyAlpha: 'none', colorSpaceConversion: 'none', imageOrientation: 'flipY' }; if (o.max) { q.resizeWidth = o.max; q.resizeQuality = 'high'; } let i; try { i = await createImageBitmap(b, q); } catch { i = await new Promise((r, j) => { const m = new Image(); m.onload = () => r(m); m.onerror = j; m.src = URL.createObjectURL(b); }); } const t = new T.Texture(i); if (!(i instanceof HTMLImageElement)) t.flipY = false; t.needsUpdate = true; return t; }
async function tex(n, { srgb = 1, rep = 0, mip = 1, max } = {}) { const t = await bmp(A + n, { max }); t.colorSpace = srgb ? T.SRGBColorSpace : T.NoColorSpace; if (rep) t.wrapS = t.wrapT = T.RepeatWrapping; t.generateMipmaps = !!mip; t.minFilter = mip ? T.LinearMipmapLinearFilter : T.LinearFilter; t.anisotropy = mip ? 8 : 1; return t; }
const gl = new GLTFLoader(); gl.setMeshoptDecoder(MeshoptDecoder); const model = async n => { const t = (await (await fetch(A + n)).json()).map(c => Uint8Array.from(atob(c), x => x.charCodeAt(0))); let l = 0; for (const c of t) l += c.length; const u = new Uint8Array(l); l = 0; for (const c of t) { u.set(c, l); l += c.length; } return gl.parseAsync(u.buffer, ''); };
const tx = {}, sky = [];
const need = [
  ...[0, 1, 2, 3].map(i => tex(`sky${i}.webp`, { mip: 0, max: small ? 2048 : 0 }).then(t => { t.wrapS = T.RepeatWrapping; sky[i] = t; })),
  tex('noise.png', { srgb: 0, rep: 1 }).then(t => U.noise.value = t), ...['golf1', 'golf2', 'court'].map(n => tex(n + '.webp', { srgb: 0 }).then(t => tx[n] = t)), tex('trees1.webp', { srgb: 0 }).then(t => tx.trees1 = t), tex('trees2.webp', { srgb: 0 }).then(t => tx.trees2 = t), tex('mini.webp', { mip: 0 }).then(t => tx.mini = t),
  ...['marble', 'travertine', 'herring', 'walnut', 'deck', 'green', 'amber', 'rug1', 'rug2', 'rug3', 'art1', 'art2', 'art3'].map(n => tex(`t_${n}.webp`, { rep: 1 }).then(t => tx[n] = t)),
  ...['plaster', 'metal', 'stone', 'asphalt', 'deck', 'soil'].map(n => tex(`s_${n}.webp`, { srgb: 0, rep: 1, max: small ? 512 : 0 }).then(t => tx['s_' + n] = t)), fetch(A + 'kerb.json').then(r => r.json()).then(t => tx.kerb = t),
  fetch(A + 'city.json').then(r => r.json()).then(t => tx.city = t), fetch(A + 'trees.json').then(r => r.json()).then(t => tx.list = t), fetch(A + 'mats.json').then(r => r.json()).then(t => tx.mats = t),
  model('car.json').then(g => tx.car = g.scene), Promise.all([model('oak.json'), tex('oak_leaf.webp', { rep: 1 }), tex('oak_bark.webp', { rep: 1 })]).then(([g, l, b]) => { for (const t of [l, b]) { t.repeat.set(1, -1); t.offset.set(0, 1); } g.scene.traverse(o => { if (o.isMesh) o.material.map = /leaf/i.test(o.material.name) ? l : b; }); tx.oak = g.scene; }), model('palm.json').then(g => tx.palm = g.scene),
  ...['crown'].map(p => Promise.all([model(p + '.json'), tex(`lm_${p}.webp`, { srgb: 0 })]).then(([g, l]) => { l.channel = 0; tx[p] = [g, l]; })),
].map(count);

// ---------- time of day
const K = [ // hour, lamps, night, skyT, sunT, sunCol, amb, gnd, sun elevation, sun azimuth
  [15.5, .4, .1, [1.7, 1.75, 1.85], [.4, .37, .32], [3.3, 3.0, 2.55], [.52, .59, .72], [.25, .24, .16], 38, -43],
  [17.7, .55, .28, [1.35, 1.24, 1.18], [1.25, .86, .52], [3.3, 2.15, 1.18], [.43, .42, .47], [.24, .19, .12], 13.5, -57.5],
  [19.0, 1, .8, [.55, .55, .60], [0, 0, 0], [.42, .28, .30], [.34, .34, .43], [.1, .08, .08], 14, -75],
  [19.75, 1.18, 1, [.32, .35, .46], [0, 0, 0], [.25, .28, .40], [.24, .25, .35], [.07, .06, .07], 24, -60],
  [22, 1.05, 1, [.028, .036, .07], [0, 0, 0], [.10, .13, .23], [.030, .040, .078], [.014, .014, .02], 34, -30]];
let hour = 17.2, hourTo = 17.2, envHour = -9; const pm = new T.PMREMGenerator(R); let envRT = null;
const envScene = new T.Scene(); envScene.add(new T.Mesh(new T.SphereGeometry(50, 32, 24), raw({ side: 1, toneMapped: false, vertexShader: 'varying vec3 d;void main(){d=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: 'varying vec3 d;void main(){vec3 n=normalize(d);vec3 c=n.y>0.?skyAt(n):mix(skyAt(vec3(n.x,.01,n.z)),gnd*.5+vec3(.02,.035,.01)*(amb+sunCol*.3),smoothstep(0.,.12,-n.y));c=mix(c,vec3(dot(c,vec3(.25,.6,.15)))*vec3(1.03,1.,.95),.62);gl_FragColor=vec4(c*mix(1.15,.9,night),1.);}' })));
function clock() {
  let i = 0; while (i < 3 && hour > K[i + 1][0]) i++; const a = K[i], b = K[i + 1], k = clamp((hour - a[0]) / (b[0] - a[0]), 0, 1), f = j => lerp(a[j], b[j], k), c = (u, j) => u.value.setRGB(...a[j].map((x, q) => lerp(x, b[j][q], k)));
  U.lampK.value = f(1); U.night.value = f(2); c(U.skyT, 3); c(U.sunT, 4); c(U.sunCol, 5); c(U.amb, 6); c(U.gnd, 7); const el = f(8) * Math.PI / 180, az = f(9) * Math.PI / 180; U.sunDir.value.set(Math.sin(az) * Math.cos(el), Math.sin(el), Math.cos(az) * Math.cos(el));
  const S = [15.5, 17.7, 19.75, 22]; let s = 0; while (s < 2 && hour > S[s + 1]) s++; U.skyA.value = sky[s]; U.skyB.value = sky[s + 1]; const q = (hour - S[s]) / (S[s + 1] - S[s]); U.skyM.value = T.MathUtils.smoothstep(q, .1, .9);
  // weather sits on top of the hour: cloud takes the sun, softens the sky and cools the picture
  const o = wx.v.ov, dim = (u, k, m) => { const c = u.value, l = c.r * .3 + c.g * .5 + c.b * .2; c.r = lerp(c.r, l * m[0], o) * lerp(1, k, o); c.g = lerp(c.g, l * m[1], o) * lerp(1, k, o); c.b = lerp(c.b, l * m[2], o) * lerp(1, k, o); };
  dim(U.sunCol, .05, [1, 1, 1]); dim(U.sunT, .0, [1, 1, 1]); dim(U.skyT, .86, [.88, 1, 1.12]); dim(U.amb, 1.35, [.92, 1, 1.09]); U.lampK.value = Math.max(U.lampK.value, lerp(0, .95, o)); U.night.value = Math.max(U.night.value, .42 * o); U.ov.value = o; U.wet.value = wx.v.wet; U.rain.value = wx.v.rain; U.fogK.value = wx.v.fog;
  { const n = U.night.value, g = T.MathUtils.smoothstep(hour, 16.2, 17.6) * (1 - T.MathUtils.smoothstep(hour, 18.2, 19.2)) * (1 - o), L = post.look, S3 = (u, a, b, c) => u.value.set(a, b, c); S3(L.shT, lerp(lerp(.98, .93, n), .92, o), lerp(1, .99, n), lerp(lerp(1.05, 1.13, n), 1.12, o)); S3(L.hiT, 1.01 + .025 * g + .02 * n - .03 * o, 1 + .005 * g, .985 - .028 * g - .03 * n + .02 * o); L.sat.value = lerp(1.06 + .04 * g, 1.0, o); L.con.value = lerp(.30, .34, o); }
  sunL.color.copy(U.sunCol.value); sunL.intensity = Math.PI; sunL.position.copy(U.sunDir.value).multiplyScalar(560).add(sunL.target.position); if (yard) yard.tick(U.night.value * U.lampK.value);
  const m = Math.round(hourTo * 12) * 5, h = Math.floor(m / 60); $('#clk').textContent = `${h - 12}:${String(m % 60).padStart(2, '0')} PM`; $('#kn').style.left = (hourTo - 15.5) / 6.5 * 100 + '%';
}
// ---------- weather
const SKYS = { clear: { ov: 0, rain: 0, fog: .10, wet: 0 }, mist: { ov: .62, rain: 0, fog: 2.3, wet: .12 }, rain: { ov: 1, rain: 1, fog: .75, wet: 1 } }, wx = { k: 'clear', v: { ...SKYS.clear }, env: 0 };
function weather(dt) { const to = SKYS[wx.k], v = wx.v; let ch = false; for (const k in to) if (v[k] != to[k]) { const r = k == 'wet' ? (to[k] > v[k] ? .9 : .28) : k == 'rain' ? 1.6 : 1.1; v[k] = calm ? to[k] : damp(v[k], to[k], r, dt); if (Math.abs(v[k] - to[k]) < .004) v[k] = to[k]; ch = true; } if (ch && Math.abs(v.ov - wx.env) > .12 || v.ov == to.ov && wx.env != to.ov) { wx.env = v.ov; envHour = -9; } return ch; }
function sky_(k) { wx.k = k; idle = 0; $$('#wx button').forEach(b => { const on = b.dataset.w == k; b.classList.toggle('on', on); b.setAttribute('aria-pressed', on); }); }
function envMap() { envHour = hour; const o = envRT; envRT = pm.fromScene(envScene, .01, .1, 100); scene.environment = envRT.texture; scene.environmentIntensity = .88; o?.dispose(); }

// ---------- scene
let tw, yard; const flats = {}, wave = { value: 0 }, pano = panorama(); scene.add(pano);
let cars, ppl; function build() { const hy = hyderabad();
  U.skyA.value = sky[2]; U.skyB.value = sky[3]; land = W.ground(tx); wet = rainfall(small); scene.add(wet.group); scene.add(W.sky(), land, W.city(tx.city, small), hy.group); cars = traffic([...tx.city.paths, { p: hy.path, w: 12, y: 1 }], small); scene.add(cars.mesh); const near = small ? tx.list.filter((t, i) => i % 5 || Math.hypot(t[0], t[1]) < 260) : tx.list; shadeT = W.trees(near, tx, true); scene.add(W.trees(near, tx), shadeT); grass = W.grass(tx, small); scene.add(grass);
  tw = W.towers(tx, small); scene.add(tw.group); const h = new T.Box3().setFromObject(tx.oak); yard = buildCourt(tx, { car: tx.car, oak: tx.oak, oakS: 8.5 / (h.max.y - h.min.y), palm: tx.palm }); scene.add(yard.group);
  for (const p in plans) { const [g, l] = tx[p]; flats[p] = furnish(g, l, tx.mats, tx, wave); flats[p].visible = false; scene.add(flats[p]); }
}

// ---------- the store. buttons only write here; camera, building and panels listen
const st = { view: 'tower', u: null, room: null, spot: 'pool' }; let lastU = byId('I-42'); st.spot = null;
function go(p) {
  const was = { ...st }; Object.assign(st, p); if (st.view == 'floor' || st.view == 'room') { lastU = st.u; if (st.view == 'room' && !st.u.open) { Object.assign(st, was); return; } if (st.view == 'room' && !plans[st.u.plan].includes(st.room)) st.room = plans[st.u.plan][0]; }
  if (was.view == st.view && was.u == st.u && was.room == st.room && was.spot == st.spot) return; hoverU = null; tw.hover(null); $('#card').classList.remove('on'); toggleList(false);
  if (st.view == 'room') { fetchRoom(st.room); if (was.view == 'room' && was.u == st.u && panoOn) { walkTo = { from: was.room, to: st.room, w: 0, on: 0 }; orb.room.yawTo = null; } else fly(was); }
  else fly(was); panels(was); mood();
}

// ---------- camera. every view is a pose that already contains the visitor's own turn
const orb = {
  tower: { th: -.75, el: .085, d: 540, el0: -.17, el1: .75, d0: 190, d1: 600 }, floor: { th: -.35, el: .95, d: 54, el0: .22, el1: 1.3, d0: 30, d1: 120 },
  arrival: { th: 0, el: 0, z: 1 }, room: { yaw: 0, pitch: 0, fov: 57 }
};
const vel = { x: 0, y: 0 }; let drag = null, idle = 0;
const SPOT = { pool: [V3(1.5, 4.2, -46.5), V3(-30, 5.2, -38.5)], club: [V3(31, 3.4, -55), V3(60, 6.6, -26)], gate: [V3(-9, 2.2, 20), V3(7, 3.7, -4)], lake: [V3(...((a) => [a[0], 158, a[1]])(at(85, -455))), V3(...((a) => [a[0], 92, a[1]])(at(130, 200)))], bridge: [V3(...((a) => [a[0], 74, a[1]])(at(545, 45))), V3(...((a) => [a[0], 18, a[1]])(at(215, 440)))], sky: [V3(-24.5, levelY(56) + 2.4, 3), V3(-37.5, levelY(56) + 1, -10)] };
const asp = () => innerWidth / innerHeight; const _m = new T.Matrix4(), _u = V3(0, 1, 0);
const look = (p, t) => { _m.lookAt(p, t, _u); return new T.Quaternion().setFromRotationMatrix(_m); };
const eyeOf = (u, r) => { const e = rooms[r].eye; return V3(u.x + u.m * e[0], u.y + e[1], u.z + e[2]); };
function pose(s) {
  if (s.view == 'tower') { const o = orb.tower, a = asp(), f = a < 1 ? 46 : 36, d = o.d * (a < 1 ? lerp(1.62, 1.12, clamp((a - .45) / .55, 0, 1)) : a < 1.5 ? 1.12 : 1), t = V3(-2, a < 1 ? 104 : 121, 0); const p = V3(Math.sin(o.th) * Math.cos(o.el), Math.sin(o.el), Math.cos(o.th) * Math.cos(o.el)).multiplyScalar(d).add(t); p.y = Math.max(p.y, 3); return { p, q: look(p, t), f }; }
  if (s.view == 'floor') { const o = orb.floor, a = asp(), u = s.u, d = o.d * (a < 1 ? clamp(1.05 / a, 1.2, 2.1) * .92 : a < 1.5 ? 1.2 : 1), th = o.th, t = V3(u.x, u.y - (a < 1 ? 7 : 0), u.z); const p = V3(Math.sin(th) * Math.cos(o.el), Math.sin(o.el), Math.cos(th) * Math.cos(o.el)).multiplyScalar(d).add(t); return { p, q: look(p, t), f: 36 }; }
  if (s.view == 'arrival') { const o = orb.arrival, [a, b] = SPOT[s.spot], t = b.clone(), p = a.clone().sub(t).applyAxisAngle(_u, o.th).multiplyScalar(asp() < 1 ? 1.12 : 1).add(t); p.y = Math.max(p.y + o.el * 14, s.spot == 'sky' ? levelY(56) + 1.6 : 1.5); return { p, q: look(p, t), f: clamp(({ pool: 56, club: 46, gate: 52, sky: 58, lake: 46, bridge: 40 })[s.spot] * o.z * (asp() < 1 ? 1.25 : 1), 22, 72) }; }
  const o = orb.room, y = o.yaw, p = eyeOf(s.u, s.room), c = Math.cos(o.pitch), d = V3(Math.sin(y) * c, Math.sin(o.pitch), -Math.cos(y) * c); return { p, q: look(p, p.clone().add(d)), f: o.fov * (asp() < 1 ? 1.28 : 1) };
}
const hitBox = (a, b, x, z, w, d, y0, y1) => { let n = 0, f = 1; for (const [p, q, lo, hi] of [[a.x, b.x, x - w, x + w], [a.y, b.y, y0, y1], [a.z, b.z, z - d, z + d]]) { const v = q - p; if (Math.abs(v) < 1e-6) { if (p < lo || p > hi) return false; continue; } let s = (lo - p) / v, e = (hi - p) / v; if (s > e) [s, e] = [e, s]; n = Math.max(n, s); f = Math.min(f, e); } return n < f; };
const crosses = (a, b) => st.view == 'arrival' && Object.values(blocks).some(k => hitBox(a, b, k.x, k.z, 17, 18, 0, 250));
let fl = null, cur = { p: V3(-200, 60, 460), q: new T.Quaternion(), f: 40 }, landed = true, wait = 0;
function fly(was) {
  const far = was.view != st.view || was.u != st.u; if (st.view == 'room') { orb.room.yaw = rooms[st.room].yaw * Math.PI / 180 * st.u.m; orb.room.pitch = -.03; orb.room.fov = 57; }
  if (st.view == 'floor' && was.view != 'room') { const a = Math.atan2(cur.p.x - st.u.x, cur.p.z - st.u.z); if (was.view == 'tower') orb.floor.th = a; orb.floor.el = st.u.open ? .98 : .3; orb.floor.d = st.u.open ? 62 : 100; } if (st.view == 'arrival') { orb.arrival.th = orb.arrival.el = 0; orb.arrival.z = 1; } if (st.view == 'tower') { orb.tower.th = Math.atan2(Math.sin(orb.tower.th), Math.cos(orb.tower.th)); }
  vel.x = vel.y = 0; walkTo = null; const to = pose(st), D = cur.p.distanceTo(to.p); landed = false;
  fl = { p: cur.p.clone(), q: cur.q.clone(), f: cur.f, k: 0, into: st.view == 'room', out: was.view == 'room', s: calm ? .01 : st.view == 'room' ? 2.5 : clamp(1.6 + D / 200, 2, 3.8), delay: was.view == 'room' && far ? .35 : 0 };
}
function camera(dt) {
  const t = pose(st);
  if (fl) {
    if (fl.delay > 0) { fl.delay -= dt; return; } fl.k = Math.min(1, fl.k + dt / fl.s); const k = sm(fl.k);
    if (fl.into) { const top = t.p.clone(); top.y += 16; const a = sm(clamp(fl.k / .62, 0, 1)), b = sm(clamp((fl.k - .42) / .58, 0, 1)); cur.p.lerpVectors(fl.p, top, a).lerp(t.p, b); cur.q.slerpQuaternions(fl.q, t.q, sm(clamp((fl.k - .3) / .7, 0, 1))); }
    else { const mid = fl.p.clone().lerp(t.p, .5); mid.y = Math.max(fl.p.y, t.p.y, mid.y) + (fl.out ? 5 : fl.p.distanceTo(t.p) * .06); if (crosses(fl.p, t.p)) mid.y = 520; const a = fl.p.clone().lerp(mid, k), b = mid.lerp(t.p, k); cur.p.lerpVectors(a, b, k); cur.q.slerpQuaternions(fl.q, t.q, k); }
    cur.f = lerp(fl.f, t.f, k); if (fl.k >= 1) { fl = null; landed = true; }
  } else { cur.p.copy(t.p); cur.q.copy(t.q); cur.f = t.f; }
  if (walkTo) cur.p.lerpVectors(eyeOf(st.u, walkTo.from), eyeOf(st.u, walkTo.to), sm(walkTo.w));
  cam.near = st.view == 'room' || panoOn ? .3 : 1.2; cam.position.copy(cur.p); cam.quaternion.copy(cur.q); if (Math.abs(cam.fov - cur.f) > .001 || cam.aspect != asp() || cam.near != nearWas) { nearWas = cam.near; cam.fov = cur.f; cam.aspect = asp(); cam.updateProjectionMatrix(); }
  const off = st.view == 'floor' && !phone() && innerWidth > 1000 ? .06 : st.view == 'tower' && innerWidth > 1000 ? -.10 : 0; offK = damp(offK, off, 3, dt); if (Math.abs(offK) > .001) cam.setViewOffset(innerWidth, innerHeight, -innerWidth * offK, 0, innerWidth, innerHeight); else if (cam.view) cam.clearViewOffset(); cam.updateMatrixWorld();
}
let offK = 0, nearWas = 0;

// ---------- the building opens
const op = { u: null, lift: 0, gone: 0, furn: 0, nb: { I: 0, II: 0, III: 0, IV: 0, V: 0 }, lv: 1 }; const step = (a, b, r) => a < b ? Math.min(b, a + r) : Math.max(b, a - r);
function building(dt) {
  if (calm) dt = 9; const want = (st.view == 'floor' || st.view == 'room') && st.u.open ? st.u : null;
  if (op.u != want) { op.furn = step(op.furn, 0, dt * 2.4); if (op.furn < .3) { op.lift = step(op.lift, 0, dt * 1.1); op.gone = step(op.gone, 0, dt * 2.5); } if (!op.lift && !op.gone && !op.furn) { if (op.u) flats[op.u.plan].visible = false; op.u = want; } }
  else if (want) { const inRoom = panoOn && landed; op.lift = step(op.lift, inRoom ? 0 : 1, dt / 1.5); if (op.lift > .22 || inRoom) op.gone = step(op.gone, 1, dt / .7); if (op.gone > .35) op.furn = step(op.furn, 1, dt / 1.7); }
  if (op.u) { const f = flats[op.u.plan]; const deep = panoOn && pano.userData.o.value >= 1; f.visible = op.furn > 0; veil(f, deep); f.position.set(op.u.x, op.u.y + (deep ? -.02 : .06), op.u.z); f.scale.set(op.u.m, 1, 1); wave.value = op.furn; }
  // neighbours that stand between you and the open floor lift away too
  let any = 0; const s = st.view == 'floor' ? pose(st).p : null, g = s && V3(st.u.x, st.u.y + 2, st.u.z), nb = {}; for (const t in blocks) { const b = blocks[t], hit = s && t != st.u.t && hitBox(s, g, b.x, b.z, 19 * b.s, 20 * b.s, st.u.y + FH, 262); if (hit && !Object.values(op.nb).some(x => x)) op.lv = st.u.l; op.nb[t] = step(op.nb[t], hit && op.lv == st.u.l ? 1 : 0, dt / 1.1); nb[t] = sm(op.nb[t]); any += op.nb[t]; }
  if (tw.set(op.u, sm(op.lift), sm(op.gone), nb, any ? op.lv : 1)) R.shadowMap.needsUpdate = true;
}

// ---------- room pictures
// inside a 360 view the real furniture is drawn as depth only, so people can stand behind it
function veil(f, on) { if (f.userData.v === on) return; f.userData.v = on; f.traverse(o => { if (!o.isMesh) return; o.renderOrder = on ? 80 : 0; if (o.material.transparent) o.visible = !on; else o.material.colorWrite = !on; }); }
const pics = new Map(); let panoOn = false, walkTo = null; const BIG = small ? 2048 : Math.min(4096, R.capabilities.maxTextureSize);
function fetchRoom(r) { // small picture first, the sharp one melts in when it has arrived
  let e = pics.get(r); if (e) { e.t = performance.now(); return e; } e = { t: performance.now(), ready: false }; pics.set(r, e); const L = ['lamp', 'sky', 'sun'];
  Promise.all(L.map(l => tex(`${r}_${l}.webp`, { max: l == 'sun' ? BIG / 2 : BIG, mip: 1 }).then(t => { t.wrapS = T.RepeatWrapping; t.anisotropy = 2; queue.push(t); return t; }))).then(a => { e.tex = a; }).catch(() => pics.delete(r));
  return e;
}
const queue = []; function upload() { const t = queue.shift(); if (t) R.initTexture(t); for (const e of pics.values()) if (!e.ready && e.tex && !queue.some(q => e.tex.includes(q))) e.ready = true; const max = small ? 2 : 4; if (pics.size > max) { const o = [...pics].filter(([k, e]) => e.ready && k != st.room && k != walkTo?.from).sort((a, b) => a[1].t - b[1].t)[0]; if (o) { o[1].tex.forEach(t => { t.dispose(); t.image?.close?.(); }); pics.delete(o[0]); } } }
function put(e, s) { const u = pano.userData;['a', 'b', 'c'].forEach((k, i) => u[k + s].value = e.tex[i]); }
function inside(dt) {
  const u = pano.userData, e = st.view == 'room' ? fetchRoom(walkTo ? walkTo.from : st.room) : null; pano.position.copy(cam.position);
  if (st.view == 'room' && e?.ready && (panoOn || (landed || fl?.k > .985))) { if (!panoOn) { panoOn = true; u.o.value = 0; put(e, ''); put(e, '2'); u.w.value = 0; } }
  if (panoOn && st.view != 'room') { u.o.value = Math.max(0, u.o.value - dt * 3.2); if (!u.o.value) panoOn = false; } else if (panoOn && !(fl && fl.k < .98)) u.o.value = Math.min(1, u.o.value + dt * 2.2);
  if (panoOn) u.mir.value = st.u ? st.u.m : u.mir.value; pano.visible = panoOn; u.s1.value.set(0, 0, 0); u.s2.value.set(0, 0, 0);
  if (walkTo && panoOn) { const n = fetchRoom(walkTo.to); if (!walkTo.on && n.ready) { put(fetchRoom(walkTo.from), ''); put(n, '2'); walkTo.on = 1; const y0 = orb.room.yaw, y1 = rooms[walkTo.to].yaw * Math.PI / 180 * st.u.m; walkTo.y0 = y0; walkTo.dy = Math.atan2(Math.sin(y1 - y0), Math.cos(y1 - y0)); walkTo.p0 = orb.room.pitch; }
    if (walkTo.on) { walkTo.w = Math.min(1, walkTo.w + dt / (calm ? .01 : 1.9)); const k = sm(walkTo.w), a = rooms[walkTo.from].eye, b = rooms[walkTo.to].eye, d = V3(b[0] - a[0], 0, b[2] - a[2]), l = d.length(); d.multiplyScalar(Math.min(1, 3.6 / l)); u.s1.value.copy(d).multiplyScalar(k); u.s2.value.copy(d).multiplyScalar(k - 1); u.w.value = T.MathUtils.smoothstep(k, .3, .7); if (!drag) { orb.room.yaw = walkTo.y0 + walkTo.dy * k; orb.room.pitch = lerp(walkTo.p0, -.03, k); }
      if (walkTo.w >= 1) { put(n, ''); u.w.value = 0; walkTo = null; u.s1.value.set(0, 0, 0); } } }
}

// ---------- pointer
const ptr = new Map(); let moved = 0, pinch = 0, hoverU = null; const ray = new T.Raycaster();
function pickAt(x, y) { if (st.view != 'tower' || fl) return null; ray.setFromCamera({ x: x / innerWidth * 2 - 1, y: 1 - y / innerHeight * 2 }, cam); const o = ray.ray, b = new T.Box3(), h = V3(); let best = null, bd = 1e9; for (const u of units) { b.min.set(u.x - 13.7 * u.s, u.y - .4, u.z - 14.7 * u.s); b.max.set(u.x + 13.7 * u.s, u.y + FH - .4, u.z + 14.7 * u.s); if (o.intersectBox(b, h)) { const d = h.distanceTo(o.origin); if (d < bd) { bd = d; best = u; } } } return best; }
const turn = (dx, dy) => { const s = 1 / innerHeight; if (st.view == 'tower') { orb.tower.th -= dx * s * 3.4; orb.tower.el = clamp(orb.tower.el + dy * s * 1.7, orb.tower.el0, orb.tower.el1); } else if (st.view == 'floor') { orb.floor.th -= dx * s * 2.6; orb.floor.el = clamp(orb.floor.el + dy * s * 1.6, orb.floor.el0, orb.floor.el1); } else if (st.view == 'arrival') { orb.arrival.th = clamp(orb.arrival.th - dx * s * .9, -.42, .42); orb.arrival.el = clamp(orb.arrival.el + dy * s * .9, -.25, .8); } else { const r = cam.fov * Math.PI / 180 * s; orb.room.yaw -= dx * r; orb.room.pitch = clamp(orb.room.pitch + dy * r, -.52, .40); } };
const zoom = f => { idle = 0; if (st.view == 'tower') orb.tower.d = clamp(orb.tower.d * f, orb.tower.d0, orb.tower.d1); else if (st.view == 'floor') orb.floor.d = clamp(orb.floor.d * f, orb.floor.d0, orb.floor.d1); else if (st.view == 'arrival') orb.arrival.z = clamp(orb.arrival.z * f, .55, 1.2); else orb.room.fov = clamp(orb.room.fov * f, 32, 68); };
cv.addEventListener('pointerdown', e => { cv.setPointerCapture(e.pointerId); ptr.set(e.pointerId, [e.clientX, e.clientY]); moved = 0; pinch = 0; drag = { t: performance.now() }; vel.x = vel.y = 0; idle = 0; toggleList(false); cv.classList.add('drag'); });
cv.addEventListener('pointermove', e => {
  const p = ptr.get(e.pointerId); if (p) { const dx = e.clientX - p[0], dy = e.clientY - p[1]; ptr.set(e.pointerId, [e.clientX, e.clientY]); moved += Math.abs(dx) + Math.abs(dy); if (ptr.size > 1) { const [a, b] = [...ptr.values()], d = Math.hypot(a[0] - b[0], a[1] - b[1]); if (pinch) zoom(pinch / d); pinch = d; return; } turn(dx, dy); const n = performance.now(), dt = Math.max(4, n - drag.t); drag.t = n; vel.x = lerp(vel.x, dx / dt, .5); vel.y = lerp(vel.y, dy / dt, .5); setHover(null); }
  else if (e.pointerType == 'mouse') { setHover(pickAt(e.clientX, e.clientY)); }
});
const up = e => { if (!ptr.delete(e.pointerId)) return; cv.classList.remove('drag'); if (performance.now() - drag?.t > 70) vel.x = vel.y = 0; drag = null; if (e.type == 'pointerup' && moved < 7) { const u = pickAt(e.clientX, e.clientY); if (u) go({ view: 'floor', u, room: null }); vel.x = vel.y = 0; } };
cv.addEventListener('pointerup', up); cv.addEventListener('pointercancel', up); cv.addEventListener('pointerleave', () => setHover(null));
cv.addEventListener('dblclick', () => { if (st.view == 'room') { const f = orb.room.fov > 46 ? 36 : 57; zoomTo = f; } }); let zoomTo = 0;
cv.addEventListener('wheel', e => { e.preventDefault(); zoomTo = 0; zoom(Math.exp(clamp(e.deltaY, -120, 120) * .0011)); }, { passive: false });
const nm = u => u.t + ' · ' + u.l;
function setHover(u) { cv.classList.toggle('hot', !!u); if (u == hoverU) return; hoverU = u; if (u) { tw.hover(u); $('#card').innerHTML = `<div class="no">Tower ${u.t}</div><h2>${u.l}</h2><div class="serif">${u.sky ? 'Sky Club level' : 'One home on this floor'}</div><hr><p>${u.sky ? 'Lounge, pool, spa and terrace' : u.sq.toLocaleString('en-IN') + ' sq ft'}</p><p>${u.height} m up</p>`; $('#pno').textContent = nm(u); } else $('#pno').textContent = nm(lastU); $('#card').classList.toggle('on', !!u); }
let cx = 0, cy = 0; const v = V3();
function card(dt) { tw.hotK.value = damp(tw.hotK.value, hoverU ? 1 : 0, 9, dt); if (!hoverU) return; const u = hoverU, W2 = innerWidth / 2, H2 = innerHeight / 2; let l = 1e9, r = -1e9, y = 0; for (const [a, b] of [[-14, 14], [14, 14], [-14, -14], [14, -14]]) { v.set(u.x + a, u.y + 2, u.z + b).project(cam); l = Math.min(l, v.x * W2 + W2); r = Math.max(r, v.x * W2 + W2); y += (1 - v.y) * H2 / 4; } const w = 295, h = 215; let x = r + 42; if (x + w > innerWidth - 16) x = l - w - 42; if (x < 16) x = innerWidth - w - 16; y = clamp(y - h / 2 + 10, 116, innerHeight - h - 100); const far = Math.abs(cx - x) > 500; cx = far ? x : damp(cx, x, 14, dt); cy = far ? y : damp(cy, y, 14, dt); $('#card').style.transform = `translate(${cx}px,${cy}px)`; }

// ---------- pins
const pins = []; function pin(cls, html, fn, label) { const b = document.createElement('button'); b.className = 'pin ' + cls; b.innerHTML = html; b.onclick = fn; b.setAttribute('aria-label', label); b.tabIndex = -1; $('#pins').append(b); return b; }
for (const p in plans) plans[p].forEach((r, i) => pins.push({ el: pin('', `<b>${i + 1}</b>`, () => go({ view: 'room', room: r }), rooms[r].n), on: () => st.view == 'floor' && landed && op.furn > .8 && op.u == st.u && st.u.plan == p, at: () => v.set(st.u.x + st.u.m * rooms[r].pin[0], st.u.y + 1.2, st.u.z + rooms[r].pin[1]) }));
for (const p in plans) plans[p].forEach(r => pins.push({ room: r, el: pin('way', `<b></b>${rooms[r].n}`, () => go({ view: 'room', room: r }), rooms[r].n), way: 1, on: () => st.view == 'room' && landed && panoOn && !walkTo && st.u.plan == p && r != st.room, at: () => { const e = eyeOf(st.u, r); v.set(e.x - cam.position.x, 0, e.z - cam.position.z).normalize().multiplyScalar(6); v.y = -.55; return v.add(cam.position); } }));
function pinsUp() { const used = []; for (const p of pins) { let on = p.on(); if (on) { p.at(); const d = v.clone().sub(cam.position).dot(cam.getWorldDirection(V3())); v.project(cam); let x = (v.x + 1) * innerWidth / 2, y = (1 - v.y) * innerHeight / 2; on = d > 0 && x > 70 && x < innerWidth - 90 && y > 110 && y < innerHeight - (st.view == 'arrival' ? 210 : 60); if (on) { if (p.way) { while (used.some(q => Math.abs(q[0] - x) < 150 && Math.abs(q[1] - y) < 46)) y -= 48; used.push([x, y]); } p.el.style.transform = `translate(${x - (p.way ? 20 : 19)}px,${y - 20}px)`; } } if (p.v !== on) { p.v = on; p.el.classList.toggle('on', on); p.el.tabIndex = on ? 0 : -1; } if (p.k) p.el.classList.toggle('cur', p.k == st.spot); } }

// ---------- panels
const arrow = '<svg width="13" height="10" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M1 5h11M8 1l4 4-4 4"/></svg>', back = '<svg width="13" height="10" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M12 5H1M5 1L1 5l4 4"/></svg>', cap = s => s[0].toUpperCase() + s.slice(1);
const show = (s, on) => $(s).classList.toggle('on', on);
function panels(was) {
  const w = st.view, u = st.u; show('#pick', w != 'room'); show('#info', w == 'floor'); show('#hint', w == 'tower'); show('#time', !(w == 'floor' && phone()) && !(w == 'room' && phone())); $('#time').classList.toggle('side', (w == 'arrival' || w == 'room') && !phone()); $('#time').classList.toggle('in', w == 'room'); show('#arr', w == 'arrival'); show('#room', w == 'room'); if (phone()) show('#pick', w == 'tower');
  $('#pno').textContent = nm(lastU);
  if (w == 'floor') { const L = plans.crown, stat = `<div class="st"><div><span>Home</span><b>${u.sq.toLocaleString('en-IN')} <small>sq ft</small></b></div><div><span>Ceiling</span><b>13 <small>ft</small></b></div><div><span>Height</span><b>${u.height} <small>m</small></b></div></div>`;
    const cta = u.open ? `<button class="cta" data-r="living">Walk in<i>${arrow}</i></button>` : u.sky ? `<button class="cta" data-s="sky">Go up to the terrace<i>${arrow}</i></button>` : `<button class="cta" data-u="III-${u.l}">See level ${u.l} in Tower III<i>${arrow}</i></button>`;
    $('#info').innerHTML = `<div class="no">Tower ${u.t}${u.t == 'III' ? '' : `, joined to ${{ I: 'II', II: 'I', IV: 'V', V: 'IV' }[u.t]}`}</div><h2 class="serif">Level ${u.l}</h2><hr>` + (u.sky ? `<p class="tx">The Sky Club: lounge and observation deck, banquet, heated pool, spa, yoga and theatre. It is published as the upper third of Tower II. These exact floors are our guess.</p>` : stat + '<hr>') + (u.open ? `<div class="si">Rooms</div><div class="rm">${L.map((r, i) => `<button data-r="${r}"><i>${i + 1}</i>${rooms[r].n}</button>`).join('')}</div>` : u.sky ? '' : `<p class="tx">Homes in this block have a different plan, which is not modelled here.</p>`) + `<div class="act"><button class="rd" data-b aria-label="Back to the towers">${back}</button>${cta}</div>`; }
  if (w == 'room') { const L = plans[u.plan], r = rooms[st.room], n = L.indexOf(st.room); $('#ttl').innerHTML = `<div class="no">Tower ${u.t}, level ${u.l}</div><h1 class="serif">${r.n}</h1><p>${r.s}</p>`; $('#tabs').innerHTML = L.map((k, i) => `<button class="glass ${i == n ? 'on' : ''}" data-r="${k}"><i>${i + 1}</i>${rooms[k].n}</button>`).join(''); $('#ins').textContent = nm(u); const b = $('#tabs .on'); if (phone()) $('#tabs').scrollTo({ left: b.offsetLeft - 60, behavior: 'smooth' }); }
  if (w == 'arrival') $('#arr').innerHTML = `<div class="tt"><button class="rd glass" data-b aria-label="Back to the towers">${back}</button><div><h1 class="serif">${arrival[st.spot].n}</h1>${st.spot == 'sky' ? `<p>${arrival[st.spot].s}</p>` : ''}</div></div><div class="cards">${st.spot == 'sky' ? '' : Object.entries(arrival).filter(([k, a]) => k != 'sky' && a.g == arrival[st.spot].g).map(([k, a], i) => `<button class="glass ${k == st.spot ? 'on' : ''}" data-s="${k}"><div class="im" style="background-image:url(a/th_${k}.webp)"></div><div><strong>${a.n}</strong><small>${a.s}</small></div></button>`).join('')}</div>`;
  nav(w == 'arrival' ? ({ sky: 1, lake: 3, bridge: 3 })[st.spot] || 2 : 0); if (u) tabT = u.t; listUp();
}
document.addEventListener('click', e => { const b = e.target.closest('[data-r],[data-b],[data-s],[data-u]'); if (!b) return; const d = b.dataset; if (d.r) go({ view: 'room', room: d.r }); else if (d.s) go({ view: 'arrival', u: null, room: null, spot: d.s }); else if (d.u) go({ view: 'floor', u: byId(d.u), room: null }); else go({ view: 'tower', u: null, room: null }); });
$('#shut').onclick = () => go({ view: 'floor', room: null }); const hop = n => { const L = plans[st.u.plan]; go({ room: L[(L.indexOf(st.room) + n + L.length) % L.length] }); }; $('#pv').onclick = () => hop(-1); $('#nt').onclick = () => hop(1); $('#bk').onclick = () => $('#dlg').showModal();
$('#lk0').onclick = $('#logo').onclick = () => go({ view: 'tower', u: null, room: null }); $('#lk1').onclick = () => go({ view: 'arrival', u: null, room: null, spot: 'sky' }); $('#lk2').onclick = () => go({ view: 'arrival', u: null, room: null, spot: 'pool' }); $('#lk3').onclick = () => go({ view: 'arrival', u: null, room: null, spot: 'lake' });
let tabT = 'I'; function listUp() { const b = blocks[tabT]; $('#list').innerHTML = `<div class="tb">${Object.keys(blocks).map(t => `<button data-t="${t}" class="${t == tabT ? 'on' : ''}" aria-label="Tower ${t}">${t}<small>${blocks[t].top} floors</small></button>`).join('')}</div><div class="nt">${b.sq.toLocaleString('en-IN')} sq ft, one home per floor${b.sky ? '. Sky Club from ' + CLUB : b.open ? '' : '. Homes not modelled'}</div><div class="gr">${units.filter(u => u.t == tabT).reverse().map(u => `<button data-u="${u.id}" class="${u.sky ? 'sky' : b.open ? '' : 'sh'} ${u == (st.u || lastU) ? 'on' : ''}" aria-label="Level ${u.l}">${u.l}</button>`).join('')}</div>`; }
$('#list').addEventListener('click', e => { const t = e.target.closest('[data-t]'); if (t) { tabT = t.dataset.t; listUp(); } }); listUp();
function toggleList(on) { show('#list', on); $('#pick').setAttribute('aria-expanded', on); } $('#pick').onclick = () => toggleList(!$('#list').classList.contains('on'));
$$('#wx button').forEach(b => b.onclick = () => sky_(b.dataset.w)); $('#t').oninput = e => { hourTo = +e.target.value; idle = 0; $('#kn').style.left = (hourTo - 15.5) / 6.5 * 100 + '%'; };
if (matchMedia('(hover:none)').matches) $('#hintx').textContent = 'Drag to turn, tap a floor';
function nav(i) { $$('.lk').forEach((b, n) => { b.classList.toggle('on', n == i); n == i ? b.setAttribute('aria-current', 'true') : b.removeAttribute('aria-current'); }); }
$('#logo').innerHTML = mark + '<span><b>SAS Crown</b><small>Unofficial 3D concept</small></span>'; $('#tick').innerHTML = [...Array(36)].map((_, i) => `<path d="M37 5v${i % 9 ? 3 : 5}" stroke="#efe9df" stroke-opacity="${i % 9 ? .35 : .7}" transform="rotate(${i * 10} 37 37)"/>`).join('') + '<path d="M37 9l-3 8h6z" fill="#f0b873"/>';
addEventListener('keydown', e => { if ($('#dlg').open || /INPUT|SELECT/.test(e.target.tagName)) return; idle = 0; const k = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[e.key]; if (k) { e.preventDefault(); const s = st.view == 'room' ? -1 : 1; vel.x += -k[0] * .55 * (st.view == 'room' ? 1 : -1) * -s * -1; vel.y += k[1] * .3; } if (e.key == '+' || e.key == '=') zoom(.92); if (e.key == '-') zoom(1.08); if (e.key == 'Escape') { if ($('#list').classList.contains('on')) toggleList(false); else if (st.view == 'room') go({ view: 'floor', room: null }); else go({ view: 'tower', u: null, room: null }); } const n = +e.key; if (n && st.u && plans[st.u.plan][n - 1]) go({ view: 'room', room: plans[st.u.plan][n - 1] }); });
function mood() { }

// ---------- about
const dlg = $('#dlg'); $('#cls').onclick = () => dlg.close(); dlg.addEventListener('pointerdown', e => { if (e.target == dlg) dlg.close(); });

// ---------- drawing: sharp at rest, a little lighter in motion on slow chips
let pr = 1, slow = [], hold = 0, still = 0; const full = () => Math.min(devicePixelRatio || 1, small ? 2 : 2); const minPr = () => Math.min(.62, full());
function size() { R.setPixelRatio(pr); R.setSize(innerWidth, innerHeight, false); if (started) panels(st); } let moveP = 9;
function quality(ms, moving) { if (hold-- > 0) return; still = moving ? 0 : still + 1; const top = full(); let n = pr; if (still > 14) n = Math.min(top, moveP < .7 && ms > 60 ? 1 : top); else if (moving) { slow.push(ms); if (slow.length > 12) { const a = slow.sort((x, y) => x - y)[6]; slow = []; if (a > 25) moveP = Math.max(minPr(), Math.min(moveP, pr) - .16); else if (a < 13) moveP = Math.min(top, moveP + .1); } n = Math.min(top, moveP); } if (Math.abs(n - pr) > .03) nextPr = n; }
let nextPr = 0;
let last = 0, started = false; const lastP = V3(), lastQ = new T.Quaternion();
export function frame(ms, dt) {
  U.time.value = ms / 1000; if (!drag) { idle += dt; if (Math.abs(vel.x) + Math.abs(vel.y) > .002) { turn(vel.x * dt * 1000, vel.y * dt * 1000); const f = Math.exp(-dt * 3.2); vel.x *= f; vel.y *= f; } else if (!calm && idle > 7 && !fl && !walkTo) { if (st.view == 'room') orb.room.yaw += dt * .035 * Math.min(1, (idle - 7) / 2); else if (st.view == 'tower' && !hoverU) orb.tower.th += dt * .018 * Math.min(1, (idle - 7) / 3); } }
  if (zoomTo) { orb.room.fov = damp(orb.room.fov, zoomTo, 5, dt); if (Math.abs(orb.room.fov - zoomTo) < .2) zoomTo = 0; }
  const wc = weather(dt); const h = hour; if (hour != hourTo || wc) { hour = calm ? hourTo : damp(hour, hourTo, 3.4, dt); if (Math.abs(hour - hourTo) < .004) hour = hourTo; clock(); R.shadowMap.needsUpdate = true; } if (Math.abs(hour - envHour) > .22 || (hour == hourTo && hour != envHour)) envMap();
  camera(dt); building(dt); inside(dt); upload(); card(dt); pinsUp(); if (st.view == 'room') { const d = ((orb.room.yaw * 180 / Math.PI % 360) + 360) % 360; $('#deg').textContent = Math.round(d) % 360 + '°'; $('#tick').setAttribute('transform', `rotate(${-d} 37 37)`); }
  wet.update(st.view == 'arrival' && st.spot == 'sky' ? levelY(56) + .15 : 0, cam.position.y < 30 || st.spot == 'sky' && st.view == 'arrival'); grass.visible = !panoOn && cam.position.y < 16; if (grass.visible || U.night.value > .3) post.lamps(yard.lamps, cam.position); if (!panoOn) cars.tick(U.time.value); ppl?.update(dt, op.u, op.furn, panoOn, wx.v.rain > .4); draw();
  const moving = h != hour || fl || walkTo || op.furn % 1 || op.lift % 1 || lastP.distanceToSquared(cam.position) > 1e-6 || Math.abs(lastQ.dot(cam.quaternion)) < .9999999; lastP.copy(cam.position); lastQ.copy(cam.quaternion); return moving;
}
function loop(ms) { requestAnimationFrame(loop); if (!started || window.__hold) return; const d = ms - last; last = ms; if (nextPr) { pr = nextPr; nextPr = 0; R.setPixelRatio(pr); hold = 6; } quality(d, frame(ms, clamp(d / 1000, .001, .05))); }
addEventListener('resize', () => { hold = 4; size(); });

// ---------- preloader: the five blocks rise, then the page clears
const pre = $('#pre'), t0 = performance.now(); $('#pre .bs').innerHTML = bars.map(([x, h], i) => `<i style="height:${h * 2.5}px;animation-delay:${i * .12}s"></i>`).join('');
const pct = setInterval(() => { if (total && $('#pct')) $('#pct').textContent = `Unofficial 3D concept · ${Math.round(done / total * 100)}%`; }, 120);
const reveal = () => setTimeout(() => { clearInterval(pct); pre.classList.add('off'); setTimeout(() => pre.remove(), 1000); panels(st); }, Math.max(0, 1700 - (performance.now() - t0)));

// ---------- start
async function boot() {
  await Promise.all(need); build(); clock(); size(); envMap(); tw.hover(null); R.shadowMap.needsUpdate = true; camera(.01);
  // everything ready before the first click: draw each furnished floor once, small
  R.setRenderTarget(post.rt); await R.compileAsync(scene, cam).catch(() => 0); R.setPixelRatio(.1); for (const p in flats) { flats[p].visible = true; wave.value = 1; flats[p].position.set(0, 100, 30); draw(); flats[p].visible = false; await new Promise(r => setTimeout(r, 16)); } wave.value = 0; pr = full(); if (window.__pr) pr = window.__pr; R.setPixelRatio(pr);
  cur = { ...pose(st) }; cur.p.add(V3(-70, 40, 120)); if (!calm) fl = { p: cur.p.clone(), q: cur.q.clone(), f: cur.f, k: 0, s: 3.4, delay: 0 }, landed = false; started = true; last = performance.now(); frame(last, .016); reveal(); setTimeout(() => { const q = people(R, scene, cam, post, small); q.load().then(() => ppl = q).catch(e => console.warn('people', e)); }, 1200); window.__M = { sky: (k, now) => { sky_(k); if (now) { Object.assign(wx.v, SKYS[k]); wx.env = -1; } clock(); }, wx, get ppl() { return ppl; }, go, st, orb, frame, U, set hour(h) { hourTo = hour = h; clock(); }, units, byId, op, cam, R, get pano() { return panoOn; }, pics, get landed() { return landed; }, settle(n = 40, d = .05) { for (let i = 0; i < n; i++) frame(performance.now(), d); }, panels: () => panels(st), scene, setHover, tw };
  setTimeout(() => { for (const r of ['living', 'family']) fetchRoom(r); }, 5000);
}
document.fonts?.ready; requestAnimationFrame(loop);
boot().catch(e => { console.error(e); const d = document.createElement('div'); d.id = 'err'; d.textContent = 'The 3D view could not start in this browser. Please try a current desktop or phone browser with WebGL 2.'; document.body.append(d); });
