// Cars on the roads and the bridge. They drive on the left, as in India.
import * as T from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { std, boxAt } from './core.js';
export function traffic(paths, small) {
  const body = boxAt(1.8, .78, 4.3, 0, .72, 0), cab = boxAt(1.55, .62, 2.3, 0, 1.38, -.25), p = cab.attributes.position; for (let i = 0; i < p.count; i++) if (p.getY(i) > 1.4) { p.setZ(i, -.25 + (p.getZ(i) + .25) * .66); p.setX(i, p.getX(i) * .86); }
  const g = mergeGeometries([body, cab]); g.computeVertexNormals(); const L = [];
  for (const { p, w, y } of paths) { const c = [0]; for (let i = 1; i < p.length; i++) c.push(c[i - 1] + Math.hypot(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1])); const len = c[c.length - 1], n = Math.round(len / (w > 11 ? 34 : 62)); for (let i = 0; i < n; i++) { const r = () => { const x = Math.sin((L.length + 1) * 12.9898 * (r.k = (r.k || 0) + 1)) * 43758.5453; return x - Math.floor(x); }; const dir = r() < .5 ? 1 : -1; L.push({ p, c, len, y, dir, s: r() * len, v: 8 + r() * 6, o: dir * (w > 11 ? (r() < .5 ? 2.2 : 4.7) : 1.6), k: r() < .16 ? 1 : 0, col: [0xf0f0ee, 0xe6e6e4, 0xb9bcc0, 0x7b7f84, 0x26282b, 0x8d2a22, 0x2a4668, 0xd8d2c4][Math.floor(r() * 8)] }); } }
  const m = std({ color: 0xffffff, roughness: .28, metalness: .35 }, sh => { sh.vertexShader = 'varying vec3 vC;\n' + sh.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nvC=position;'); sh.fragmentShader = 'varying vec3 vC;\n' + sh.fragmentShader.replace('#include <color_fragment>', '#include <color_fragment>\nfloat gz=step(1.12,vC.y)*step(vC.y,1.62);diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.03,.04,.05),gz);if(vC.y<.42)diffuseColor.rgb=vec3(.02);').replace('#include <emissivemap_fragment>', 'float lh=step(.55,vC.y)*step(vC.y,.85)*step(.45,abs(vC.x));totalEmissiveRadiance+=night*lh*(step(2.12,vC.z)*vec3(9.,8.,6.4)+step(vC.z,-2.12)*vec3(5.,.25,.1));'); });
  const im = new T.InstancedMesh(g, m, L.length), Q = new T.Quaternion(), Y = new T.Vector3(0, 1, 0), M = new T.Matrix4(), V = new T.Vector3(), S = new T.Vector3(); im.frustumCulled = false; L.forEach((a, i) => im.setColorAt(i, new T.Color(a.col))); let t0 = null;
  function tick(t) {
    const d = t0 == null ? 0 : Math.min(.2, Math.max(0, t - t0)); t0 = t;
    L.forEach((a, i) => { a.s = (a.s + a.dir * a.v * d + a.len) % a.len; let lo = 0, hi = a.c.length - 1; while (hi - lo > 1) { const m = lo + hi >> 1; a.c[m] <= a.s ? lo = m : hi = m; } const f = (a.s - a.c[lo]) / (a.c[hi] - a.c[lo] || 1), A = a.p[lo], B = a.p[hi], dx = B[0] - A[0], dz = B[1] - A[1], l = Math.hypot(dx, dz) || 1, nx = -dz / l, nz = dx / l; const y = a.y ? A[2] + (B[2] - A[2]) * f : .05;
      // left of travel: with x east and z south, the driver's left is (dz,-dx) turned by direction
      V.set(A[0] + dx * f - nx * a.o, y, A[1] + dz * f - nz * a.o); Q.setFromAxisAngle(Y, Math.atan2(dx * a.dir, dz * a.dir)); S.set(a.k ? 1.25 : 1, a.k ? 2.3 : 1, a.k ? 2.1 : 1); im.setMatrixAt(i, M.compose(V, Q, S)); }); im.instanceMatrix.needsUpdate = true;
  }
  tick(0); return { mesh: im, tick };
}
