// The real roads for the circulation lesson. Reads the file made by tools/build-area, so it also runs in Node.
// The area is placed AREA_X metres east of the practice yard, so both can share one set of coordinates.
import { clamp, setAreaHeight } from './car.js';
import { at, near, track } from './layout.js';

export const AREA_X = 3000;
export let AREA = null, ROUTE = null, ONCOMING = null, CROSSER = null, MARK = null, CROSS = null, CLASH = null;
const KINDS = { Int16Array, Int32Array, Uint8Array, Uint16Array, Uint32Array };

// Height on the same triangles that are drawn: each square is cut from south-west to north-east
function heightOn(g, n, cell, x0, y0, step = 100) {
  return (x, y) => {
    const u = clamp((x - x0) / cell, 0, n - 1e-6), v = clamp((y - y0) / cell, 0, n - 1e-6), c = Math.floor(u), r = Math.floor(v), a = u - c, b = v - r, q = r * (n + 1) + c;
    const sw = g[q], se = g[q + 1], nw = g[q + n + 1], ne = g[q + n + 2];
    return (a > b ? sw + (se - sw) * a + (ne - se) * b : sw + (ne - nw) * a + (nw - sw) * b) / step;
  };
}
function readBuildings({ bPts, bInfo, fences: f }, x0, y0, size, landmarks) {
  const list = []; walls = new Map();
  const solid = p => { const xs = p.map(q => q[0]), ys = p.map(q => q[1]); for (let a = Math.floor(Math.min(...xs) / 16); a <= Math.floor(Math.max(...xs) / 16); a++) for (let c = Math.floor(Math.min(...ys) / 16); c <= Math.floor(Math.max(...ys) / 16); c++) { const key = a * 10000 + c; if (!walls.has(key)) walls.set(key, []); walls.get(key).push(p); } };
  for (let i = 0, k = 0; i < bInfo.length; i += 5) {
    const p = []; for (let j = 0; j < bInfo[i]; j++, k += 2) p.push([bPts[k] / 10 + AREA_X, bPts[k + 1] / 10]);
    const [x, y] = p[0], near = x > x0 && x < x0 + size && y > y0 && y < y0 + size, b = { p, floors: bInfo[i + 1], style: bInfo[i + 2], sloped: bInfo[i + 3] === 1, tone: bInfo[i + 4], near }; list.push(b);
    if (!near) continue;
    solid(p);
  }
  const strip = (ax, ay, bx, by) => { const l = Math.hypot(bx - ax, by - ay) || 1, nx = -(by - ay) / l * 0.2, ny = (bx - ax) / l * 0.2; solid([[ax - nx, ay - ny], [bx - nx, by - ny], [bx + nx, by + ny], [ax + nx, ay + ny]]); };
  // A test yard is open ground with a fence around it, everything else is a building
  for (const l of landmarks) if (l.p) { const p = l.p.map(([x, y]) => [x + AREA_X, y]); if (l.kind === 'testyard') p.forEach((a, i) => strip(...a, ...p[(i + 1) % p.length])); else solid(p); }
  // Waiting buses: 8.2 m long, 2.3 m wide
  for (const l of landmarks) for (const [x, y, th] of l.buses || []) { const c = Math.cos(th), s = Math.sin(th); solid([[-4.1, -1.15], [4.1, -1.15], [4.1, 1.15], [-4.1, 1.15]].map(([u, v]) => [x + AREA_X + u * c - v * s, y + u * s + v * c])); }
  // Garden walls and hedges are solid too: thin strips, 0.4 m wide
  for (let i = 0; i < f.length; i += 6) { strip(...[0, 1, 2, 3].map(k => f[i + k] / 10 + (k % 2 ? 0 : AREA_X))); }
  return list;
}
// Is this point inside a building?
let walls = new Map();
export const inBuilding = (x, y) => (walls.get(Math.floor(x / 16) * 10000 + Math.floor(y / 16)) || []).some(p => { let k = false; for (let i = 0, j = p.length - 1; i < p.length; j = i++) if ((p[i][1] > y) !== (p[j][1] > y) && x < (p[j][0] - p[i][0]) * (y - p[i][1]) / (p[j][1] - p[i][1]) + p[i][0]) k = !k; return k; });

// Is there a road here? Asked in free drive only, so the squares of 1 m are filled in the first time
let paved = null;
export function onRoad(x, y) {
  const { d, head, x0, y0, size } = AREA, n = Math.round(size);
  if (!paved) {
    paved = new Uint8Array(n * n);
    for (const [V, I] of [[d.asphaltV, d.asphaltI], [d.dirtV, d.dirtI]]) for (let i = 0; i < I.length; i += 3) {
      const [ax, ay, bx, by, cx, cy] = [0, 1, 2].flatMap(k => [V[I[i + k] * 2] / head.step, V[I[i + k] * 2 + 1] / head.step]);
      for (let v = Math.max(0, Math.floor(Math.min(ay, by, cy))); v <= Math.min(n - 1, Math.max(ay, by, cy)); v++) for (let u = Math.max(0, Math.floor(Math.min(ax, bx, cx))); u <= Math.min(n - 1, Math.max(ax, bx, cx)); u++) {
        const p = u + 0.5, q = v + 0.5, a = (bx - ax) * (q - ay) - (by - ay) * (p - ax), b = (cx - bx) * (q - by) - (cy - by) * (p - bx), c = (ax - cx) * (q - cy) - (ay - cy) * (p - cx);
        if (a >= 0 && b >= 0 && c >= 0 || a <= 0 && b <= 0 && c <= 0) paved[v * n + u] = 1;
      }
    }
  }
  const u = Math.floor(x - x0), v = Math.floor(y - y0); return u >= 0 && v >= 0 && u < n && v < n && paved[v * n + u] === 1;
}

// The tree trunks and lamp posts around a point
let trunks = new Map();
export const treesNear = (x, y) => [-1, 0, 1].flatMap(a => [-1, 0, 1].flatMap(b => trunks.get((Math.floor(x / 16) + a) * 10000 + Math.floor(y / 16) + b) || []));

// Street lamps: one about every 30 m behind the striped kerbs, never on a road, in a building or against a tree. Their places are ours, not from the map
function placeLamps({ kerb: k, asphaltV: V, asphaltI: I }, { step, plates, x0, y0 }, trees) {
  const out = [], grid = new Map(), cell = (x, y) => Math.floor(x / 4) * 100000 + Math.floor(y / 4), around = (x, y) => [-1, 0, 1].flatMap(a => [-1, 0, 1].flatMap(b => grid.get(cell(x + a * 4, y + b * 4)) || []));
  const strips = []; for (let i = 0; i < k.length; i += 10) { const [ax, ay, bx, by, cx, cy] = Array.from(k.subarray(i, i + 6), v => v / step), l = Math.hypot(bx - ax, by - ay), w = Math.hypot(cx - ax, cy - ay); if (!l || !w) continue; const s = { x: ax + x0 + AREA_X, y: ay + y0, ex: bx + x0 + AREA_X, ey: by + y0, l, nx: (cx - ax) / w, ny: (cy - ay) / w, striped: !!k[i + 9] }, c = cell(s.x, s.y); strips.push(s); if (!grid.has(c)) grid.set(c, []); grid.get(c).push(s); }
  let run = 0, last = null;
  for (const s of strips) {
    if (!last || !s.striped || Math.hypot(s.x - last.ex, s.y - last.ey) > 0.3) run = 18; last = s; run += s.l; if (!s.striped || run < 30) continue;
    const x = s.x + s.nx * 0.85, y = s.y + s.ny * 0.85, by = around(x, y).map(q => ({ q, d: Math.hypot(q.x - x, q.y - y) })).sort((a, b) => a.d - b.d)[0];
    if (by.d < 0.6 || (x - by.q.x) * by.q.nx + (y - by.q.y) * by.q.ny < 0.5 || inBuilding(x, y) || trees.some(t => Math.hypot(t.x - x, t.y - y) < 2) || plates.some(p => Math.hypot(p.x + AREA_X - x, p.y - y) < 2) || out.some(t => Math.hypot(t.x - x, t.y - y) < 16)) continue; // try again at the next piece of kerb
    out.push({ x, y, to: Math.atan2(-s.ny, -s.nx) }); run = 0;
  }
  // Last check: leave out any that ended up on asphalt, for example where two roads join
  const onRoad = new Set(), P = out.map(t => [(t.x - AREA_X - x0) * step, (t.y - y0) * step]);
  for (let i = 0; i < I.length; i += 3) { const [ax, ay, bx, by, cx, cy] = [0, 1, 2].flatMap(j => [V[I[i + j] * 2], V[I[i + j] * 2 + 1]]), lx = Math.min(ax, bx, cx), hx = Math.max(ax, bx, cx), ly = Math.min(ay, by, cy), hy = Math.max(ay, by, cy); P.forEach(([x, y], j) => { if (x < lx - 60 || x > hx + 60 || y < ly - 60 || y > hy + 60) return; const s = [[ax, ay, bx, by], [bx, by, cx, cy], [cx, cy, ax, ay]].map(([a, b, c, d]) => (c - a) * (y - b) - (d - b) * (x - a)); if (s.every(v => v >= -60) || s.every(v => v <= 60)) onRoad.add(j); }); }
  return out.filter((t, j) => !onRoad.has(j) && [ROUTE, ONCOMING, CROSSER].every(q => near(q, t.x, t.y).d > 2));
}

export function loadArea(buffer) {
  const n = new DataView(buffer).getUint32(0, true), head = JSON.parse(new TextDecoder().decode(new Uint8Array(buffer, 4, n))), d = {};
  for (const [k, [kind, from, len]] of Object.entries(head.arrays)) d[k] = new KINDS[kind](buffer, 4 + n + from, len);
  paved = null; const x0 = head.x0 + AREA_X, y0 = head.y0, size = head.cell * head.n, fx = head.farX0 + AREA_X, fy = head.farY0;
  const inner = heightOn(d.heights, head.n, head.cell, x0, y0), outer = heightOn(d.far, head.farN, head.farCell, fx, fy, head.farStep);
  setAreaHeight((x, y) => (x >= x0 && x <= x0 + size && y >= y0 && y <= y0 + size ? inner : outer)(x, y));
  const road = a => { const p = []; for (let i = 0; i < a.length; i += 2) p.push([a[i] / 1000 + AREA_X, a[i + 1] / 1000]); return track(p); };
  ROUTE = road(d.route); ONCOMING = road(d.oncoming); CROSSER = road(d.crosser);
  // The crossing: its centre, the way the learner drives (u), and the learner's right-hand side (r)
  const { c, u, hw, far = 5.5 } = head.crossing; CROSS = { x: c[0] + AREA_X, y: c[1], u, r: [u[1], -u[0]], hw, far, oncoming: near(ONCOMING, c[0] + AREA_X, c[1]).s };
  MARK = { stop: head.marks.stop, zebra: head.marks.zebra - 3, give: head.marks.give, out: head.marks.out, end: ROUTE.len, ring: head.ring !== false };
  MARK.sig = MARK.ring ? MARK.out - 18 : MARK.give - 32; // from here on the learner signals for leaving, or for turning right
  // Where the crossing traffic in the roundabout meets the learner's path
  let s = MARK.give; while (s < MARK.out) { const q = at(ROUTE, s), m = near(CROSSER, q.x, q.y); if (m.d < 0.9) { MARK.merge = m.s; break; } s += 0.5; }
  // Where the oncoming traffic and the crossing traffic cut through each other, if they do: they take turns there
  CLASH = null; for (let q = 0; q < ONCOMING.len && !CLASH; q += 1) { const p = at(ONCOMING, q), m = near(CROSSER, p.x, p.y); if (m.d < 1 && m.s > 5 && Math.abs(Math.sin(at(CROSSER, m.s).th - p.th)) > 0.5) CLASH = { on: q, cross: m.s }; }
  const trees = []; trunks = new Map(); for (let i = 0; i < d.trees.length; i += 4) { const t = { x: d.trees[i] / 10 + AREA_X, y: d.trees[i + 1] / 10, kind: d.trees[i + 2], size: d.trees[i + 3] / 100 }, k = Math.floor(t.x / 16) * 10000 + Math.floor(t.y / 16); trees.push(t); if (!trunks.has(k)) trunks.set(k, []); trunks.get(k).push(t); }
  const buildings = readBuildings(d, x0, y0, size, head.landmarks), lamps = placeLamps(d, head, trees);
  for (const t of lamps) { const k = Math.floor(t.x / 16) * 10000 + Math.floor(t.y / 16); if (!trunks.has(k)) trunks.set(k, []); trunks.get(k).push(t); }
  AREA = { head, d, x0, y0, size, trees, lamps, buildings };
  return AREA;
}
