// Palms, broad trees and flowers beside the real roads. All shapes and pictures are our own.
// Near the car they have a full shape; far away each tree is two crossed pictures. Every kind is one draw call.
import * as T from 'three';
import { AREA, groundAt } from '../sim/index.js';
import { LEVELS } from '../quality.js';

const STEP = 7; // metres the car moves before we choose again what is near
const seeded = s => () => (s = (s * 16807) % 2147483647) / 2147483647;
// Places in the shared picture: x, y, width, height, in parts of the whole. y counts from the bottom
const BOX = { frond: [0, 0.5, 0.25, 0.5], bark: [0.25, 0.5, 0.125, 0.5], leaves: [0.5, 0.5, 0.5, 0.5], palm: [0, 0, 0.25, 0.5], tree: [0.25, 0, 0.375, 0.5], bloom: [0.625, 0, 0.375, 0.25] };

function picture(pic) {
  return pic(1024, 1024, (c, W) => {
    const rnd = seeded(23), at = (name, f) => { const [x, y, w, h] = BOX[name].map(v => v * W); c.save(); c.beginPath(); c.rect(x, W - y - h, w, h); c.clip(); c.translate(x, W - y - h); f(w, h); c.restore(); };
    const frond = (x, y, L, a, w, tone) => { c.save(); c.translate(x, y); c.rotate(a); c.lineCap = 'round'; for (let i = 0; i < 1; i += w / 5 / L) for (const s of [-1, 1]) { const l = w * Math.sin(Math.PI * (0.12 + 0.86 * i)) ** 0.6; c.strokeStyle = `rgb(${tone * (58 + rnd() * 34)},${tone * (112 + rnd() * 46)},${tone * (44 + rnd() * 20)})`; c.lineWidth = Math.max(1.6, w / 11); c.beginPath(); c.moveTo(0, -L * i); c.lineTo(s * l, -L * i - l * 0.45); c.stroke(); } c.strokeStyle = `rgb(${tone * 120},${tone * 130},${tone * 60})`; c.lineWidth = Math.max(2, w / 18); c.beginPath(); c.moveTo(0, 0); c.lineTo(0, -L); c.stroke(); c.restore(); };
    const leaf = (x, y, r, tone) => { c.fillStyle = `rgb(${tone * (48 + rnd() * 36)},${tone * (98 + rnd() * 44)},${tone * (38 + rnd() * 18)})`; c.beginPath(); c.ellipse(x, y, r, r * 0.55, rnd() * 3.1, 0, 7); c.fill(); };
    at('frond', (w, h) => frond(w / 2, h, h * 0.97, 0, w * 0.42, 1));
    at('bark', (w, h) => { c.fillStyle = '#8d8274'; c.fillRect(0, 0, w, h); for (let y = 0; y < h; y += 13) { c.fillStyle = `rgba(60,48,36,${0.2 + rnd() * 0.25})`; c.fillRect(0, y, w, 4); } });
    at('leaves', (w, h) => { for (let i = 0; i < 900; i++) { const a = rnd() * 6.283, r = Math.sqrt(rnd()) * w * 0.46, x = w / 2 + Math.cos(a) * r, y = h / 2 + Math.sin(a) * r; leaf(x, y, 10 + rnd() * 9, 0.72 + 0.5 * (1 - y / h)); } });
    at('palm', (w, h) => { c.fillStyle = '#857a6c'; c.fillRect(w / 2 - 6, h * 0.24, 12, h * 0.76); for (let i = 0; i < 13; i++) { const a = -1.95 + i * 0.325; frond(w / 2, h * 0.25, w * 0.45, a, 17, 0.8 + 0.25 * Math.cos(a)); } });
    at('tree', (w, h) => { c.fillStyle = '#6e5a46'; c.fillRect(w / 2 - 8, h * 0.6, 16, h * 0.4); for (let i = 0; i < 1000; i++) { const a = rnd() * 6.283, r = Math.sqrt(rnd()), x = w / 2 + Math.cos(a) * r * w * 0.44, y = h * 0.38 + Math.sin(a) * r * h * 0.34; leaf(x, y, 9 + rnd() * 7, 0.68 + 0.5 * (1 - y / h * 1.2)); } });
    at('bloom', (w, h) => { for (let i = 0; i < 150; i++) leaf(w * (0.06 + rnd() * 0.88), h * (0.42 + rnd() * 0.55), 13, 0.9); for (let i = 0; i < 75; i++) { const x = w * (0.08 + rnd() * 0.84), y = h * (0.12 + rnd() * 0.6), r = 7 + rnd() * 6; c.fillStyle = '#fff'; for (let k = 0; k < 5; k++) { c.beginPath(); c.arc(x + Math.cos(k * 1.257) * r * 0.7, y + Math.sin(k * 1.257) * r * 0.7, r * 0.55, 0, 7); c.fill(); } c.fillStyle = '#f2c230'; c.beginPath(); c.arc(x, y, r * 0.4, 0, 7); c.fill(); } });
  });
}

// Collects flat pieces into one shape. Positions are in three.js order (x, up, z)
function shape() {
  const pos = [], nor = [], uv = [], ix = [];
  const quad = (pts, box, n) => { const s = pos.length / 3, [x, y, w, h] = BOX[box]; pts.forEach((p, i) => { pos.push(...p); nor.push(...(Array.isArray(n[0]) ? n[i] : n)); uv.push(x + w * [0.02, 0.98, 0.98, 0.02][i], y + h * [0.01, 0.01, 0.99, 0.99][i]); }); ix.push(s, s + 1, s + 2, s, s + 2, s + 3); return s; };
  const trunk = (h, r0, r1, sides, bend) => { for (let k = 0; k < 2; k++) for (let i = 0; i < sides; i++) { const p = (j, t) => { const a = j / sides * 6.2832, r = r0 + (r1 - r0) * t; return [Math.cos(a) * r + bend * t * t, h * t, Math.sin(a) * r]; }, a = i / sides * 6.2832, b = (i + 1) / sides * 6.2832; quad([p(i + 1, k / 2), p(i, k / 2), p(i, (k + 1) / 2), p(i + 1, (k + 1) / 2)], 'bark', [[Math.cos(b), 0, Math.sin(b)], [Math.cos(a), 0, Math.sin(a)], [Math.cos(a), 0, Math.sin(a)], [Math.cos(b), 0, Math.sin(b)]]); } };
  const done = () => { const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(nor, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2)); g.setIndex(ix); return g; };
  return { pos, uv, quad, trunk, done };
}
function palmNear() {
  const q = shape(), H = 6.6, bend = 0.25; q.trunk(H, 0.2, 0.11, 6, bend);
  for (let i = 0; i < 12; i++) { // each leaf: two pieces that rise, then hang
    const a = i * 2.4, c = Math.cos(a), s = Math.sin(a), up = i < 5 ? 1.15 : i < 9 ? 0.55 : 0.05, L = 2.7, w = 0.62, mid = [L * 0.52, up * 0.8], end = [L * (0.92 - up * 0.08), up * 0.55 - 0.75], [x, y, bw, bh] = BOX.frond, n = [c * 0.35, 0.93, s * 0.35];
    const p = ([r, h], o) => [bend + c * r - s * o, H + h, s * r + c * o], cut = (pts, v0, v1) => { const k = q.quad(pts, 'frond', n); [[0, v0], [1, v0], [1, v1], [0, v1]].forEach(([u, v], j) => { q.uv[(k + j) * 2] = x + bw * u; q.uv[(k + j) * 2 + 1] = y + bh * v; }); };
    cut([p([0, 0], -w), p([0, 0], w), p(mid, w), p(mid, -w)], 0, 0.52); cut([p(mid, -w), p(mid, w), p(end, w), p(end, -w)], 0.52, 1);
  }
  return q.done();
}
function broadNear() {
  const q = shape(), rnd = seeded(77); q.trunk(3.4, 0.24, 0.15, 5, 0.1);
  for (let i = 0; i < 13; i++) { const a = i * 2.4, h = 3 + (i / 12) * 2.9, r = 1.55 * Math.sin(Math.PI * (0.2 + 0.72 * i / 12)), c = [Math.cos(a) * r, h, Math.sin(a) * r], t = rnd() * 3.1, lean = 0.5 + rnd() * 0.9, u = [Math.cos(t), 0, Math.sin(t)], v = [-Math.sin(t) * Math.cos(lean), Math.sin(lean), Math.cos(t) * Math.cos(lean)], k = 1.35, l = Math.hypot(c[0], 1.6, c[2]), n = [c[0] / l, 1.6 / l, c[2] / l]; q.quad([[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([f, g]) => [0, 1, 2].map(j => c[j] + (u[j] * f + v[j] * g) * k)), 'leaves', n); }
  return q.done();
}
function crossed(box, w, h, top) { const q = shape(); for (const [x, z] of [[1, 0], [0, 1]]) q.quad([[-w / 2 * x, 0, -w / 2 * z], [w / 2 * x, 0, w / 2 * z], [w / 2 * x, h, w / 2 * z], [-w / 2 * x, h, -w / 2 * z]], box, [0, 1, 0]); if (top) q.quad([[-w / 2, h * 0.6, w / 2], [w / 2, h * 0.6, w / 2], [w / 2, h * 0.6, -w / 2], [-w / 2, h * 0.6, -w / 2]], box, [0, 1, 0]); return q.done(); } // top: a flat picture for the view from above

export function addPlants({ pic }, group) {
  const { d, head, x0, y0, trees } = AREA, leafy = new T.MeshLambertMaterial({ map: picture(pic), alphaTest: 0.42, side: T.DoubleSide }), M = new T.Matrix4(), Q = new T.Quaternion(), UP = new T.Vector3(0, 1, 0), P = new T.Vector3(), Z = new T.Vector3(), tint = new T.Color();
  // Leaves let light through, so both sides are lit the same way
  leafy.onBeforeCompile = s => { s.fragmentShader = s.fragmentShader.replace('#include <normal_fragment_begin>', '#include <normal_fragment_begin>\nnormal = normalize(vNormal);'); };
  const kind = (g, n, shade) => { const q = new T.InstancedMesh(g, leafy, Math.max(1, n)); q.count = 0; q.frustumCulled = false; q.castShadow = shade; q.setColorAt(0, tint.set(0xffffff)); q.instanceMatrix.setUsage(T.DynamicDrawUsage); q.instanceColor.setUsage(T.DynamicDrawUsage); group.add(q); return q; };
  const count = [0, 1].map(k => trees.filter(t => t.kind === k).length), palm = palmNear(), broad = broadNear(), near = [palm, broad].map((g, i) => kind(g, count[i], false)), close = [palm, broad].map((g, i) => kind(g, count[i], true)), far = [kind(crossed('palm', 5.6, 8.1), trees.length, false), kind(crossed('tree', 4.7, 6.6), trees.length, false)];
  const put = (q, x, y, z, a, s, c) => { if (q.count >= q.instanceMatrix.count) return false; q.setMatrixAt(q.count, M.compose(P.set(x, z, -y), Q.setFromAxisAngle(UP, a), Z.setScalar(s))); q.setColorAt(q.count++, c); return true; };
  const all = trees.map((t, i) => ({ ...t, z: groundAt(t.x, t.y) - 0.12, a: i * 1.7, c: new T.Color().setHSL(0.18 + (i * 7 % 10) / 90, 0.25, 0.74 + (i * 3 % 10) / 45) }));

  // Flowers stand on the bed surfaces, about one plant for every half square metre
  const v = d.bedV, ix = d.bedI, rnd = seeded(5), plants = [], S = [0xffffff, 0xff6a5a, 0xff9ac4, 0xffd34a, 0xf2f0ff, 0xe2559a].map(c => new T.Color(c)); let owed = 0;
  for (let i = 0; i < ix.length; i += 3) { const [a, b, c] = [0, 1, 2].map(k => [v[ix[i + k] * 2] / head.step + x0, v[ix[i + k] * 2 + 1] / head.step + y0]); owed += Math.abs((b[0] - a[0]) * (c[1] - a[1]) - (c[0] - a[0]) * (b[1] - a[1])); for (; owed > 1; owed--) { let f = rnd(), g = rnd(); if (f + g > 1) { f = 1 - f; g = 1 - g; } const x = a[0] + (b[0] - a[0]) * f + (c[0] - a[0]) * g, y = a[1] + (b[1] - a[1]) * f + (c[1] - a[1]) * g; plants.push({ x, y, z: groundAt(x, y) + 0.06, a: rnd() * 3, s: 0.75 + rnd() * 0.5, c: S[Math.floor((Math.sin(x * 0.21) + Math.cos(y * 0.17) + 2 + rnd() * 0.8) * 1.24) % S.length] }); } }
  const flowers = kind(crossed('bloom', 0.95, 0.42, true), plants.length, false); flowers.layers.set(1); // not in the mirrors

  let lx = 1e9, ly = 1e9, reach = LEVELS.medium;
  return { reach(level) { reach = level; lx = 1e9; }, follow(x, y) { // choose what is near, only after the car has moved a little
    if (Math.hypot(x - lx, y - ly) < STEP) return; lx = x; ly = y; for (const q of [...close, ...near, ...far, flowers]) q.count = 0;
    for (const t of all) { const l = Math.hypot(t.x - x, t.y - y), to = l < reach.shade ? close : l < reach.trees ? near : far; if (!put(to[t.kind], t.x, t.y, t.z, t.a, t.size, t.c)) put(far[t.kind], t.x, t.y, t.z, t.a, t.size, t.c); }
    for (const f of plants) if (Math.abs(f.x - x) < reach.flowers && Math.abs(f.y - y) < reach.flowers) put(flowers, f.x, f.y, f.z, f.a, f.s, f.c);
    for (const q of [...close, ...near, ...far, flowers]) { q.instanceMatrix.needsUpdate = q.instanceColor.needsUpdate = true; q.visible = q.count > 0; }
  } };
}
