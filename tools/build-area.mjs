// Turns open map data into one small file for the game: real hills, roads, lane lines and the lesson route.
//   npm run build-area -- kcc            uses the saved download in data/raw/
//   npm run build-area -- kcc --fresh    downloads the map and heights again
// Sources and licences: docs/CREDITS.md. Settings for each area: tools/areas/<name>.json
import fs from 'node:fs';
import path from 'node:path';
import { fromUrl } from 'geotiff';
import C from 'clipper-lib';
import { ShapeUtils, Vector2 } from 'three';
import { areaOf, buildingsRaw, floorsOf, rectOf, simple } from './buildings.mjs';
import { AROUND as DIRS, RINGS, horizonRaw } from './horizon.mjs';
import { streetSide, treesRaw } from './street.mjs';

const name = process.argv[2] || 'kcc', fresh = process.argv.includes('--fresh');
const conf = JSON.parse(fs.readFileSync(`tools/areas/${name}.json`, 'utf8')), raw = `data/raw/${name}`;
fs.mkdirSync(raw, { recursive: true });
const CELL = 4, N = 256, SIZE = CELL * N, FAR = 64, FN = 80; // 1,024 m square in 4 m steps; hills around it in 64 m steps
const [LA, LO] = conf.origin, MX = 111320 * Math.cos(LA * Math.PI / 180), MY = 110574;
const [X0, Y0] = conf.corner, FX0 = X0 - FAR * (FN - SIZE / FAR) / 2, FY0 = Y0 - FAR * (FN - SIZE / FAR) / 2;
const inPoly = (p, x, y) => { let k = false; for (let i = 0, j = p.length - 1; i < p.length; j = i++) if ((p[i][1] > y) !== (p[j][1] > y) && x < (p[j][0] - p[i][0]) * (y - p[i][1]) / (p[j][1] - p[i][1]) + p[i][0]) k = !k; return k; };
const toEdge = (p, x, y) => { let d = 1e9; p.forEach((a, i) => { const b = p[(i + 1) % p.length], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, t = Math.max(0, Math.min(1, ((x - a[0]) * (b[0] - a[0]) + (y - a[1]) * (b[1] - a[1])) / (l * l))); d = Math.min(d, Math.hypot(a[0] + (b[0] - a[0]) * t - x, a[1] + (b[1] - a[1]) * t - y)); }); return d; };
const SITES = conf.sites || []; // places we draw by hand: stadiums, markets, bus parks
const FLAT = ['buspark', 'testyard']; // asphalt on the ground as it is, not a building
const clamp = (v, a, b) => Math.max(a, Math.min(b, v)), smooth = (a, b, v) => { v = clamp((v - a) / (b - a), 0, 1); return v * v * (3 - 2 * v); };

// ---------- 1. Download (kept in data/raw, outside git)
async function roadsRaw() {
  const f = `${raw}/osm.json`; if (fs.existsSync(f) && !fresh) return JSON.parse(fs.readFileSync(f, 'utf8'));
  const p = 330, b = [LA + (Y0 - p) / MY, LO + (X0 - p) / MX, LA + (Y0 + SIZE + p) / MY, LO + (X0 + SIZE + p) / MX].map(v => v.toFixed(5)).join(',');
  const q = `[out:json][timeout:50];(way["highway"](${b});node["highway"](${b}););out body;>;out skel qt;`;
  const r = await fetch('https://overpass-api.de/api/interpreter', { method: 'POST', headers: { 'User-Agent': 'area-builder/1.0' }, body: new URLSearchParams({ data: q }) });
  if (!r.ok) throw new Error(`Map download failed (${r.status}). Try again in a minute.`);
  const t = await r.text(); fs.writeFileSync(f, t); return JSON.parse(t);
}
async function heightsRaw() {
  const f = `${raw}/heights.json`; if (fs.existsSync(f) && !fresh) return JSON.parse(fs.readFileSync(f, 'utf8'));
  const pad = 6, W = LO + FX0 / MX, E = LO + (FX0 + FAR * FN) / MX, S = LA + FY0 / MY, NN = LA + (FY0 + FAR * FN) / MY, code = (v, n, a, b) => (v < 0 ? b : a) + String(Math.abs(v)).padStart(n, '0'); let o = null;
  // One tile covers one degree. An area near its edge needs two, laid on one grid
  for (let la = Math.floor(S - 0.002); la <= Math.floor(NN + 0.002); la++) for (let lo = Math.floor(W - 0.002); lo <= Math.floor(E + 0.002); lo++) {
    const id = `Copernicus_DSM_COG_10_${code(la, 2, 'N', 'S')}_00_${code(lo, 3, 'E', 'W')}_00_DEM`, im = await (await fromUrl(`https://copernicus-dem-30m.s3.amazonaws.com/${id}/${id}.tif`)).getImage(), [bx, , , by] = im.getBoundingBox(), res = im.getResolution()[0];
    if (!o) { const c0 = Math.floor((W - bx) / res) - pad, r0 = Math.floor((by - NN) / res) - pad, w = Math.ceil((E - bx) / res) + pad - c0, h = Math.ceil((by - S) / res) + pad - r0; o = { w, h, lon0: bx + (c0 + 0.5) * res, lat0: by - (r0 + 0.5) * res, res, z: Array(w * h).fill(null) }; }
    const cx = Math.round((bx + 0.5 * res - o.lon0) / res), ry = Math.round((o.lat0 - by + 0.5 * res) / res), c0 = Math.max(0, -cx), r0 = Math.max(0, -ry), c1 = Math.min(im.getWidth(), o.w - cx), r1 = Math.min(im.getHeight(), o.h - ry); if (c1 <= c0 || r1 <= r0) continue;
    const d = await im.readRasters({ window: [c0, r0, c1, r1], interleave: true }); for (let r = r0; r < r1; r++) for (let c = c0; c < c1; c++) o.z[(r + ry) * o.w + c + cx] = +d[(r - r0) * (c1 - c0) + c - c0].toFixed(2);
  }
  if (o.z.includes(null)) throw new Error('Part of the height map is missing');
  fs.writeFileSync(f, JSON.stringify(o)); return o;
}
const AROUND = 700; // buildings are kept this far outside the square, for the view
const [osm, dem, houses, mapTrees] = await Promise.all([roadsRaw(), heightsRaw(), buildingsRaw(`${raw}/buildings.json`, fresh, [LO + (X0 - AROUND) / MX, LA + (Y0 - AROUND) / MY, LO + (X0 + SIZE + AROUND) / MX, LA + (Y0 + SIZE + AROUND) / MY], conf.buildingHeights), treesRaw(`${raw}/trees.json`, fresh, [LO + X0 / MX, LA + Y0 / MY, LO + (X0 + SIZE) / MX, LA + (Y0 + SIZE) / MY])]);

// ---------- 2. Ground. The satellite sees roofs and treetops, so shave off narrow bumps, then smooth
const pass = (z, f) => { const o = new Float64Array(z.length); for (let r = 0; r < dem.h; r++) for (let c = 0; c < dem.w; c++) o[r * dem.w + c] = f((dr, dc) => z[clamp(r + dr, 0, dem.h - 1) * dem.w + clamp(c + dc, 0, dem.w - 1)]); return o; };
const nine = [-1, 0, 1].flatMap(a => [-1, 0, 1].map(b => [a, b])), all = f => g => f(...nine.map(([a, b]) => g(a, b)));
let bare = pass(pass(dem.z, all(Math.min)), all(Math.max));
for (let k = 0; k < 2; k++) bare = pass(bare, g => nine.reduce((s, [a, b]) => s + g(a, b) * (2 - Math.abs(a)) * (2 - Math.abs(b)), 0) / 16);
// Beside a steep mountain the height map leaks onto the flat road at its foot. 'calmRoads' smooths the heights under the roads that many times more
let calm = bare; for (let k = 0; k < (conf.calmRoads || 0); k++) calm = pass(calm, g => nine.reduce((s, [a, b]) => s + g(a, b) * (2 - Math.abs(a)) * (2 - Math.abs(b)), 0) / 16);
const cub = (a, b, c, d, t) => b + 0.5 * t * (c - a + t * (2 * a - 5 * b + 4 * c - d + t * (3 * (b - c) + d - a)));
function open(x, y, from = bare) {
  const u = (LO + x / MX - dem.lon0) / dem.res, v = (dem.lat0 - LA - y / MY) / dem.res, c = Math.floor(u), r = Math.floor(v), g = (a, b) => from[clamp(a, 0, dem.h - 1) * dem.w + clamp(b, 0, dem.w - 1)];
  return cub(...[-1, 0, 1, 2].map(k => cub(g(r + k, c - 1), g(r + k, c), g(r + k, c + 1), g(r + k, c + 2), u - c)), v - r);
}

// The ground of a stadium, a market or a bus park is level in real life, but the satellite saw its roof
for (const s of SITES) { const z = s.p.map(q => open(...q)).sort((a, b) => a - b); s.z = FLAT.includes(s.kind) ? null : z[Math.floor(z.length * 0.35)]; }
function base(x, y, from) { let h = open(x, y, from); for (const s of SITES) { if (s.z === null) continue; const d = inPoly(s.p, x, y) ? 0 : toEdge(s.p, x, y); if (d < 26) h += (s.z - h) * (1 - smooth(4, 26, d)); } return h; }

// ---------- 3. Roads
const nodes = new Map(), ways = [];
for (const e of osm.elements) if (e.type === 'node') { const o = nodes.get(e.id); nodes.set(e.id, { p: [(e.lon - LO) * MX, (e.lat - LA) * MY], tags: e.tags || o?.tags || {} }); }
const DRIVE = /^(motorway|trunk|primary|secondary|tertiary|unclassified|residential|living_street|service)(_link)?$/, DIRT = /unpaved|dirt|earth|ground|gravel|sand|mud/;
const G = conf.grounds, inG = (k, id) => !!G?.[k]?.includes(id); // the Convention Centre: its avenue, its garden roads and its car park
for (const e of osm.elements) {
  const t = e.tags || {}; if (e.type !== 'way' || !DRIVE.test(t.highway || '') || Number(t.layer) < 0 || t.tunnel || t.area === 'yes') continue;
  const one = t.oneway === 'yes' || t.junction === 'roundabout', big = /primary|secondary|tertiary|trunk/.test(t.highway), lanes = Number(t.lanes) || (one ? (big && !/link/.test(t.highway) ? 2 : 1) : 2);
  const ring = t.junction === 'roundabout', dirt = DIRT.test(t.surface || ''), kind = inG('bays', e.id) || inG('garden', e.id) ? 'park' : inG('avenue', e.id) || big ? 'main' : t.highway.startsWith('service') ? 'service' : 'street';
  const width = inG('bays', e.id) ? 12.4 : kind === 'park' ? 7 : inG('avenue', e.id) ? 7.5 : kind === 'service' ? 4 : ring ? 7 : kind === 'main' ? (one && lanes === 1 ? 5 : 7.5) : one ? 4.5 : 6;
  ways.push({ id: e.id, bays: inG('bays', e.id), ids: e.nodes, one, ring, dirt, kind, hw: width / 2, lanes, name: t.name || '', closed: e.nodes[0] === e.nodes.at(-1), barred: t.motor_vehicle === 'no' || t.access === 'no' || t.access === 'private' });
}
const hyp = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]);
// Round off the corners of a line that the map draws with few points; the ends stay put
function rounded(p, closed) {
  for (let k = 0; k < 2; k++) { const o = closed ? [] : [p[0]], n = p.length; for (let i = 0; i < n - 1; i++) { const a = p[i], b = p[i + 1], q = Math.min(0.25, 6 / (hyp(a, b) || 1)), m = t => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]; if (closed || i > 0) o.push(m(q)); if (closed || i < n - 2) o.push(m(1 - q)); } if (closed) o.push(o[0]); else o.push(p[n - 1]); p = o; }
  return p;
}
function resample(p, step) { const s = [0]; for (let i = 1; i < p.length; i++) s.push(s[i - 1] + hyp(p[i], p[i - 1])); const L = s.at(-1), n = Math.max(1, Math.round(L / step)), o = []; for (let k = 0, i = 0; k <= n; k++) { const d = L * k / n; while (i < p.length - 2 && s[i + 1] < d) i++; const t = (d - s[i]) / (s[i + 1] - s[i] || 1); o.push([p[i][0] + (p[i + 1][0] - p[i][0]) * t, p[i][1] + (p[i + 1][1] - p[i][1]) * t]); } return o; }
for (const w of ways) { w.line = rounded(w.ids.map(i => nodes.get(i).p), w.closed); w.fine = resample(w.line, 3); w.z = w.fine.map(q => base(...q, calm)); }
const inBox = ([x, y], m = 0) => x > X0 - m && x < X0 + SIZE + m && y > Y0 - m && y < Y0 + SIZE + m;
const roads = ways.filter(w => w.fine.some(q => inBox(q, 20)));

// ---------- 4. Height grid: level across each road, then back to the hillside
const far = new Float32Array((FN + 1) ** 2); for (let r = 0; r <= FN; r++) for (let c = 0; c <= FN; c++) far[r * (FN + 1) + c] = base(FX0 + c * FAR, FY0 + r * FAR);
// Same triangles as the drawing: each square is cut from its south-west to its north-east corner
const tri = (g, n, cell, x0, y0) => (x, y) => { const u = clamp((x - x0) / cell, 0, n - 1e-6), v = clamp((y - y0) / cell, 0, n - 1e-6), c = Math.floor(u), r = Math.floor(v), a = u - c, b = v - r, q = r * (n + 1) + c, sw = g[q], se = g[q + 1], nw = g[q + n + 1], ne = g[q + n + 2]; return a > b ? sw + (se - sw) * a + (ne - se) * b : sw + (ne - nw) * a + (nw - sw) * b; };
const farAt = tri(far, FN, FAR, FX0, FY0), H = new Float32Array((N + 1) ** 2);
const buckets = new Map(), key = (x, y) => Math.floor(x / 24) + ',' + Math.floor(y / 24);
roads.forEach(w => w.fine.forEach((q, i) => { const k = key(...q); if (!buckets.has(k)) buckets.set(k, []); buckets.get(k).push([w, i]); }));
function nearRoads(x, y) { const best = new Map(); for (let a = -1; a <= 1; a++) for (let b = -1; b <= 1; b++) for (const [w, i] of buckets.get(key(x + a * 24, y + b * 24)) || []) { const d = Math.hypot(w.fine[i][0] - x, w.fine[i][1] - y), o = best.get(w); if (!o || d < o.d) best.set(w, { d, i }); } return best; }
for (let r = 0; r <= N; r++) for (let c = 0; c <= N; c++) {
  const x = X0 + c * CELL, y = Y0 + r * CELL, h0 = base(x, y); let sw = 0, sz = 0, keep = 1;
  for (const [w, { d, i }] of nearRoads(x, y)) { // the height at the nearest point of the centre line
    const p = w.fine[i], j = i ? i - 1 : 1, q = w.fine[j], L = hyp(p, q) || 1, t = clamp(((x - p[0]) * (p[0] - q[0]) + (y - p[1]) * (p[1] - q[1])) / (L * L), -0.5, 0.5), z = w.z[i] + (w.z[i] - w.z[j]) * t, edge = w.hw + (w.kind === 'service' ? 1 : 4), k = 1 / (0.5 + d) ** 4;
    sw += k; sz += k * z; keep = Math.min(keep, smooth(edge, edge + 14, d));
  }
  const h = sw ? sz / sw * (1 - keep) + h0 * keep : h0, rim = Math.min(x - X0, X0 + SIZE - x, y - Y0, Y0 + SIZE - y);
  H[r * (N + 1) + c] = farAt(x, y) + (h - farAt(x, y)) * smooth(0, 48, rim);
}
const groundZ = tri(H, N, CELL, X0, Y0);

// ---------- 5. Tracks: shortest way along real streets, on the right-hand side
const graph = new Map(), link = (a, b, w, d) => { if (!graph.has(a)) graph.set(a, []); graph.get(a).push([b, w, d]); };
for (const w of ways) if (!w.barred) for (let i = 1; i < w.ids.length; i++) { const [a, b] = [w.ids[i - 1], w.ids[i]], d = hyp(nodes.get(a).p, nodes.get(b).p); link(a, b, w, d); if (!w.one) link(b, a, w, d); }
const closest = q => [...graph.keys()].reduce((m, i) => { const d = hyp(nodes.get(i).p, q); return d < m[1] ? [i, d] : m; }, [0, 1e9])[0];
function hop(from, to) { const D = new Map([[from, 0]]), prev = new Map(), open = new Set([from]); while (open.size) { let u = null; for (const i of open) if (u === null || D.get(i) < D.get(u)) u = i; open.delete(u); if (u === to) break; for (const [v, w, d] of graph.get(u) || []) { const n = D.get(u) + d; if (n < (D.get(v) ?? 1e9)) { D.set(v, n); prev.set(v, [u, w]); open.add(v); } } } const o = []; for (let v = to; v !== from;) { const e = prev.get(v); if (!e) throw new Error('No way between two route points'); o.unshift([e[0], v, e[1]]); v = e[0]; } return o; }
function trackOf({ via, from = 0, to = 0 }) {
  const ids = via.map(closest), legs = ids.slice(1).flatMap((b, i) => hop(ids[i], b)), pts = [nodes.get(legs[0][0]).p, ...legs.map(l => nodes.get(l[1]).p)], off = legs.map(l => l[2].one ? (l[2].kind === 'main' && !l[2].ring && l[2].lanes > 1 ? conf.oneWayOffset || 0 : 0) : conf.laneOffset), nor = legs.map((l, i) => { const [a, b] = [pts[i], pts[i + 1]], d = hyp(a, b); return [(b[1] - a[1]) / d, -(b[0] - a[0]) / d]; }), o = [];
  for (let i = 0; i < pts.length; i++) { const A = nor[Math.max(0, i - 1)], B = nor[Math.min(nor.length - 1, i)], m = [A[0] + B[0], A[1] + B[1]], l = Math.hypot(...m) || 1, cos = Math.max(0.6, l / 2), d = (off[Math.max(0, i - 1)] + off[Math.min(off.length - 1, i)]) / 2; o.push([pts[i][0] + m[0] / l * d / cos, pts[i][1] + m[1] / l * d / cos]); }
  let p = resample(o, 1); const s = 3.2, R = 10, src = p; p = src.map((q, i) => { const r = Math.min(R, i, src.length - 1 - i); let w = 0, x = 0, y = 0; for (let k = -r; k <= r; k++) { const g = Math.exp(-k * k / (2 * s * s)); w += g; x += src[i + k][0] * g; y += src[i + k][1] * g; } return [x / w, y / w]; });
  p = p.slice(from, p.length - to); return { p: resample(p, 1.5), streets: [...new Set(legs.map(l => l[2].name).filter(Boolean))] };
}
const tracks = Object.fromEntries(Object.entries(conf.tracks).map(([k, t]) => [k, trackOf(t)]));

// ---------- 6. Road surfaces: join all the roads into one shape, round the corners, cut it to fit the ground
const K = 1000, toC = p => p.map(([x, y]) => ({ X: Math.round((x - X0) * K), Y: Math.round((y - Y0) * K) })), { ClipType: CT, PolyType: PT, PolyFillType: PF, JoinType: JT, EndType: ET } = C;
const op = (type, a, b) => { const c = new C.Clipper(), o = []; if (a.length) c.AddPaths(a, PT.ptSubject, true); if (b?.length) c.AddPaths(b, PT.ptClip, true); c.Execute(type, o, PF.pftNonZero, PF.pftNonZero); return o; };
const grow = (paths, d, end = ET.etClosedPolygon) => { const c = new C.ClipperOffset(2, 0.03 * K), o = []; c.AddPaths(paths, JT.jtRound, end); c.Execute(o, d * K); return o; };
const union = (...l) => op(CT.ctUnion, l.flat()), fillet = (p, r) => grow(grow(p, r), -r);
const lay = (list, extra) => union(...list.map(w => grow([toC(w.line)], w.hw + extra, w.bays ? ET.etOpenButt : ET.etOpenRound)));
const paved = roads.filter(w => !w.dirt), dirtR = roads.filter(w => w.dirt), walked = paved.filter(w => w.kind !== 'service' && w.kind !== 'park'), park = paved.filter(w => w.kind === 'park');
let asphalt = fillet(lay(paved, 0), 2);
const degree = new Map(); for (const w of walked) if (!w.one) w.ids.forEach((i, k) => degree.set(i, (degree.get(i) || 0) + (k && k < w.ids.length - 1 ? 2 : 1)));
const near1 = i => walked.some(w => w.one && w.ids.includes(i));
for (const [i, d] of degree) if (d >= 3 && !near1(i)) { const disc = r => { const [x, y] = nodes.get(i).p; return [toC(Array.from({ length: 40 }, (_, k) => [x + r * Math.cos(k * Math.PI / 20), y + r * Math.sin(k * Math.PI / 20)]))]; }; const here = lay(walked.filter(w => w.ids.includes(i)), 0); asphalt = union(asphalt, op(CT.ctIntersection, fillet(op(CT.ctIntersection, here, disc(30)), 8), disc(20))); }
const box = [toC([[X0, Y0], [X0 + SIZE, Y0], [X0 + SIZE, Y0 + SIZE], [X0, Y0 + SIZE]])];
const yards = SITES.filter(s => FLAT.includes(s.kind)).map(s => { const c = toC(s.p); return C.Clipper.Area(c) < 0 ? c.reverse() : c; });
if (yards.length) asphalt = fillet(union(asphalt, yards), 2);
asphalt = op(CT.ctIntersection, fillet(union(asphalt, ...Object.values(tracks).map(k => grow([toC(k.p)], 1.25, ET.etOpenRound))), 0.6), box); // a car on a track never cuts a corner over grass
const dirt = op(CT.ctDifference, op(CT.ctIntersection, fillet(lay(dirtR, 0), 2), box), asphalt);
let walk = op(CT.ctDifference, op(CT.ctDifference, op(CT.ctIntersection, fillet(lay(walked, 2), 2), box), asphalt), union(dirt, lay(paved.filter(w => w.kind === 'service' || w.kind === 'park'), 0)));
const touched = new Uint8Array((N + 1) ** 2), Q = 60; // positions are saved in steps of 1/60 m
const area = p => Math.abs(p.reduce((s, q) => s + C.Clipper.Area(q), 0));
function mesh(poly) {
  const v = [], ix = [], seen = new Map(), vert = (X, Y) => { const a = Math.round(X / K * Q), b = Math.round(Y / K * Q), k = a * 65536 + b; if (!seen.has(k)) { seen.set(k, v.length / 2); v.push(a, b); } return seen.get(k); };
  const face = (a, b, c) => { const [i, j, k] = [a, b, c].map(q => vert(q.X, q.Y)); if (i === j || j === k || i === k) return; const s = (v[j * 2] - v[i * 2]) * (v[k * 2 + 1] - v[i * 2 + 1]) - (v[k * 2] - v[i * 2]) * (v[j * 2 + 1] - v[i * 2 + 1]); if (s > 0) ix.push(i, j, k); else if (s < 0) ix.push(i, k, j); };
  const P = (c, r) => ({ X: c * CELL * K, Y: r * CELL * K }), mark = (c, r) => { for (const q of [0, 1, N + 1, N + 2]) touched[r * (N + 1) + c + q] = 1; };
  const go = (part, c, r, n) => {
    const sq = [[P(c, r), P(c + n, r), P(c + n, r + n), P(c, r + n)]], cut = op(CT.ctIntersection, part, sq), a = area(cut); if (a < 2000) return;
    if (a > (n * CELL * K) ** 2 - 100) { for (let y = r; y < r + n; y++) for (let x = c; x < c + n; x++) { mark(x, y); face(P(x, y), P(x + 1, y), P(x + 1, y + 1)); face(P(x, y), P(x + 1, y + 1), P(x, y + 1)); } return; }
    if (n > 1) { const h = n / 2; go(cut, c, r, h); go(cut, c + h, r, h); go(cut, c, r + h, h); go(cut, c + h, r + h, h); return; }
    mark(c, r);
    for (const t of [[P(c, r), P(c + 1, r), P(c + 1, r + 1)], [P(c, r), P(c + 1, r + 1), P(c, r + 1)]]) {
      const cl = new C.Clipper(), tree = new C.PolyTree(); cl.AddPaths(cut, PT.ptSubject, true); cl.AddPaths([t], PT.ptClip, true); cl.Execute(CT.ctIntersection, tree, PF.pftNonZero, PF.pftNonZero);
      for (const ex of C.JS.PolyTreeToExPolygons(tree)) { const vec = l => l.map(q => new Vector2(q.X, q.Y)), hs = ex.holes || []; for (const f of ShapeUtils.triangulateShape(vec(ex.outer), hs.map(vec))) { const pts = [ex.outer, ...hs].flat(); face(...f.map(i => pts[i])); } }
    }
  };
  go(poly, 0, 0, N); return { v: Uint16Array.from(v), i: v.length / 2 > 65535 ? Uint32Array.from(ix) : Uint16Array.from(ix) };
}
// Outlines for kerbs, except along the border of the area
function outline(paths) { const o = []; for (const p of paths) for (let i = 0; i < p.length; i++) { const a = p[i], b = p[(i + 1) % p.length], onRim = ['X', 'Y'].some(k => a[k] === b[k] && (a[k] < 5 || a[k] > SIZE * K - 5)); if (onRim) continue; const n = Math.max(1, Math.ceil(Math.hypot(b.X - a.X, b.Y - a.Y) / K / 3)); for (let k = 0; k < n; k++) o.push(...[k / n, (k + 1) / n].flatMap(t => [Math.round((a.X + (b.X - a.X) * t) / K * Q), Math.round((a.Y + (b.Y - a.Y) * t) / K * Q)])); } return Uint16Array.from(o); }

const route = tracks.route.p, marks = {};
for (const [k, m] of Object.entries(conf.marks)) { let best = 1e9, i = 0; route.forEach((q, j) => { const d = hyp(q, m.at); if (d < best) { best = d; i = j; } }); let s = 0; for (let j = 1; j <= i; j++) s += hyp(route[j], route[j - 1]); marks[k] = +(s - m.back).toFixed(2); }

// ---------- 7. Painted lines: [x0, y0, x1, y1, width] in cm, and the practice crossing and stop lines
const paint = [], line2 = (a, b, w) => paint.push(...[...a, ...b, w].map((v, i) => Math.round((i === 4 ? v : i % 2 ? v - Y0 : v - X0) * 50)));
const dirOf = (p, i) => { const a = p[Math.max(0, i - 1)], b = p[Math.min(p.length - 1, i + 1)], d = hyp(a, b) || 1; return [(b[0] - a[0]) / d, (b[1] - a[1]) / d]; };
const along = s => { let d = 0; for (let j = 1; j < route.length; j++) { const l = hyp(route[j], route[j - 1]); if (d + l >= s) { const t = (s - d) / l, u = [(route[j][0] - route[j - 1][0]) / l, (route[j][1] - route[j - 1][1]) / l]; return { p: [route[j - 1][0] + u[0] * l * t, route[j - 1][1] + u[1] * l * t], u, r: [u[1], -u[0]] }; } d += l; } };
const zeb = along(marks.zebra), zc = [zeb.p[0] - zeb.r[0] * conf.laneOffset, zeb.p[1] - zeb.r[1] * conf.laneOffset];
const crossings = [{ c: zc, u: zeb.u, hw: 3.75 }]; let farSide = 5.5;
// On a divided road the crossing goes on over the other half
for (const [w, { d, i }] of nearRoads(...zc)) { const v = [w.fine[i][0] - zc[0], w.fine[i][1] - zc[1]], left = -(v[0] * zeb.r[0] + v[1] * zeb.r[1]); if (w.one && w.kind === 'main' && left > 5 && left < 16 && d > 5) { crossings.push({ c: w.fine[i], u: zeb.u, hw: w.hw }); farSide = left + 5.5; } }
for (const w of walked) w.ids.forEach((i, k) => { const n = nodes.get(i); if (n.tags.highway === 'crossing' && inBox(n.p, -8)) crossings.push({ c: n.p, u: dirOf(w.ids.map(j => nodes.get(j).p), k), hw: w.hw }); });
for (const { c, u, hw } of crossings) for (let a = -hw + 0.5; a < hw - 0.2; a += 1) { const x = c[0] + u[1] * a, y = c[1] - u[0] * a; line2([x - u[0] * 1.6, y - u[1] * 1.6], [x + u[0] * 1.6, y + u[1] * 1.6], 0.5); }
for (const w of walked) {
  if (w.kind !== 'main' || w.ring || (w.one && w.lanes < 2)) continue;
  const p = resample(w.line, 1); for (let i = 3; i + 3 < p.length; i += 9) { // 3 m line, 6 m gap
    const a = p[i], b = p[i + 3], m = p[i + 1], u = dirOf(p, i + 1); if (!inBox(a, -2) || !inBox(b, -2) || crossings.some(q => hyp(q.c, m) < 7)) continue;
    let busy = false; for (const [o, { d, i: j }] of nearRoads(...m)) { if (o === w || o.kind === 'service' || d > o.hw + 1.5) continue; const v = dirOf(o.fine, j), same = Math.abs(u[0] * v[0] + u[1] * v[1]) > 0.94; if (!same || (d > 1.7 && d < o.hw + 1.5)) busy = true; }
    if (!busy) line2(a, b, 0.12);
  }
}
const across = (s, l, r, w) => { const q = along(s); line2([q.p[0] - q.r[0] * l, q.p[1] - q.r[1] * l], [q.p[0] + q.r[0] * r, q.p[1] + q.r[1] * r], w); };
across(marks.stop, 1.75, 1.7, 0.4); across(marks.zebra - 3, 1.75, 1.7, 0.3);
for (let a = -1.9; a < 2; a += 0.9) { const q = along(marks.give); line2([q.p[0] + q.r[0] * a, q.p[1] + q.r[1] * a], [q.p[0] + q.r[0] * (a + 0.5), q.p[1] + q.r[1] * (a + 0.5)], 0.35); }

// ---------- 8. Buildings. bInfo holds for each one: points, floors, wall style, roof (0 flat, 1 sloping), colour number
const STYLE = { plaster: 0, brick: 1, office: 2, glass: 3, balcony: 4 }, bPts = [], bInfo = [], landmarks = [], solid = [], tally = { near: 0, around: 0, doubtful: 0, 'on a road': 0 };
const local = houses.list.map(b => ({ ...b, p: b.ring.slice(0, -1).map(([lon, lat]) => [(lon - LO) * MX, (lat - LA) * MY]) }));
for (const b of local) {
  let p = simple(b.p, 0.35), size = Math.abs(areaOf(p)); if (p.length < 3 || size < 12) continue;
  const mid = p.reduce((s, q) => [s[0] + q[0] / p.length, s[1] + q[1] / p.length], [0, 0]), near = inBox(mid), seed = Math.abs(Math.round(mid[0] * 7.3) * 31 + Math.round(mid[1] * 5.1) * 17);
  const mark = conf.landmarks?.find(l => b.id.startsWith(l.osm + '@') || b.id === l.osm); if (mark) { solid.push(p); landmarks.push({ kind: mark.kind, x: +mid[0].toFixed(1), y: +mid[1].toFixed(1), r: +Math.sqrt(size / Math.PI).toFixed(1), height: mark.height }); }
  if (SITES.some(s => inPoly(s.p, ...mid))) continue; // drawn by hand in src/world/places.js
  // Found by a computer only: keep it when Google's newer map shows a building there too. 93% of hand-mapped houses pass this limit
  if (b.from !== 'OpenStreetMap' && !(b.seen > 0.15)) { tally.doubtful++; continue; }
  const beside = near ? roads.filter(w => w.fine.some(q => Math.abs(q[0] - mid[0]) < 60 && Math.abs(q[1] - mid[1]) < 60 && p.some(a => hyp(a, q) < 30))) : [];
  if (beside.length) { // only the roads close by, with their pavements
    const roadway = union(...beside.map(w => grow([toC(w.line)], w.hw + (w.kind === 'service' ? 0.3 : 2.4), ET.etOpenRound))), over = op(CT.ctIntersection, [toC(p)], roadway), part = area(over) / (size * K * K); if (part > 0.4) { tally['on a road']++; continue; }
    if (part > 0.002) { const cut = op(CT.ctDifference, [toC(p)], roadway).filter(q => C.Clipper.Area(q) > 0).sort((q, r) => C.Clipper.Area(r) - C.Clipper.Area(q))[0]; if (!cut) continue; p = simple(cut.map(q => [q.X / K + X0, q.Y / K + Y0]), 0.35); size = areaOf(p); if (size < 12 || p.length < 3) continue; }
  }
  const floors = floorsOf(b, size), rect = rectOf(p), tidy = size / rect.A > 0.82, slope = !mark && floors <= 2 && size < 700 && (tidy || !near);
  if (slope || !near) p = rect.r; if (p.length > 120) continue;
  const big = size > 350, style = mark ? 5 : /hotel|apartments/.test(b.kind) && floors > 1 ? STYLE.balcony : floors >= 4 ? (seed % 3 ? STYLE.glass : STYLE.balcony) : floors >= 2 && big ? STYLE.office : seed % 10 < 3 ? STYLE.brick : STYLE.plaster;
  if (mark) continue; const shape = conf.shapes?.[b.id.split('@')[0]]; if (shape) { solid.push(p); landmarks.push({ kind: shape, p: p.map(q => q.map(v => +v.toFixed(1))) }); continue; } // drawn by hand in src/world/landmarks.js
  if (near || inBox(p[0])) solid.push(p);
  for (const [x, y] of p) bPts.push(Math.round(x * 10), Math.round(y * 10)); bInfo.push(p.length, floors, style, slope ? 1 : 0, seed % 251); tally[near ? 'near' : 'around']++;
}

for (const s of SITES) { const p = areaOf(s.p) < 0 ? [...s.p].reverse() : s.p; if (!FLAT.includes(s.kind)) solid.push(p); landmarks.push({ kind: s.kind, height: s.height, ...(s.kind === 'buspark' ? { yard: p } : { p }) }); }
// Buses waiting in rows in a bus park, side by side along its longest edge. The places are ours
for (const l of landmarks) if (l.yard) {
  const p = l.yard, e = p.map((a, i) => { const b = p[(i + 1) % p.length]; return [hyp(a, b), Math.atan2(b[1] - a[1], b[0] - a[0])]; }).sort((a, b) => b[0] - a[0])[0][1], c = Math.cos(e), s = Math.sin(e), u = p.map(q => q[0] * c + q[1] * s), v = p.map(q => -q[0] * s + q[1] * c); let seed = 5; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647; l.buses = [];
  for (let b = Math.min(...v) + 9, row = 0; b < Math.max(...v) - 7; b += row++ % 2 ? 18 : 10) for (let a = Math.min(...u) + 5; a < Math.max(...u) - 4; a += 3.5) {
    const x = a * c - b * s, y = a * s + b * c; if (rnd() < 0.42 || l.buses.length >= 110) continue; const spots = [-5.6, -2.8, 0, 2.8, 5.6].flatMap(k => [-1.7, 1.7].map(w => [x - s * k + c * w, y + c * k + s * w]));
    if (!spots.every(q => inPoly(p, ...q) && toEdge(p, ...q) > 1.4 && !solid.some(h => inPoly(h, ...q))) || Object.values(tracks).some(t => t.p.some(q => hyp(q, [x, y]) < 9))) continue; l.buses.push([+x.toFixed(1), +y.toFixed(1), +(e + Math.PI / 2 + (rnd() < 0.5 ? Math.PI : 0)).toFixed(2), Math.floor(rnd() * 90)]);
  }
  delete l.yard;
}
// ---------- 9. Beside the road: islands, kerbs, flower beds, trees, street names, green signs
const wet = [...asphalt, ...dirt], onWay = ([x, y]) => { let k = false; const X = (x - X0) * K, Y = (y - Y0) * K; for (const q of wet) for (let i = 0, j = q.length - 1; i < q.length; j = i++) if ((q[i].Y > Y) !== (q[j].Y > Y) && X < (q[j].X - q[i].X) * (Y - q[i].Y) / (q[j].Y - q[i].Y) + q[i].X) k = !k; return k; };
const guides = conf.guides.map(g => { // moved along the road until both posts stand free
  const want = marks[g.mark] + g.after, go = [0, ...Array.from({ length: 10 }, (_, i) => [(i + 1) * 4, (i + 1) * -4]).flat()].find(o => { const q = along(want + o); return q && [3.6, 3.9, 4.7, 5.5, 5.8].every(d => { const p = [q.p[0] + q.r[0] * d, q.p[1] + q.r[1] * d]; return !onWay(p) && !solid.some(h => inPoly(h, ...p)); }); }); if (go === undefined) throw new Error('No free place for the green sign near ' + g.mark);
  return { s: +(want + go).toFixed(1), lines: g.lines };
});
const side = streetSide({ K, Q, X0, Y0, SIZE, tools: { op, grow, union, fillet, lay, toC }, park, walked, lawn: conf.grounds?.lawn, fountain: conf.fountain, line2, roads, asphalt, walk, dirt, box, houses: solid, trees: mapTrees.map(([lon, lat]) => [(lon - LO) * MX, (lat - LA) * MY]), along, marks, guides, nodes, inBox, nearRoads, resample });
walk = side.walk;
// Where the pavement ends at grass: a plain low edge
const rimOf = outline(walk), walkEdge = []; for (let i = 0; i < rimOf.length; i += 4) { const [a, b, c, f] = Array.from(rimOf.subarray(i, i + 4), v => v / Q), l = Math.hypot(c - a, f - b) || 1; if (!side.soft((a + c) / 2 + (f - b) / l * 0.3 + X0, (b + f) / 2 - (c - a) / l * 0.3 + Y0)) walkEdge.push(...rimOf.subarray(i, i + 4)); }

// ---------- 10. Save
if (conf.fountain) landmarks.push({ kind: 'fountain', at: conf.fountain, p: Array.from({ length: 10 }, (_, i) => [0, 1].map(k => +(conf.fountain[k] + 6.6 * [Math.cos, Math.sin][k](i / 5 * Math.PI)).toFixed(1))) });
const skyline = await horizonRaw(`${raw}/horizon.json`, fresh, conf.origin, conf.eye, base(...conf.eye) + 4);
const parts = { asphalt: mesh(asphalt), dirt: mesh(dirt), walk: mesh(walk), grass: mesh(side.grass), bed: mesh(side.bed) }, zero = Math.round(groundZ(...route[0])), cm = g => Int16Array.from(g, v => Math.round((v - zero) * 100));
const FARSTEP = 40; // far hills are saved in steps of 1/40 m, the ground of the square in cm
if (Math.max(...[...H].map(v => Math.abs(v - zero))) > 327 || Math.max(...[...far].map(v => Math.abs(v - zero))) > 32767 / FARSTEP) throw new Error('Hills too high for the file format');
const flat = p => Int32Array.from(p.flatMap(([x, y]) => [Math.round(x * 1000), Math.round(y * 1000)]));
const arrays = { heights: cm(H), far: Int16Array.from(far, v => Math.round((v - zero) * FARSTEP)), touched, paint: Int32Array.from(paint), walkEdge: Uint16Array.from(walkEdge), kerb: side.kerb, trees: side.trees, fences: side.fences, parked: side.parked, sky: Int16Array.from(skyline.flat(), v => Math.round(v * 1e4)), bPts: Int16Array.from(bPts), bInfo: Uint8Array.from(bInfo) };
for (const [k, m] of Object.entries(parts)) { arrays[k + 'V'] = m.v; arrays[k + 'I'] = m.i; }
for (const [k, t] of Object.entries(tracks)) arrays[k] = flat(t.p);
const head = {
  name, title: conf.title, origin: conf.origin, built: new Date().toISOString().slice(0, 10), mapDate: osm.osm3s?.timestamp_osm_base,
  buildings: houses.release, landmarks, plates: side.plates, guides, lawn: conf.grounds?.lawn, rings: RINGS, directions: DIRS, downtown: conf.downtown && [(conf.downtown[1] - LO) * MX, (conf.downtown[0] - LA) * MY].map(Math.round),
  licence: 'Roads: © OpenStreetMap contributors, ODbL 1.0, https://www.openstreetmap.org/copyright . Buildings: Overture Maps Foundation, © OpenStreetMap contributors, Microsoft, Google Open Buildings, ODbL 1.0. Building heights: Google Open Buildings 2.5D Temporal, CC BY 4.0. Hills: produced using Copernicus WorldDEM-30 © DLR e.V. 2010-2014 and © Airbus Defence and Space GmbH 2014-2018 provided under COPERNICUS by the European Union and ESA; all rights reserved. The organisations in charge of the Copernicus programme by law or by delegation do not incur any liability for any use of the Copernicus WorldDEM-30.',
  x0: X0, y0: Y0, cell: CELL, n: N, farX0: FX0, farY0: FY0, farCell: FAR, farN: FN, farStep: FARSTEP, step: Q, zero, marks, ring: conf.ring !== false, laneOffset: conf.laneOffset, crossing: { c: zc.map(v => +v.toFixed(2)), u: zeb.u.map(v => +v.toFixed(4)), hw: 3.75, far: +farSide.toFixed(1) }, streets: tracks.route.streets, arrays: {}
};
let at = 0; const chunks = []; for (const [k, a] of Object.entries(arrays)) { const b = Buffer.from(a.buffer, a.byteOffset, a.byteLength), padn = (4 - b.length % 4) % 4; head.arrays[k] = [a.constructor.name, at, a.length]; chunks.push(b, Buffer.alloc(padn)); at += b.length + padn; }
let hj = Buffer.from(JSON.stringify(head)); hj = Buffer.concat([hj, Buffer.alloc((4 - hj.length % 4) % 4, ' ')]); const len = Buffer.alloc(4); len.writeUInt32LE(hj.length);
fs.mkdirSync('public/areas', { recursive: true }); fs.writeFileSync(`public/areas/${name}.bin`, Buffer.concat([len, hj, ...chunks]));

// ---------- 11. Report, and a small map to look at
const zs = route.map(q => groundZ(...q)), len2 = route.slice(1).reduce((s, q, i) => s + hyp(q, route[i]), 0); let steep = 0, worst = 0; for (let i = 2; i < route.length; i++) { const g = Math.abs(zs[i] - zs[i - 2]) / hyp(route[i], route[i - 2]); if (g > steep) { steep = g; worst = i; } }
console.log(`${conf.title}\n  streets on the route: ${tracks.route.streets.join(', ')}\n  route ${Math.round(len2)} m, from ${zs[0].toFixed(0)} m to ${zs.at(-1).toFixed(0)} m high, steepest ${(steep * 100).toFixed(1)}% at ${route[worst].map(Math.round)}\n  marks ${JSON.stringify(marks)}`);
console.log(`  buildings: ${JSON.stringify(tally)}, landmarks ${landmarks.map(l => l.kind)}`);
console.log('  beside the road:', JSON.stringify(side.report));
for (const [k, m] of Object.entries(parts)) console.log(`  ${k}: ${m.v.length / 2} points, ${m.i.length / 3} triangles`);
console.log(`  saved public/areas/${name}.bin, ${Math.round(fs.statSync(`public/areas/${name}.bin`).size / 1024)} kB`);
const svg = (p, f) => `<path fill="${f}" fill-rule="evenodd" d="${p.map(q => 'M' + q.map(v => `${(v.X / K).toFixed(1)} ${(SIZE - v.Y / K).toFixed(1)}`).join('L') + 'Z').join('')}"/>`, tr = (t, c) => `<polyline fill="none" stroke="${c}" stroke-width="1.2" points="${t.p.map(([x, y]) => `${(x - X0).toFixed(1)},${(SIZE - y + Y0).toFixed(1)}`).join(' ')}"/>`;
fs.writeFileSync(`${raw}/map.svg`, `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${SIZE} ${SIZE}" style="background:#7fa85a">${svg(walk, '#b98a6a')}${svg(dirt, '#a9643e')}${svg(asphalt, '#444')}${svg(side.grass, '#9fd66a')}${svg(side.bed, '#e5508c')}${Array.from({ length: side.trees.length / 4 }, (_, i) => `<circle cx="${side.trees[i * 4] / 10 - X0}" cy="${SIZE - side.trees[i * 4 + 1] / 10 + Y0}" r="1.6" fill="${side.trees[i * 4 + 2] ? '#1d5c1d' : '#00e0a0'}"/>`).join('')}${side.plates.map(p => `<circle cx="${p.x - X0}" cy="${SIZE - p.y + Y0}" r="1.4" fill="#fff" stroke="#00f"/>`).join('')}${tr(tracks.oncoming, '#4af')}${tr(tracks.crosser, '#f6f')}${tr(tracks.route, '#ff0')}</svg>`);
