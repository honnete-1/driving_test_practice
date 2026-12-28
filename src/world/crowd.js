// People standing on the pavements: waiting, talking, on their way to work or school. Where they stand is ours.
// They never cross and stay away from the stop, the crossing and the give-way line, so nobody there can be mistaken for part of the exercise.
import * as T from 'three';
import { AREA, CROSS, CROSSER, MARK, ONCOMING, ROUTE, at, groundAt, inBuilding, near, treesNear } from '../sim/index.js';
import { place, shell } from './mesh.js';

const STEP = 8, UP = 0.12, seeded = s => () => (s = (s * 16807) % 2147483647) / 2147483647;
// skin, shirt or dress, trousers (none: a dress), what they carry
const KINDS = [
  { skin: 0x5a3825, top: 0xe9e6dc, legs: 0x2a3140 }, { skin: 0x6d452e, top: 0xc8452c, dress: 0xd9912b, bun: true, bag: 0x5a2f1d },
  { skin: 0x4a2d1d, top: 0x2f6fae, legs: 0x3b3a38, pack: 0x1d2024 }, { skin: 0x7c5236, top: 0x2f8f5b, dress: 0x6c3a86, bun: true, basket: 0xc79a55 }
];
function body({ skin, top, legs, dress, bun, bag, pack, basket }) {
  const g = shell(), S = (r, c, x, y, z, s, n = 8) => g.add(new T.SphereGeometry(r, n, n - 2), c, place(x, y, z, 0, 0, 0, s)), C = (a, b, h, c, x, y, z, n = 6, rx = 0) => g.add(new T.CylinderGeometry(a, b, h, n, 1, true), c, place(x, y, z, rx)); // few pieces: they are small on the screen
  for (const k of [-1, 1]) { C(0.07, 0.055, 0.8, dress ? skin : legs, 0, 0.44, k * 0.09); g.add(new T.BoxGeometry(0.24, 0.07, 0.09), 0x1a1a1b, place(0.05, 0.035, k * 0.09)); C(0.05, 0.036, 0.56, k > 0 && bag ? skin : top, 0.02, 1.13, k * 0.235, 6, k * -0.1); g.add(new T.BoxGeometry(0.07, 0.11, 0.05), skin, place(0.03, 0.83, k * 0.265)); }
  g.add(new T.CapsuleGeometry(0.165, 0.32, 2, 8), top, place(0, 1.19, 0, 0, 0, 0, [0.82, 1, 1.18])); if (dress) C(0.15, 0.27, 0.62, dress, 0, 0.74, 0, 10); else C(0.15, 0.15, 0.2, legs, 0, 0.88, 0, 8);
  C(0.048, 0.055, 0.1, skin, 0, 1.49, 0); S(0.12, skin, 0, 1.62, 0, [1, 1.16, 0.92]); S(0.128, 0x17110d, -0.018, 1.655, 0, [1, 1.02, 0.95]); if (bun) S(0.07, 0x17110d, -0.1, 1.77, 0, 1, 5);
  if (pack) g.add(new T.BoxGeometry(0.16, 0.42, 0.3), pack, place(-0.2, 1.2, 0)); if (bag) g.add(new T.BoxGeometry(0.26, 0.2, 0.09), bag, place(0.03, 0.76, 0.33)); if (basket) { g.add(new T.CylinderGeometry(0.24, 0.17, 0.15, 9), basket, place(0, 1.83, 0)); for (let i = 0; i < 6; i++) S(0.075, [0xd9482b, 0xe8b93a, 0x5c9a3c][i % 3], Math.cos(i) * 0.13, 1.92, Math.sin(i) * 0.13, 1, 4); }
  return g.geometry();
}

// Along the outer edge of the pavement, half a metre inside it
export function standing() {
  const { d, head, x0, y0 } = AREA, e = d.walkEdge, k = d.kerb, rnd = seeded(61), kerbs = new Map(), cell = (x, y) => Math.floor(x / 6) * 10000 + Math.floor(y / 6), out = [];
  for (let i = 0; i < k.length; i += 10) { const x = k[i] / head.step, y = k[i + 1] / head.step, c = cell(x, y); if (!kerbs.has(c)) kerbs.set(c, []); kerbs.get(c).push([x, y]); }
  const kerbAt = (x, y) => { let best = 99; for (const a of [-1, 0, 1]) for (const b of [-1, 0, 1]) for (const [p, q] of kerbs.get(cell(x + a * 6, y + b * 6)) || []) best = Math.min(best, Math.hypot(p - x, q - y)); return best; };
  const posts = [...AREA.lamps, ...head.plates.map(p => ({ x: p.x + x0 - head.x0, y: p.y }))], quiet = [MARK.stop, MARK.zebra, MARK.give, MARK.out].map(s => at(ROUTE, s)); quiet.push(CROSS); let run = 0, gap = 25;
  for (let i = 0; i < e.length; i += 4) {
    const [ax, ay, bx, by] = [0, 1, 2, 3].map(j => e[i + j] / head.step), l = Math.hypot(bx - ax, by - ay); run += l; if (run < gap || l < 0.4) continue;
    const mx = (ax + bx) / 2, my = (ay + by) / 2, nx = -(by - ay) / l, ny = (bx - ax) / l, side = kerbAt(mx + nx, my + ny) < kerbAt(mx - nx, my - ny) ? 1 : -1, d0 = kerbAt(mx, my); if (d0 < 1.3 || d0 > 5) continue;
    const n = rnd() < 0.35 ? 2 : 1, spots = []; for (let j = 0; j < n; j++) spots.push([mx + nx * side * 0.55 + (bx - ax) / l * j * 0.85, my + ny * side * 0.55 + (by - ay) / l * j * 0.85]);
    if (spots.some(([x, y]) => { const X = x + x0, Y = y + y0; return kerbAt(x, y) < 0.8 || inBuilding(X, Y) || treesNear(X, Y).some(t => Math.hypot(t.x - X, t.y - Y) < 0.8) || posts.some(q => Math.abs(q.x - X) < 0.9 && Math.abs(q.y - Y) < 0.9) || quiet.some(q => Math.hypot(q.x - X, q.y - Y) < 24) || [ROUTE, ONCOMING, CROSSER].some(t => near(t, X, Y).d < 2.4); })) continue;
    const face = Math.atan2(ny * side, nx * side); spots.forEach(([x, y], j) => out.push({ x: x + x0, y: y + y0, kind: Math.floor(rnd() * KINDS.length), th: n === 2 ? Math.atan2(by - ay, bx - ax) + (j ? Math.PI : 0) + (rnd() - 0.5) * 0.5 : face + (rnd() - 0.5) * 2.4, s: 0.92 + rnd() * 0.12 })); run = 0; gap = 22 + rnd() * 45;
  }
  // Small side roads have no kerb: leave out whoever ended up on asphalt there
  const V = d.asphaltV, I = d.asphaltI, C = 8 * head.step, bins = new Map(), wet = new Set(), key = (a, b) => a * 1000 + b; out.forEach((p, i) => { const X = (p.x - x0) * head.step, Y = (p.y - y0) * head.step, c = key(Math.floor(X / C), Math.floor(Y / C)); if (!bins.has(c)) bins.set(c, []); bins.get(c).push([X, Y, i]); });
  for (let i = 0; i < I.length; i += 3) {
    const [ax, ay, bx, by, cx, cy] = [0, 1, 2].flatMap(j => [V[I[i + j] * 2], V[I[i + j] * 2 + 1]]), W = 0.4 * head.step, lx = Math.min(ax, bx, cx) - W, hx = Math.max(ax, bx, cx) + W, ly = Math.min(ay, by, cy) - W, hy = Math.max(ay, by, cy) + W;
    for (let a = Math.floor(lx / C); a <= Math.floor(hx / C); a++) for (let b = Math.floor(ly / C); b <= Math.floor(hy / C); b++) for (const [x, y, j] of bins.get(key(a, b)) || []) if (x > lx && x < hx && y > ly && y < hy) wet.add(j);
  }
  return out.filter((p, i) => !wet.has(i));
}

export function addCrowd(group) {
  const all = standing(), M = new T.Matrix4(), Q = new T.Quaternion(), Y = new T.Vector3(0, 1, 0), P = new T.Vector3(), Z = new T.Vector3(), mat = new T.MeshLambertMaterial({ vertexColors: true });
  const sets = KINDS.map((k, i) => { const q = new T.InstancedMesh(body(k), mat, Math.max(1, all.filter(p => p.kind === i).length)); q.count = 0; q.frustumCulled = false; q.castShadow = true; q.layers.set(1); group.add(q); return q; }); let lx = 1e9, ly = 1e9, far = 90;
  return { reach(level) { far = Math.min(150, level.lamps * 0.35); lx = 1e9; }, follow(x, y) { // draw only those near enough
    if (Math.hypot(x - lx, y - ly) < STEP) return; lx = x; ly = y; for (const q of sets) q.count = 0;
    for (const p of all) if (Math.hypot(p.x - x, p.y - y) < far) { const q = sets[p.kind]; q.setMatrixAt(q.count++, M.compose(P.set(p.x, groundAt(p.x, p.y) + UP, -p.y), Q.setFromAxisAngle(Y, p.th), Z.setScalar(p.s))); }
    for (const q of sets) { q.instanceMatrix.needsUpdate = true; q.visible = q.count > 0; }
  } };
}
