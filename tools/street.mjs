// What stands beside the roads, for build-area: traffic islands, kerbs, flower beds, trees and street-name plates.
// From the map: islands between carriageways, single trees marked 'natural=tree', and street names.
// Ours, because no open map has them: palms, garden trees, flower beds, painted kerbs, and where a plate stands.
import fs from 'node:fs';
import C from 'clipper-lib';

const { ClipType: CT } = C;

export async function treesRaw(file, fresh, [w, s, e, n]) {
  if (fs.existsSync(file) && !fresh) return JSON.parse(fs.readFileSync(file, 'utf8'));
  const q = `[out:json][timeout:50];node["natural"="tree"](${[s, w, n, e].map(v => v.toFixed(5)).join(',')});out skel;`;
  const r = await fetch('https://overpass-api.de/api/interpreter', { method: 'POST', headers: { 'User-Agent': 'area-builder/1.0' }, body: new URLSearchParams({ data: q }) });
  if (!r.ok) throw new Error(`Tree download failed (${r.status}). Try again in a minute.`);
  const o = (await r.json()).elements.map(t => [t.lon, t.lat]); fs.writeFileSync(file, JSON.stringify(o)); return o;
}
const hyp = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]);
export const shortName = s => s.replace(/ Street$/, ' St').replace(/ Avenue$/, ' Ave').replace(/ Road$/, ' Rd');

// A quick 'is this point inside?' for a set of outlines, in metres. Edges are sorted into bands 2 m high, so each question looks at few of them
function insideOf(paths, K, X0, Y0) {
  const band = new Map(), B = 2 * K;
  for (const p of paths) for (let i = 0, j = p.length - 1; i < p.length; j = i++) if (p[i].Y !== p[j].Y) for (let k = Math.floor(Math.min(p[i].Y, p[j].Y) / B); k <= Math.floor(Math.max(p[i].Y, p[j].Y) / B); k++) { if (!band.has(k)) band.set(k, []); band.get(k).push(p[i], p[j]); }
  return (x, y) => { const X = (x - X0) * K, Y = (y - Y0) * K, e = band.get(Math.floor(Y / B)) || []; let k = false; for (let i = 0; i < e.length; i += 2) { const a = e[i], b = e[i + 1]; if ((a.Y > Y) !== (b.Y > Y) && X < (b.X - a.X) * (Y - a.Y) / (b.Y - a.Y) + a.X) k = !k; } return k; };
}

export function streetSide({ K, Q, X0, Y0, SIZE, tools, walked, roads, asphalt, walk, dirt, box, park = [], lawn, fountain, line2, houses, trees, along, marks, guides, nodes, inBox, nearRoads, resample }) {
  const { op, grow, union, fillet, lay, toC } = tools, within = p => insideOf(p, K, X0, Y0), m2 = p => C.Clipper.Area(p) / (K * K);

  // 1. Islands: the ground between two one-way roads, and inside roundabouts
  const oneWay = lay(walked.filter(w => w.one), 0), middle = oneWay.filter(p => m2(p) < 0 && m2(p) > -3000).map(p => [...p].reverse());
  let island = op(CT.ctDifference, op(CT.ctIntersection, union(fillet(oneWay, 7), middle), box), union(asphalt, dirt));
  // The garden car park: green strips between the rows, and a grass edge with a kerb along its roads
  const parkRoads = lay(park, 0), strips0 = parkRoads.filter(p => m2(p) < 0 && m2(p) > -1500).map(p => [...p].reverse()), solidHomes = houses.map(p => { const c = toC(p); return C.Clipper.Area(c) < 0 ? c.reverse() : c; });
  const garden = grow(grow(op(CT.ctDifference, op(CT.ctIntersection, union(fillet(strips0, 1), lay(park, 1.3)), box), union(asphalt, dirt, walk, solidHomes)), -0.5), 0.5).filter(p => m2(p) < 0 || m2(p) > 8);
  island = union(grow(grow(island, -0.5), 0.5).filter(p => m2(p) < 0 || m2(p) > 12), garden);
  walk = op(CT.ctDifference, walk, island);

  // 2. Flower beds: a border inside each island, and short beds behind the pavement of the main streets
  const inner = d => grow(island, -d), solid = union(asphalt, walk, dirt), side = [];
  for (const w of walked) if (w.kind === 'main' && !w.one) {
    const p = resample(w.line, 1); for (let i = 4; i + 9 < p.length; i += 17) for (const s of [1, -1]) {
      const band = [], back = []; for (let j = i; j <= i + 9; j += 1.5) { const k = Math.floor(j), a = p[Math.max(0, k - 1)], b = p[Math.min(p.length - 1, k + 1)], l = hyp(a, b) || 1, n = [-(b[1] - a[1]) / l * s, (b[0] - a[0]) / l * s]; band.push([p[k][0] + n[0] * (w.hw + 2.25), p[k][1] + n[1] * (w.hw + 2.25)]); back.unshift([p[k][0] + n[0] * (w.hw + 3.35), p[k][1] + n[1] * (w.hw + 3.35)]); }
      side.push([...band, ...back]);
    }
  }
  const homes = houses.map(p => ({ p, x: p[0][0], y: p[0][1], in: insideOf([toC(p)], K, X0, Y0), r: Math.max(...p.map(q => hyp(q, p[0]))) })), hard = within(solid), inHome = (x, y) => homes.some(h => Math.hypot(h.x - x, h.y - y) <= h.r && h.in(x, y));
  const strips = side.filter(b => b.every(([x, y], i) => { const [u, v] = b[(i + 1) % b.length]; return inBox([x, y], -2) && ![0, 0.5].some(t => { const a = x + (u - x) * t, c = y + (v - y) * t; return hard(a, c) || inHome(a, c); }); })).map(b => { const c = toC(b); return C.Clipper.Area(c) < 0 ? c.reverse() : c; });
  const flowers = grow(op(CT.ctIntersection, garden, strips0), -0.45), bed = union(op(CT.ctDifference, op(CT.ctDifference, inner(0.7), inner(1.9)), garden), strips, flowers), grass = op(CT.ctDifference, island, bed);

  // 3. Kerbs: along the asphalt, wherever a pavement or an island begins. Each piece: two road-side points, two back points, place in the pattern (cm), 1 when painted
  const kerb = [], raised = within(union(walk, island)), hold = v => Math.min(SIZE * Q, Math.max(0, Math.round(v * Q))), put = (x, y) => [hold(x - X0), hold(y - Y0)], rim = v => v < 0.05 || v > SIZE - 0.05; let painted = 0;
  for (const path of asphalt) {
    const raw = path.map(q => [q.X / K + X0, q.Y / K + Y0]), p = []; for (const q of raw) if (!p.length || hyp(q, p.at(-1)) > 0.45) p.push(q); if (p.length < 3) continue;
    const pts = p.flatMap((a, i) => { const b = p[(i + 1) % p.length], n = Math.max(1, Math.ceil(hyp(a, b) / 4)); return Array.from({ length: n }, (_, k) => [a[0] + (b[0] - a[0]) * k / n, a[1] + (b[1] - a[1]) * k / n]); }), N = pts.length;
    const out = pts.map((q, i) => { const a = pts[(i + N - 1) % N], b = pts[(i + 1) % N], n = [[q[1] - a[1], a[0] - q[0]], [b[1] - q[1], q[0] - b[0]]].map(v => { const l = Math.hypot(...v) || 1; return [v[0] / l, v[1] / l]; }), m = [n[0][0] + n[1][0], n[0][1] + n[1][1]], l = Math.hypot(...m) || 1, k = 0.22 / Math.max(0.6, l / 2); return [q[0] + m[0] / l * k, q[1] + m[1] / l * k]; });
    let u = 0;
    for (let i = 0; i < N; i++) {
      const j = (i + 1) % N, a = pts[i], b = pts[j], l = hyp(a, b), n = [(b[1] - a[1]) / (l || 1), -(b[0] - a[0]) / (l || 1)], mid = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], at = u; u += l;
      if ([0, 1].some(k => Math.abs(a[k] - b[k]) < 0.01 && rim(a[k] - (k ? Y0 : X0))) || !raised(mid[0] + n[0] * 0.3, mid[1] + n[1] * 0.3)) continue;
      let main = 0; for (const [w, { d }] of nearRoads(...mid)) if ((w.kind === 'main' || w.kind === 'park') && d < w.hw + 2.2) main = 1; painted += main * l;
      kerb.push(...put(...a), ...put(...b), ...put(...out[i]), ...put(...out[j]), Math.round((at % 2) * 100), main);
    }
  }

  // 4. Trees: [x, y, kind (0 palm, 1 broad, 2 flat-topped acacia, 3 tall and slim), size in %]
  const list = [], keep = []; let seed = 9; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  for (const s of [22, marks.stop + 0.6, marks.stop + 40, marks.zebra + 1, marks.give - 26, marks.give, marks.out + 45, ...guides.map(g => g.s)]) { const q = along(s); keep.push([q.p[0] + q.r[0] * 3.6, q.p[1] + q.r[1] * 3.6, 3.2]); }
  for (const s of [marks.stop, marks.zebra, marks.give]) keep.push([...along(s).p, 9]);
  if (fountain) keep.push([...fountain, 24]);
  const gap = (p, x, y) => { let d = 1e9; for (let i = 0; i < p.length; i++) { const a = p[i], b = p[(i + 1) % p.length], l = hyp(a, b) || 1, t = Math.max(0, Math.min(1, ((x - a[0]) * (b[0] - a[0]) + (y - a[1]) * (b[1] - a[1])) / (l * l))); d = Math.min(d, Math.hypot(a[0] + (b[0] - a[0]) * t - x, a[1] + (b[1] - a[1]) * t - y)); } return d; };
  const free = (x, y, room, space) => inBox([x, y], -4) && !hard(x, y) && !keep.some(k => Math.hypot(k[0] - x, k[1] - y) < k[2]) && !list.some(t => Math.hypot(t[0] - x, t[1] - y) < space) && !homes.some(h => Math.hypot(h.x - x, h.y - y) < h.r + room && (h.in(x, y) || gap(h.p, x, y) < room));
  const plant = (x, y, kind, room, space) => { if (!free(x, y, room, space)) return 0; list.push([x, y, kind, Math.round(80 + rnd() * 45)]); return 1; }, count = { map: 0, islands: 0, park: 0, roadside: 0, gardens: 0, lawn: 0, groves: 0 };
  for (const [x, y] of trees) count.map += plant(x, y, 1, 1, 2);
  const levels = [4, 2.4, 1.1].map(d => within(inner(d))), spots = [[], [], []]; // the middle of an island first
  { const g = within(grow(garden, -0.9)), s = within(strips0); for (const p of strips0) { const xs = p.map(q => q.X / K + X0), ys = p.map(q => q.Y / K + Y0); for (let y = Math.min(...ys); y < Math.max(...ys); y += 1.1) for (let x = Math.min(...xs); x < Math.max(...xs); x += 1.1) if (g(x, y) && s(x, y)) count.park += plant(x, y, 2, 1, 8.5); } }
  for (const p of island) if (m2(p) > 45) { const xs = p.map(q => q.X / K + X0), ys = p.map(q => q.Y / K + Y0); for (let x = Math.min(...xs); x < Math.max(...xs); x += 0.8) for (let y = Math.min(...ys); y < Math.max(...ys); y += 0.8) { const i = levels.findIndex(f => f(x, y)); if (i >= 0) spots[i].push([x, y]); } }
  for (const s of spots) for (const [x, y] of s) count.islands += plant(x, y, 0, 1, 8.5);
  const corner = new Map(); for (const w of roads) w.ids.forEach((i, k) => corner.set(i, (corner.get(i) || 0) + (k && k < w.ids.length - 1 ? 2 : 1)));
  const crossings = [...corner].filter(([, d]) => d >= 3).map(([i]) => nodes.get(i).p);
  for (const w of walked) if (w.kind === 'main' && !w.ring) { const p = resample(w.line, 1); for (let i = 6; i + 6 < p.length; i += 13) for (const s of [1, -1]) { const a = p[i - 1], b = p[i + 1], l = hyp(a, b) || 1, k = w.hw + 2.8, x = p[i][0] - (b[1] - a[1]) / l * s * k, y = p[i][1] + (b[0] - a[0]) / l * s * k; if (crossings.some(q => Math.hypot(q[0] - x, q[1] - y) < 11)) continue; const kind = [0, 0, 1, 0, 0, 2][(i / 13 | 0) % 6]; count.roadside += plant(x, y, kind, kind ? 2.4 : 1.4, 7); } }
  houses.forEach((p, i) => { if (i % 5 > 2) return; const k = i % p.length, a = p[k], b = p[(k + 1) % p.length], l = hyp(a, b) || 1, t = 0.2 + rnd() * 0.6, o = 3 + rnd() * 2.5, s = [1, -1].map(q => [a[0] + (b[0] - a[0]) * t + (b[1] - a[1]) / l * o * q, a[1] + (b[1] - a[1]) * t - (b[0] - a[0]) / l * o * q]).find(q => free(...q, 2.4, 5)); if (s) count.gardens += plant(...s, [0, 1, 3, 1, 2, 1, 1, 3, 1, 1][i % 10], 2.4, 5); });
  // Open land: groves of tall and broad trees, as in the photos. On the Convention Centre's lawns only a few
  const onLawn = (x, y) => lawn && x > lawn[0] && x < lawn[2] && y > lawn[1] && y < lawn[3], open = within(grow(solid, 1.6)), thick = (x, y) => 0.5 + 0.3 * Math.sin(x * 0.021 + 1.7) * Math.cos(y * 0.024 + 0.4) + 0.2 * Math.sin((x - y) * 0.047);
  for (let k = 0; k < 15000; k++) { const x = X0 + rnd() * SIZE, y = Y0 + rnd() * SIZE, l = onLawn(x, y), t = thick(x, y); if (rnd() > (l ? 0.05 : t > 0.62 ? 0.75 : t > 0.45 ? 0.16 : 0.05)) continue; if (!inBox([x, y], -24) || open(x, y)) continue; count[l ? 'lawn' : 'groves'] += plant(x, y, l ? [2, 1, 0][Math.floor(rnd() * 3)] : [1, 3, 1, 3, 2][Math.floor(rnd() * 5)], 2.6, l ? 13 : 5.5); }

  // Parking places on both sides of the short rows, and the cars that stand there: [x, y (dm), direction (1/100 rad), colour]
  const parked = [], tar = within(asphalt); for (const w of park) if (w.bays) { const p = resample(w.line, 2.6); for (let i = 3; i + 3 < p.length; i++) { const a = p[i - 1], b = p[i + 1], l = hyp(a, b), u = [(b[0] - a[0]) / l, (b[1] - a[1]) / l]; for (const s of [1, -1]) { const at = d => [p[i][0] - u[1] * s * d, p[i][1] + u[0] * s * d]; if (![2.2, 5.9].every(d => tar(...at(d)))) continue; line2(at(2.1), at(6), 0.1); if (rnd() < 0.42) { const c = at(4); parked.push(Math.round((c[0] + u[0] * 1.3) * 10), Math.round((c[1] + u[1] * 1.3) * 10), Math.round((Math.atan2(u[0] * s, -u[1] * s) + (rnd() < 0.5 ? Math.PI : 0)) * 100), Math.floor(rnd() * 200)); } } } }

  // 5. Street-name plates: one post at a corner where streets with different names meet
  const arms = new Map(), plates = []; for (const w of roads) if (/^K[GNK] \d+ (Street|Avenue|Road)$/.test(w.name) && w.kind !== 'service') w.ids.forEach((i, k) => { for (const j of [k - 1, k + 1]) if (w.ids[j] !== undefined) { const a = nodes.get(i).p, b = nodes.get(w.ids[j]).p; if (!arms.has(i)) arms.set(i, []); arms.get(i).push({ name: w.name, hw: w.hw, th: Math.atan2(b[1] - a[1], b[0] - a[0]) }); } });
  const block = within(union(asphalt, dirt));
  for (const [i, list2] of arms) {
    const c = nodes.get(i).p; if (!inBox(c, -12) || new Set(list2.map(a => a.name)).size < 2) continue; let best = null;
    for (const a of list2) for (const b of list2) { if (a.name === b.name) continue; const turn = ((b.th - a.th) % (2 * Math.PI) + 2 * Math.PI) % (2 * Math.PI); if (turn < 0.7 || turn > 2.6) continue; for (const more of [1.2, 2.2, 3.2, 4.4]) { const s = Math.sin(turn), da = (b.hw + more) / s, db = (a.hw + more) / s, x = c[0] + Math.cos(a.th) * da + Math.cos(b.th) * db, y = c[1] + Math.sin(a.th) * da + Math.sin(b.th) * db, off = Math.abs(turn - Math.PI / 2) + more / 4; if (block(x, y) || [[0.4, 0], [-0.4, 0], [0, 0.4], [0, -0.4]].some(([a, b]) => block(x + a, y + b)) || inHome(x, y) || keep.some(k => k[2] < 5 && Math.hypot(k[0] - x, k[1] - y) < 2)) continue; if (!best || off < best.off) best = { off, x, y, n: [[a.name, a.th], [b.name, b.th]] }; break; } }
    if (!best || plates.some(p => Math.hypot(p.x - best.x, p.y - best.y) < 14)) continue;
    plates.push({ x: +best.x.toFixed(2), y: +best.y.toFixed(2), n: best.n.map(([s, th]) => [shortName(s), +th.toFixed(3)]) });
  }
  // No trunk between the driver and a sign on the last 34 m
  for (const [s, o] of [[22, 3.1], [marks.stop + 0.6, 3.4], [marks.stop + 40, 3.1], [marks.zebra + 1, 3.1], [marks.give - 26, 3.1], [marks.give, 3.4], [marks.out + 45, 3.1], ...guides.map(g => [g.s, 4.7])]) { const q = along(s); if (!q) continue; const g = [q.p[0] + q.r[0] * o, q.p[1] + q.r[1] * o]; for (let b = 4; b <= 34 && s - b > 0; b += 1.5) { const e = along(s - b).p, L = hyp(g, e); for (let i = list.length - 1; i >= 0; i--) { const [x, y] = list[i], f = ((x - e[0]) * (g[0] - e[0]) + (y - e[1]) * (g[1] - e[1])) / L; if (f > 0 && f < L && Math.abs((x - e[0]) * (g[1] - e[1]) - (y - e[1]) * (g[0] - e[0])) / L < 0.45) list.splice(i, 1); } } }
  for (let i = list.length - 1; i >= 0; i--) if (plates.some(p => Math.hypot(p.x - list[i][0], p.y - list[i][1]) < 2)) list.splice(i, 1);

  // 6. Walls and hedges behind the pavement, as in the photos: [x0, y0, x1, y1 (dm), kind (0 hedge, 1 plaster, 2 brick), place along it (dm)]. The map has none of them
  const fences = [], blocked = within(grow(union(asphalt, dirt, walk), 0.7)), near2 = (x, y, r) => homes.some(h => Math.hypot(h.x - x, h.y - y) < h.r + r && gap(h.p, x, y) < r);
  for (const w of walked) if (!w.ring && !w.one) for (const s of [1, -1]) {
    const p = resample(w.line, 2.4), k = w.hw + (w.kind === 'main' ? 4.5 : 3.1), pts = p.map((q, i) => { const a = p[Math.max(0, i - 1)], b = p[Math.min(p.length - 1, i + 1)], l = hyp(a, b) || 1; return [q[0] - (b[1] - a[1]) / l * s * k, q[1] + (b[0] - a[0]) / l * s * k]; });
    const ok = pts.map(([x, y]) => inBox([x, y], -5) && !blocked(x, y) && !inHome(x, y) && !crossings.some(q => Math.hypot(q[0] - x, q[1] - y) < 15) && !keep.some(q => Math.hypot(q[0] - x, q[1] - y) < q[2] + 1.5) && !list.some(t => Math.hypot(t[0] - x, t[1] - y) < 1.6));
    for (let i = 0; i + 1 < pts.length; i++) { const block = Math.floor(i / 9), [x, y] = pts[Math.min(pts.length - 1, block * 9 + 4)], built = !onLawn(x, y) && near2(x, y, 26); if (!ok[i] || !ok[i + 1] || (built && i % 9 === 8) || (!built && w.kind !== 'main')) continue; fences.push(...pts[i].map(v => Math.round(v * 10)), ...pts[i + 1].map(v => Math.round(v * 10)), built ? 1 + (Math.abs(w.id + block * 7) % 5 < 2 ? 1 : 0) : 0, Math.round(i * 24)); }
  }
  return { fences: Int16Array.from(fences), parked: Int16Array.from(parked), walk, grass, bed, kerb: Uint16Array.from(kerb), trees: Int16Array.from(list.flatMap(([x, y, k, s]) => [Math.round(x * 10), Math.round(y * 10), k, s])), plates, soft: within(union(asphalt, island)), report: { trees: count, 'walls and hedges': fences.length / 6, 'parked cars': parked.length / 4, plates: plates.length, 'painted kerb m': Math.round(painted), 'kerb pieces': kerb.length / 10, 'island m2': Math.round(island.reduce((s, p) => s + m2(p), 0)), 'bed m2': Math.round(bed.reduce((s, p) => s + m2(p), 0)) } };
}
