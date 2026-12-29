// Royal palms, broad trees, flat-topped acacias, tall slim trees and flowers. All shapes and pictures are our own.
// Near the car they have a full shape; far away each tree is two crossed pictures. Every kind is one draw call.
import * as T from 'three';
import { AREA, groundAt } from '../sim/index.js';
import { LEVELS } from '../quality.js';
import { WIND } from './grass.js';

const STEP = 7; // metres the car moves before we choose again what is near
const seeded = s => () => (s = (s * 16807) % 2147483647) / 2147483647;
// Places in the shared picture: x, y, width, height, in parts of the whole. y counts from the bottom
const BOX = { frond: [0, 0.5, 0.25, 0.5], bark: [0.25, 0.5, 0.0625, 0.5], shaft: [0.3125, 0.5, 0.0625, 0.5], slim: [0.375, 0.5, 0.125, 0.5], flat: [0.625, 0.25, 0.375, 0.25], leaves: [0.5, 0.5, 0.5, 0.5], palm: [0, 0, 0.25, 0.5], tree: [0.25, 0, 0.375, 0.5], bloom: [0.625, 0, 0.1875, 0.25], blade: [0.8125, 0, 0.1875, 0.25] };

function picture(pic) {
  return pic(1024, 1024, (c, W) => {
    const rnd = seeded(23), at = (name, f) => { const [x, y, w, h] = BOX[name].map(v => v * W); c.save(); c.beginPath(); c.rect(x, W - y - h, w, h); c.clip(); c.translate(x, W - y - h); f(w, h); c.restore(); };
    const frond = (x, y, L, a, w, tone) => { c.save(); c.translate(x, y); c.rotate(a); c.lineCap = 'round'; for (let i = 0; i < 1; i += w / 5 / L) for (const s of [-1, 1]) { const l = w * Math.sin(Math.PI * (0.12 + 0.86 * i)) ** 0.6; c.strokeStyle = `rgb(${tone * (58 + rnd() * 34)},${tone * (112 + rnd() * 46)},${tone * (44 + rnd() * 20)})`; c.lineWidth = Math.max(1.6, w / 11); c.beginPath(); c.moveTo(0, -L * i); c.lineTo(s * l, -L * i - l * 0.45); c.stroke(); } c.strokeStyle = `rgb(${tone * 120},${tone * 130},${tone * 60})`; c.lineWidth = Math.max(2, w / 18); c.beginPath(); c.moveTo(0, 0); c.lineTo(0, -L); c.stroke(); c.restore(); };
    const leaf = (x, y, r, tone) => { const g = tone * (88 + rnd() * 50); c.fillStyle = `rgb(${g * (0.52 + rnd() * 0.2)},${g},${g * (0.32 + rnd() * 0.14)})`; c.beginPath(); c.ellipse(x, y, r, r * 0.55, rnd() * 3.1, 0, 7); c.fill(); };
    at('frond', (w, h) => frond(w / 2, h, h * 0.97, 0, w * 0.42, 1));
    at('bark', (w, h) => { c.fillStyle = '#8d8274'; c.fillRect(0, 0, w, h); for (let y = 0; y < h; y += 13) { c.fillStyle = `rgba(60,48,36,${0.2 + rnd() * 0.25})`; c.fillRect(0, y, w, 4); } });
    at('shaft', (w, h) => { c.fillStyle = '#cbc4b6'; c.fillRect(0, 0, w, h); for (let y = 0; y < h; y += 17) { c.fillStyle = `rgba(90,80,66,${0.12 + rnd() * 0.2})`; c.fillRect(0, y, w, 4); } const g = c.createLinearGradient(0, 0, w, 0); g.addColorStop(0, '#5f8f3d'); g.addColorStop(0.5, '#86b45a'); g.addColorStop(1, '#5a873a'); c.fillStyle = g; c.fillRect(0, 0, w, h * 0.2); }); // the smooth green neck of a royal palm
    at('slim', (w, h) => { c.fillStyle = '#5f4f40'; c.fillRect(w / 2 - 5, h * 0.8, 10, h * 0.2); for (let i = 0; i < 1500; i++) { const t = rnd() ** 0.8, y = h * (0.02 + 0.88 * t), r = w * (0.05 + 0.4 * t ** 0.75) * (0.75 + 0.25 * Math.sin(y * 0.16)); leaf(w / 2 + (rnd() * 2 - 1) * r, y, 5 + rnd() * 5, 0.5 + 0.26 * rnd()); } });
    at('flat', (w, h) => { c.strokeStyle = '#6a5846'; c.lineCap = 'round'; for (const [x, k] of [[0, 9], [-0.28, 6], [0.28, 6], [-0.13, 5], [0.15, 5]]) { c.lineWidth = k; c.beginPath(); c.moveTo(w / 2, h * (x ? 0.72 : 1)); c.quadraticCurveTo(w * (0.5 + x * 0.3), h * 0.55, w * (0.5 + x), h * 0.3); c.stroke(); } for (let i = 0; i < 950; i++) { const a = rnd() * 6.283, r = Math.sqrt(rnd()), x = Math.cos(a) * r, y = Math.sin(a) * r; leaf(w * (0.5 + x * 0.47), h * (0.25 + y * 0.2 - 0.05 * (1 - x * x)), 5 + rnd() * 6, 0.72 + 0.4 * (0.5 - y / 2)); } });
    at('leaves', (w, h) => { for (let i = 0; i < 1300; i++) { const a = rnd() * 6.283, r = Math.sqrt(rnd()) * w * 0.47 * (0.76 + 0.16 * Math.sin(a * 5 + 1) + 0.08 * Math.sin(a * 11)), x = w / 2 + Math.cos(a) * r, y = h / 2 + Math.sin(a) * r; leaf(x, y, 7 + rnd() * 6, (0.55 + 0.55 * i / 1300) * (0.85 + 0.35 * (1 - y / h))); } });
    at('palm', (w, h) => { c.fillStyle = '#c3bbab'; c.fillRect(w / 2 - 8, h * 0.24, 16, h * 0.76); c.fillStyle = '#7fae55'; c.fillRect(w / 2 - 6, h * 0.24, 12, h * 0.14); for (let i = 0; i < 13; i++) { const a = -1.95 + i * 0.325; frond(w / 2, h * 0.25, w * 0.45, a, 17, 0.8 + 0.25 * Math.cos(a)); } });
    at('tree', (w, h) => { c.fillStyle = '#6e5a46'; c.fillRect(w / 2 - 8, h * 0.6, 16, h * 0.4); for (let i = 0; i < 1000; i++) { const a = rnd() * 6.283, r = Math.sqrt(rnd()), x = w / 2 + Math.cos(a) * r * w * 0.44, y = h * 0.38 + Math.sin(a) * r * h * 0.34; leaf(x, y, 9 + rnd() * 7, 0.68 + 0.5 * (1 - y / h * 1.2)); } });
    at('bloom', (w, h) => { for (let i = 0; i < 130; i++) leaf(w * (0.08 + rnd() * 0.84), h * (0.42 + rnd() * 0.55), 9, 0.85); for (let i = 0; i < 60; i++) { const x = w * (0.09 + rnd() * 0.82), y = h * (0.12 + rnd() * 0.6), r = 4 + rnd() * 3.5; c.fillStyle = '#fff'; for (let k = 0; k < 5; k++) { c.beginPath(); c.arc(x + Math.cos(k * 1.257) * r * 0.7, y + Math.sin(k * 1.257) * r * 0.7, r * 0.55, 0, 7); c.fill(); } c.fillStyle = '#f2c230'; c.beginPath(); c.arc(x, y, r * 0.4, 0, 7); c.fill(); } });
    // A clump of long hanging leaves, as in Kigali's medians
    at('blade', (w, h) => { c.lineCap = 'round'; for (let i = 0; i < 74; i++) { const a = (rnd() * 2 - 1) * 1.2, L = h * (0.62 + rnd() * 0.34), t = i / 74, x = w / 2 + (rnd() - 0.5) * w * 0.16, ex = x + Math.sin(a) * L * 0.62, droop = Math.abs(a) * h * 0.34, v = 0.5 + 0.62 * t; c.strokeStyle = `rgb(${v * (84 + rnd() * 30)},${v * (142 + rnd() * 36)},${v * (60 + rnd() * 20)})`; for (const [k, q] of [[7, 0.62], [4, 1]]) { c.lineWidth = k; c.beginPath(); c.moveTo(x, h); const mx = x + Math.sin(a) * L * 0.3, my = h - L * 1.02, n = 9; for (let j = 1; j <= n * q; j++) { const u = j / n; c.lineTo((1 - u) ** 2 * x + 2 * u * (1 - u) * mx + u * u * ex, (1 - u) ** 2 * h + 2 * u * (1 - u) * my + u * u * (h - L * 0.72 + droop)); } c.stroke(); } } });
  });
}

// Collects flat pieces into one shape. Positions are in three.js order (x, up, z)
function shape() {
  const pos = [], nor = [], uv = [], ix = [], bark = []; let deep = null;
  const quad = (pts, box, n) => { const s = pos.length / 3, [x, y, w, h] = BOX[box]; pts.forEach((p, i) => { pos.push(...p); bark.push(box === 'bark'); nor.push(...(Array.isArray(n[0]) ? n[i] : n)); uv.push(x + w * [0.02, 0.98, 0.98, 0.02][i], y + h * [0.01, 0.01, 0.99, 0.99][i]); }); ix.push(s, s + 1, s + 2, s, s + 2, s + 3); return s; };
  // One bunch of leaves around a middle point c, turned to look along n and rolled by t. wide and high in metres
  const bunch = (c, n, t, wide, high, box = 'leaves') => { const l = Math.hypot(...n), f = n.map(v => v / l), h = Math.hypot(f[0], f[2]) || 1, u = [-f[2] / h, 0, f[0] / h], v = [-f[1] * f[0] / h, h, -f[1] * f[2] / h], C = Math.cos(t), S = Math.sin(t); quad([[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([a, b]) => { const p = a * C - b * S, q = a * S + b * C; return [0, 1, 2].map(j => c[j] + (u[j] * p * wide + v[j] * q * high)); }), box, [c[0] * 0.25 + f[0] * 0.4, 0.8, c[2] * 0.25 + f[2] * 0.4]); };
  const trunk = (h, r0, r1, sides, bend, box = 'bark') => { for (let k = 0; k < 2; k++) for (let i = 0; i < sides; i++) { const p = (j, t) => { const a = j / sides * 6.2832, r = r0 + (r1 - r0) * t; return [Math.cos(a) * r + bend * t * t, h * t, Math.sin(a) * r]; }, a = i / sides * 6.2832, b = (i + 1) / sides * 6.2832; quad([p(i + 1, k / 2), p(i, k / 2), p(i, (k + 1) / 2), p(i + 1, (k + 1) / 2)], box, [[Math.cos(b), 0, Math.sin(b)], [Math.cos(a), 0, Math.sin(a)], [Math.cos(a), 0, Math.sin(a)], [Math.cos(b), 0, Math.sin(b)]]); } };
  // Leaves low down and close to the trunk get less light
  const shaded = (from, to, dark) => { deep = [from, to, dark]; };
  const done = () => { const g = new T.BufferGeometry(), c = []; for (let i = 0; i < pos.length; i += 3) { let v = 1; if (deep) { const [a, b, dark] = deep, k = Math.min(1, Math.max(0, (pos[i + 1] - a) / (b - a))); v = bark[i / 3] ? 0.55 : dark + (1.12 - dark) * k; } c.push(v, v, v); } g.setAttribute('color', new T.Float32BufferAttribute(c, 3)); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(nor, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2)); g.setIndex(ix); return g; };
  return { pos, uv, quad, trunk, bunch, shaded, done };
}
function palmNear() {
  const q = shape(), H = 7.2, bend = 0.12, n0 = 8; { const uv = q.uv; q.trunk(H, 0.36, 0.17, n0, bend, 'shaft'); const [, y, , h] = BOX.shaft; for (let k = 0; k < 2; k++) for (let i = 0; i < n0 * 4; i++) { const j = (k * n0 * 4 + i) * 2 + 1; uv[j] = y + h * ((uv[j] - y) / h + k) / 2; } } // one picture along the whole trunk
  for (let i = 0; i < 17; i++) { // each leaf: two pieces that rise, then hang
    const a = i * 2.4, c = Math.cos(a), s = Math.sin(a), up = i < 5 ? 1.2 : i < 11 ? 0.6 : 0, L = 2.6 + (i % 3) * 0.2, w = 0.62, mid = [L * 0.52, up * 0.8], end = [L * (0.92 - up * 0.08), up * 0.55 - 0.75], [x, y, bw, bh] = BOX.frond, n = [c * 0.35, 0.93, s * 0.35];
    const p = ([r, h], o) => [bend + c * r - s * o, H + h, s * r + c * o], cut = (pts, v0, v1) => { const k = q.quad(pts, 'frond', n); [[0, v0], [1, v0], [1, v1], [0, v1]].forEach(([u, v], j) => { q.uv[(k + j) * 2] = x + bw * u; q.uv[(k + j) * 2 + 1] = y + bh * v; }); };
    cut([p([0, 0], -w), p([0, 0], w), p(mid, w), p(mid, -w)], 0, 0.52); cut([p(mid, -w), p(mid, w), p(end, w), p(end, -w)], 0.52, 1);
  }
  return q.done();
}
// A limb from one point to another, seen from two sides
function limb(q, a, b, w) { const l = Math.hypot(b[0] - a[0], b[2] - a[2]) || 1, s = [-(b[2] - a[2]) / l * w, 0, (b[0] - a[0]) / l * w]; q.quad([a.map((v, i) => v + s[i]), a.map((v, i) => v - s[i]), b.map((v, i) => v - s[i] * 0.5), b.map((v, i) => v + s[i] * 0.5)], 'bark', [0, 1, 0]); q.quad([[a[0], a[1] - w, a[2]], [a[0], a[1] + w, a[2]], [b[0], b[1] + w * 0.5, b[2]], [b[0], b[1] - w * 0.5, b[2]]], 'bark', [s[0] / w, 0.5, s[2] / w]); }
// Broad tree: limbs that carry five heaps of leaves around one at the top
function broadNear() {
  const q = shape(), rnd = seeded(77); q.trunk(2.5, 0.27, 0.19, 7, 0.08);
  const heaps = [[0, 5.75, 0, 1.45]]; for (let i = 0; i < 6; i++) { const a = i * 1.047 + rnd() * 0.5, r = 1.35 + rnd() * 0.5; heaps.push([Math.cos(a) * r, 3.75 + rnd() * 1.35, Math.sin(a) * r, 1.05 + rnd() * 0.3]); }
  for (const [x, y, z, R] of heaps) { limb(q, [0.08, 2.35, 0], [x * 0.85, y - 0.3, z * 0.85], 0.075); for (let i = 0; i < 7; i++) { const a = i * 2.4 + x, up = 1 - 2 * (i + 0.5) / 7, s = Math.sqrt(1 - up * up), n = [Math.cos(a) * s, up * 0.8 + 0.2, Math.sin(a) * s]; q.bunch([x + n[0] * R * 0.62, y + n[1] * R * 0.55, z + n[2] * R * 0.62], n, rnd() * 6.28, R * 0.92, R * 0.86); } }
  q.shaded(2.3, 6.6, 0.42); return q.done();
}
// Flat-topped acacia, as in the car park: a thin trunk that forks, and leaves in a wide low layer
function acaciaNear() {
  const q = shape(), rnd = seeded(58); q.trunk(2.3, 0.17, 0.12, 6, 0.1);
  for (let i = 0; i < 6; i++) { const a = i * 1.047 + 0.4; limb(q, [0.1, 2.15, 0], [Math.cos(a) * 1.9, 4.55, Math.sin(a) * 1.9], 0.055); }
  for (let i = 0; i < 30; i++) { const r = 2.75 * Math.sqrt((i + 0.5) / 30), a = i * 2.4, c = [Math.cos(a) * r, 5 - 0.1 * r * r + rnd() * 0.25, Math.sin(a) * r], out = 0.35 + r * 0.35; q.bunch(c, [Math.cos(a + rnd()) * out, 0.75, Math.sin(a + rnd()) * out], (rnd() - 0.5) * 0.5, 1.02, 0.62); }
  q.shaded(3.6, 5.2, 0.5); return q.done();
}
// A round bush, wider than high
function bushNear() {
  const q = shape(), rnd = seeded(91); for (let i = 0; i < 9; i++) { const a = i * 2.4, up = 0.1 + 0.9 * i / 8, s = Math.sqrt(1 - up * up * 0.9), n = [Math.cos(a) * s, up, Math.sin(a) * s]; q.bunch([n[0] * 0.5, 0.42 + n[1] * 0.3, n[2] * 0.5], [n[0], n[1] + 0.25, n[2]], rnd() * 6.28, 0.6, 0.5); }
  q.shaded(0, 1.05, 0.4); return q.done();
}
// Tall and slim, like the cypress and grevillea trees on the hills
function slimNear() {
  const q = shape(), rnd = seeded(33); q.trunk(1.6, 0.16, 0.13, 5, 0);
  for (let i = 0; i < 16; i++) { const a = i * 2.4, k = i / 15, r = 0.75 * (1 - k * 0.8); q.bunch([Math.cos(a) * r, 1.7 + k * 6.6, Math.sin(a) * r], [Math.cos(a), 0.35, Math.sin(a)], rnd() * 6.28, 0.95 - 0.55 * k, 1.05 - 0.4 * k); }
  for (let i = 0; i < 3; i++) { const a = i * 1.047, c = Math.cos(a) * 1.5, s = Math.sin(a) * 1.5; q.quad([[-c, 0, -s], [c, 0, s], [c, 9.4, s], [-c, 9.4, -s]], 'slim', [[-c * 0.5, 0.6, -s * 0.5], [c * 0.5, 0.6, s * 0.5], [c * 0.3, 0.9, s * 0.3], [-c * 0.3, 0.9, -s * 0.3]]); }
  q.shaded(0.8, 8, 0.55); return q.done();
}
function crossed(box, w, h, top) { const q = shape(); for (const [x, z] of [[1, 0], [0, 1]]) q.quad([[-w / 2 * x, 0, -w / 2 * z], [w / 2 * x, 0, w / 2 * z], [w / 2 * x, h, w / 2 * z], [-w / 2 * x, h, -w / 2 * z]], box, [0, 1, 0]); if (top) q.quad([[-w / 2, h * 0.6, w / 2], [w / 2, h * 0.6, w / 2], [w / 2, h * 0.6, -w / 2], [-w / 2, h * 0.6, -w / 2]], box, [0, 1, 0]); return q.done(); } // top: a flat picture for the view from above

// Three upright pictures through one middle, so the clump is round from every side
function tuft() { const q = shape(), w = 0.62, h = 0.78; for (let i = 0; i < 3; i++) { const a = i * 1.047, x = Math.cos(a) * w, z = Math.sin(a) * w; q.quad([[-x, 0, -z], [x, 0, z], [x, h, z], [-x, h, -z]], 'blade', [[0, 0.8, 0], [0, 0.8, 0], [x, 1, z], [-x, 1, -z]]); } return q.done(); }

let looks = null; // the pictures and shapes, shared by the yard and the real area
export function forest({ pic }, group, trees, ground = groundAt) {
  if (!looks) looks = { leafy: new T.MeshLambertMaterial({ map: picture(pic), alphaTest: 0.36, alphaToCoverage: true, vertexColors: true, side: T.DoubleSide, userData: { keep: true } }), shadeM: new T.MeshBasicMaterial({ map: pic(64, 64, (c, W) => { const g = c.createRadialGradient(W / 2, W / 2, 2, W / 2, W / 2, W / 2); g.addColorStop(0, 'rgba(8,14,10,.62)'); g.addColorStop(0.55, 'rgba(8,14,10,.4)'); g.addColorStop(1, 'rgba(8,14,10,0)'); c.fillStyle = g; c.fillRect(0, 0, W, W); }), transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -1.5, polygonOffsetUnits: -20, userData: { keep: true } }), near: [palmNear(), broadNear(), acaciaNear(), slimNear(), bushNear()], far: [crossed('palm', 5.6, 8.9), crossed('tree', 4.7, 6.6), crossed('flat', 6.8, 5.5), crossed('slim', 3, 9.4), crossed('leaves', 1.6, 1.1)] };
  const { leafy } = looks, M = new T.Matrix4(), Q = new T.Quaternion(), UP = new T.Vector3(0, 1, 0), P = new T.Vector3(), Z = new T.Vector3(), tint = new T.Color();
  // Leaves let light through, so both sides are lit the same way. A bunch seen exactly from its side would be a thin line, so it fades out. The crown moves a little in the wind
  leafy.onBeforeCompile = s => {
    s.uniforms.wind = WIND; s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nuniform float wind;').replace('#include <begin_vertex>', '#include <begin_vertex>\n#ifdef USE_INSTANCING\n{ float sway = 0.006 * position.y * position.y * min(1.0, 3.0 / max(position.y, 1.0)); transformed.x += sway * sin(wind * 0.9 + instanceMatrix[3].x * 0.13 + position.y * 0.5 + position.z); transformed.z += sway * sin(wind * 1.1 + instanceMatrix[3].z * 0.11 + position.x); }\n#endif');
    s.fragmentShader = s.fragmentShader.replace('#include <normal_fragment_begin>', '#include <normal_fragment_begin>\nnormal = normalize(vNormal);').replace('#include <alphatest_fragment>', '{ vec3 flatN = normalize(cross(dFdx(vViewPosition), dFdy(vViewPosition))); float away = length(vViewPosition); if (away < 160.0) diffuseColor.a *= smoothstep(0.05, 0.3, abs(dot(flatN, vViewPosition / away))); }\n#include <alphatest_fragment>');
  };
  const kind = (g, n, shade) => { const q = new T.InstancedMesh(g, leafy, Math.max(1, n)); q.count = 0; q.frustumCulled = false; q.castShadow = shade; q.setColorAt(0, tint.set(0xffffff)); q.instanceMatrix.setUsage(T.DynamicDrawUsage); q.instanceColor.setUsage(T.DynamicDrawUsage); group.add(q); return q; };
  const count = [0, 1, 2, 3, 4].map(k => trees.filter(t => t.kind === k).length), near = looks.near.map((g, i) => kind(g, count[i], false)), close = looks.near.map((g, i) => kind(g, count[i], true)), far = looks.far.map((g, i) => kind(g, count[i], false));
  const put = (q, x, y, z, a, s, c) => { if (q.count >= q.instanceMatrix.count) return false; q.setMatrixAt(q.count, M.compose(P.set(x, z, -y), Q.setFromAxisAngle(UP, a), Z.setScalar(s))); q.setColorAt(q.count++, c); return true; };
  const all = trees.map((t, i) => ({ ...t, z: ground(t.x, t.y) - 0.12, a: i * 1.7, c: new T.Color().setHSL(0.18 + (i * 7 % 10) / 90, 0.25, 0.74 + (i * 3 % 10) / 45) }));

  // Soft dark ground under each crown near the car, lying on the slope
  const under = new T.InstancedMesh(new T.PlaneGeometry(1, 1).rotateX(-Math.PI / 2), looks.shadeM, Math.max(1, Math.min(trees.length, 700))), E = new T.Euler(), WIDE = [2.6, 5.4, 6.6, 3, 1.9]; under.count = 0; under.frustumCulled = false; under.renderOrder = -24; under.layers.set(1); group.add(under);
  const shadow = t => { if (under.count >= under.instanceMatrix.count) return; const w = WIDE[t.kind] * t.size, e = 1.5, dx = (ground(t.x + e, t.y) - ground(t.x - e, t.y)) / (2 * e), dy = (ground(t.x, t.y + e) - ground(t.x, t.y - e)) / (2 * e); under.setMatrixAt(under.count++, M.compose(P.set(t.x, t.z + 0.2, -t.y), Q.setFromEuler(E.set(Math.atan(dy), 0, Math.atan(dx))), Z.set(w, 1, w))); };

  let lx = 1e9, ly = 1e9, reach = LEVELS.medium;
  return { kind, put, reach(level) { reach = level; lx = 1e9; }, follow(x, y) { // choose what is near, only after the car has moved a little
    if (Math.hypot(x - lx, y - ly) < STEP) return false; lx = x; ly = y; const sets = [...close, ...near, ...far]; under.count = 0; for (const q of sets) q.count = 0;
    for (const t of all) { const l = Math.hypot(t.x - x, t.y - y); if (l > (t.kind === 4 ? reach.trees * 2.2 : reach.far)) continue; if (l < reach.trees * 1.7) shadow(t); put((l < reach.shade ? close : l < reach.trees ? near : far)[t.kind], t.x, t.y, t.z, t.a, t.size, t.c); }
    for (const q of sets) { q.instanceMatrix.needsUpdate = q.instanceColor.needsUpdate = true; q.visible = q.count > 0; } under.instanceMatrix.needsUpdate = true; under.visible = under.count > 0; return true;
  } };
}
// More green where the map shows nothing: bushes on wild grass, and small woods well away from roads and houses. Their places are ours
function wilds(kindAt) {
  const { x0, y0, size, trees } = AREA, rnd = seeded(83), out = [], taken = new Set(trees.map(t => Math.floor(t.x / 5) + ',' + Math.floor(t.y / 5))), clear = (x, y, r) => { for (let i = 0; i < 8; i++) if (kindAt(x + Math.cos(i * 0.785) * r, y + Math.sin(i * 0.785) * r) !== 2) return false; return true; };
  for (let y = y0 + 6; y < y0 + size - 6; y += 10) for (let x = x0 + 6; x < x0 + size - 6; x += 10) {
    const a = x + rnd() * 9, b = y + rnd() * 9, r = rnd(), s = rnd(), k = rnd(), thick = 0.5 + 0.5 * Math.sin(a * 0.024 + 1) * Math.cos(b * 0.021 + 2); if (kindAt(a, b) !== 2 || taken.has(Math.floor(a / 5) + ',' + Math.floor(b / 5))) continue;
    if (r < 0.62 * thick && clear(a, b, 9)) out.push({ x: a, y: b, kind: k < 0.5 ? 1 : k < 0.72 ? 3 : k < 0.86 ? 2 : 4, size: 0.85 + s * 0.6 }); else if (r < 0.62 && clear(a, b, 1.3)) out.push({ x: a, y: b, kind: 4, size: 0.7 + s * 0.8 });
  }
  return out;
}

export function addPlants(kit, group, kindAt) {
  const { d, head, x0, y0, trees } = AREA, { kind, put, ...wood } = forest(kit, group, [...trees, ...wilds(kindAt)]), g = head.lawn, inPark = (x, y) => g && x - x0 + head.x0 > -110 && x - x0 + head.x0 < g[2] - 60 && y < -70 && y > -232; // the car park has only low yellow flowers
  // Flowers stand on the bed surfaces, about one plant for every half square metre
  const v = d.bedV, ix = d.bedI, rnd = seeded(5), plants = [], S = [0xffffff, 0xff6a5a, 0xff9ac4, 0xffd34a, 0xf2f0ff, 0xe2559a].map(c => new T.Color(c)); let owed = 0;
  for (let i = 0; i < ix.length; i += 3) { const [a, b, c] = [0, 1, 2].map(k => [v[ix[i + k] * 2] / head.step + x0, v[ix[i + k] * 2 + 1] / head.step + y0]); owed += Math.abs((b[0] - a[0]) * (c[1] - a[1]) - (c[0] - a[0]) * (b[1] - a[1])); for (; owed > 1; owed--) { let f = rnd(), g = rnd(); if (f + g > 1) { f = 1 - f; g = 1 - g; } const x = a[0] + (b[0] - a[0]) * f + (c[0] - a[0]) * g, y = a[1] + (b[1] - a[1]) * f + (c[1] - a[1]) * g; plants.push({ x, y, z: groundAt(x, y) + 0.06, a: rnd() * 3, s: inPark(x, y) ? 0.6 + rnd() * 0.3 : 0.75 + rnd() * 0.5, c: inPark(x, y) ? S[rnd() < 0.85 ? 3 : 0] : S[Math.floor((Math.sin(x * 0.21) + Math.cos(y * 0.17) + 2 + rnd() * 0.8) * 1.24) % S.length] }); } }
  // Long-leaved clumps grow in patches between the flowers. The low yellow flowers of the car park stay as they are
  const GREEN = [0xffffff, 0xe6f0d2, 0xd2e4c4].map(c => new T.Color(c)); for (const f of plants) if (!inPark(f.x, f.y) && Math.sin(f.x * 0.13 + 1) + Math.cos(f.y * 0.11) + rnd() * 0.9 > 0.15) { f.long = true; f.s *= 1.15; f.c = GREEN[Math.floor(rnd() * 3)]; }
  const flowers = kind(crossed('bloom', 0.95, 0.42, true), plants.filter(f => !f.long).length, false), clumps = kind(tuft(), plants.filter(f => f.long).length, false), low = [flowers, clumps]; for (const q of low) q.layers.set(1); // not in the mirrors

  let reach = LEVELS.medium;
  return { reach(level) { reach = level; wood.reach(level); }, follow(x, y) {
    if (!wood.follow(x, y)) return; for (const q of low) q.count = 0; for (const f of plants) if (Math.abs(f.x - x) < reach.flowers && Math.abs(f.y - y) < reach.flowers) put(f.long ? clumps : flowers, f.x, f.y, f.z, f.a, f.s, f.c);
    for (const q of low) { q.instanceMatrix.needsUpdate = q.instanceColor.needsUpdate = true; q.visible = q.count > 0; }
  } };
}
