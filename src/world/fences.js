// Garden walls and hedges behind the pavements. Their places are ours: the map has none of them.
import * as T from 'three';
import { AREA, groundAt } from '../sim/index.js';

const HIGH = [1.05, 1.9, 1.8], THICK = [0.75, 0.2, 0.22]; // hedge, plaster wall, brick wall
function picture() {
  const c = document.createElement('canvas'); c.width = 256; c.height = 512; const k = c.getContext('2d'); let s = 21; const rnd = () => (s = (s * 16807) % 2147483647) / 2147483647;
  k.fillStyle = '#43632f'; k.fillRect(0, 0, 256, 256); for (let i = 0; i < 2600; i++) { const t = 1.05 + rnd() * 0.75, y = rnd() * 256; k.fillStyle = `rgb(${(48 + rnd() * 26) * t},${(82 + rnd() * 30) * t},${36 * t})`; k.beginPath(); k.ellipse(rnd() * 256, y, 5, 3, rnd() * 3, 0, 7); k.fill(); }
  k.fillStyle = '#e4d6bb'; k.fillRect(0, 256, 256, 128); for (let i = 0; i < 90; i++) { k.fillStyle = `rgba(120,90,60,${rnd() * 0.06})`; k.fillRect(rnd() * 256, 256 + rnd() * 128, 30 + rnd() * 60, 6 + rnd() * 18); } k.fillStyle = '#a8553a'; k.fillRect(0, 256, 256, 11); k.fillStyle = '#c3b498'; k.fillRect(0, 372, 256, 12); k.fillStyle = '#cdbd9f'; k.fillRect(0, 267, 16, 105);
  k.fillStyle = '#c9b8a4'; k.fillRect(0, 384, 256, 128); for (let r = 0; r < 14; r++) for (let q = -1; q < 9; q++) { const t = 0.86 + rnd() * 0.26; k.fillStyle = `rgb(${160 * t},${86 * t},${62 * t})`; k.fillRect(q * 32 + (r % 2) * 16 + 1, 384 + 9 + r * 8.6, 30, 7); } k.fillStyle = '#d9cfbf'; k.fillRect(0, 384, 256, 9);
  const t = new T.CanvasTexture(c); Object.assign(t, { colorSpace: T.SRGBColorSpace, wrapS: T.RepeatWrapping, anisotropy: 4 }); return t;
}
const V = [[0.5, 1], [0.25, 0.5], [0, 0.25]]; // the part of the picture for each kind

export function addFences(group) {
  const f = AREA.d.fences, { x0, head } = AREA, bins = new Map(), east = x0 - head.x0, m = new T.MeshLambertMaterial({ map: picture(), side: T.DoubleSide }), all = [];
  for (let i = 0; i < f.length; i += 6) {
    const kind = f[i + 4], [ax, ay, bx, by] = [0, 1, 2, 3].map(k => f[i + k] / 10 + (k % 2 ? 0 : east)), l = Math.hypot(bx - ax, by - ay) || 1, nx = -(by - ay) / l, ny = (bx - ax) / l, w = THICK[kind] / 2, H = HIGH[kind], a = groundAt(ax, ay), b = groundAt(bx, by), key = Math.floor(ax / 128) + ',' + Math.floor(ay / 128), u = f[i + 5] / 10 / 3, u1 = u + l / 3, [v0, v1] = V[kind], cap = v1 - 0.012;
    if (!bins.has(key)) bins.set(key, { pos: [], nor: [], uv: [], ix: [] }); const q = bins.get(key), quad = (p, n, t) => { const s = q.pos.length / 3; p.forEach((r, j) => { q.pos.push(...r); q.nor.push(...n); q.uv.push(...t[j]); }); q.ix.push(s, s + 1, s + 2, s, s + 2, s + 3); }, side = [[u, v0 + 0.004], [u1, v0 + 0.004], [u1, v1 - 0.004], [u, v1 - 0.004]];
    for (const k of [1, -1]) quad([[ax + nx * w * k, a - 0.4, -(ay + ny * w * k)], [bx + nx * w * k, b - 0.4, -(by + ny * w * k)], [bx + nx * w * k, b + H, -(by + ny * w * k)], [ax + nx * w * k, a + H, -(ay + ny * w * k)]], [nx * k * 0.95, 0.3, -ny * k * 0.95], side);
    quad([[ax + nx * w, a + H, -(ay + ny * w)], [bx + nx * w, b + H, -(by + ny * w)], [bx - nx * w, b + H, -(by - ny * w)], [ax - nx * w, a + H, -(ay - ny * w)]], [0, 1, 0], kind ? [[u, cap], [u1, cap], [u1, cap], [u, cap]] : [[u, 0.6], [u1, 0.6], [u1, 0.8], [u, 0.8]]);
  }
  for (const q of bins.values()) { const g = new T.BufferGeometry(); for (const [k, n] of [['pos', 3], ['nor', 3], ['uv', 2]]) g.setAttribute({ pos: 'position', nor: 'normal', uv: 'uv' }[k], new T.Float32BufferAttribute(q[k], n)); g.setIndex(q.ix); g.computeBoundingSphere(); const o = new T.Mesh(g, m); o.receiveShadow = o.castShadow = true; group.add(o); all.push(o); }
  return { follow(x, y, detail) { for (const o of all) { const { center: c, radius: r } = o.geometry.boundingSphere; o.visible = Math.hypot(c.x - x, -c.z - y) < r + detail; } } };
}
