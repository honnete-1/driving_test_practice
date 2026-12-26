// Small tools for building shapes by hand and joining many small parts into one, so the phone draws them in one go.
import * as T from 'three';

const A = new T.Vector3(), B = new T.Vector3(), N = new T.Vector3(), M3 = new T.Matrix3(), K = new T.Color();

// Collects coloured surfaces. Every surface knows which side is 'out', so nothing ends up inside out
export function shell() {
  const pos = [], nor = [], col = [], uv = [], ix = [];
  // Adds a ready-made three.js shape, moved by a matrix
  function add(g, colour, m = new T.Matrix4()) {
    const s = pos.length / 3, p = g.attributes.position, n = g.attributes.normal, u = g.attributes.uv, flip = m.determinant() < 0; M3.getNormalMatrix(m); K.set(colour);
    for (let i = 0; i < p.count; i++) { A.fromBufferAttribute(p, i).applyMatrix4(m); B.fromBufferAttribute(n, i).applyMatrix3(M3).normalize(); pos.push(A.x, A.y, A.z); nor.push(B.x, B.y, B.z); col.push(K.r, K.g, K.b); uv.push(u ? u.getX(i) : 0, u ? u.getY(i) : 0); }
    const q = g.index ? g.index.array : Array.from({ length: p.count }, (_, i) => i); for (let i = 0; i < q.length; i += 3) ix.push(s + q[i], s + q[i + (flip ? 2 : 1)], s + q[i + (flip ? 1 : 2)]);
  }
  // A curved sheet: f(u, v) gives a point for u and v from 0 to 1. from: a point the sheet looks away from, or towards when inward is true
  function sheet(f, nu, nv, colour, { from = [1.25, 0.7, 0], inward = false, box = null } = {}) {
    const g = new T.BufferGeometry(), p = [], t = [], q = []; for (let i = 0; i <= nu; i++) for (let j = 0; j <= nv; j++) { p.push(...f(i / nu, j / nv)); t.push(box ? box[0] + (box[2] - box[0]) * i / nu : i / nu, box ? box[1] + (box[3] - box[1]) * j / nv : j / nv); if (i < nu && j < nv) { const a = i * (nv + 1) + j, b = a + nv + 1; q.push(a, b, a + 1, b, b + 1, a + 1); } }
    g.setAttribute('position', new T.Float32BufferAttribute(p, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(t, 2)); g.setIndex(q); g.computeVertexNormals();
    let side = 0; const n = g.attributes.normal; for (let i = 0; i < n.count; i++) side += n.getX(i) * (p[i * 3] - from[0]) + n.getY(i) * (p[i * 3 + 1] - from[1]) + n.getZ(i) * (p[i * 3 + 2] - from[2]);
    if (side < 0 !== inward) { for (let i = 0; i < q.length; i += 3) [q[i + 1], q[i + 2]] = [q[i + 2], q[i + 1]]; g.setIndex(q); g.computeVertexNormals(); }
    add(g, colour); g.dispose();
  }
  const geometry = () => { const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(nor, 3)); g.setAttribute('color', new T.Float32BufferAttribute(col, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2)); g.setIndex(ix); g.computeBoundingSphere(); return g; };
  return { add, sheet, geometry };
}
// A box with soft edges
export function pad(w, h, d, r = 0.03) {
  const g = new T.BoxGeometry(w, h, d, 3, 3, 3), p = g.attributes.position, n = g.attributes.normal, H = [w / 2, h / 2, d / 2]; r = Math.min(r, ...H);
  for (let i = 0; i < p.count; i++) { A.fromBufferAttribute(p, i); const q = A.toArray().map((v, k) => { const t = v / H[k]; return Math.sign(t) * (Math.abs(t) > 0.9 ? H[k] : H[k] - r); }), c = q.map((v, k) => T.MathUtils.clamp(v, -(H[k] - r), H[k] - r)); N.set(q[0] - c[0], q[1] - c[1], q[2] - c[2]); if (N.lengthSq() < 1e-9) continue; N.normalize(); p.setXYZ(i, c[0] + N.x * r, c[1] + N.y * r, c[2] + N.z * r); n.setXYZ(i, N.x, N.y, N.z); }
  return g;
}
export const place = (x, y, z, rx = 0, ry = 0, rz = 0, s = 1) => new T.Matrix4().compose(new T.Vector3(x, y, z), new T.Quaternion().setFromEuler(new T.Euler(rx, ry, rz)), Array.isArray(s) ? new T.Vector3(...s) : new T.Vector3(s, s, s));
// Joins every plain coloured part of a group into one shape. Parts that must move on their own are listed in keep
export function join(group, keep = []) {
  const out = shell(), gone = [], back = new T.Matrix4(); let shade = false; group.updateMatrixWorld(true); back.copy(group.matrixWorld).invert();
  group.traverse(o => { if (!o.isMesh || o.isInstancedMesh || o.material.map || o.material.transparent) return; for (let p = o; p && p !== group; p = p.parent) if (keep.includes(p)) return; out.add(o.geometry, o.material.color, new T.Matrix4().multiplyMatrices(back, o.matrixWorld)); shade ||= o.castShadow; gone.push(o); });
  for (const o of gone) { o.removeFromParent(); o.geometry.dispose(); }
  const m = new T.Mesh(out.geometry(), new T.MeshLambertMaterial({ vertexColors: true })); m.castShadow = shade; group.add(m); return m;
}
