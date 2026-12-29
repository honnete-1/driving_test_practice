// Big places in the other parts of Kigali: stadiums, the arena, markets, a mosque, the city tower and the bus parks.
// Outlines are from the map (tools/areas). Shapes, heights and colours are ours: they show what kind of place it is, not every detail. No company name is shown.
import * as T from 'three';
import { AREA, groundAt, inBuilding } from '../sim/index.js';
import { canvas, flats, glowing, seeded } from './landmarks.js';
import { WARM, WHITE, dimmed, glows } from './light.js';
import { place, shell } from './mesh.js';

const both = { side: T.DoubleSide };
const middle = p => { const xs = p.map(q => q[0]), ys = p.map(q => q[1]); return [(Math.min(...xs) + Math.max(...xs)) / 2, (Math.min(...ys) + Math.max(...ys)) / 2]; };
// Drops corners that are nearly straight, then rounds the rest, so a stadium looks curved
const smooth = (p, times) => { for (let k = 0; k < times; k++) p = p.flatMap((a, i) => { const b = p[(i + 1) % p.length], m = t => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]; return [m(0.25), m(0.75)]; }); return p; };
const scale = (p, m, k) => p.map(([x, y]) => [m[0] + (x - m[0]) * k, m[1] + (y - m[1]) * k]);
// A sloping strip between two outlines with the same number of points
function band(f, A, za, B, zb, wide, v0 = 0, v1 = 1) { let u = 0; A.forEach((a, i) => { const j = (i + 1) % A.length, w = u + Math.hypot(A[j][0] - a[0], A[j][1] - a[1]) / wide; f.face([[...a, za], [...A[j], za], [...B[j], zb], [...B[i], zb]], [[u, v0], [w, v0], [w, v1], [u, v1]]); u = w; }); }
const plain = (c, more = {}) => new T.MeshLambertMaterial({ color: c, ...more });

const seats = canvas(256, 256, (c, w, h) => { const rnd = seeded(12), col = [[20, 92, 168], [240, 200, 40], [30, 124, 70]]; for (let r = 0; r < 32; r++) for (let i = 0; i < 64; i++) { const q = col[r < 13 ? 0 : r < 20 ? 1 : 2], v = 0.72 + rnd() * 0.4; c.fillStyle = i % 32 === 0 ? '#c9c6bd' : `rgb(${q.map(n => Math.min(255, n * v)).join()})`; c.fillRect(i * w / 64, r * h / 32, w / 64, h / 32 - 2); } });
function pitch(group, m, p, z) { // grass with white lines, turned along the long side
  let best = [0, 1, 0]; for (const a of p) for (const b of p) { const d = Math.hypot(a[0] - b[0], a[1] - b[1]); if (d > best[2]) best = [a[0] - b[0], a[1] - b[1], d]; }
  const [ux, uy] = [best[0] / best[2], best[1] / best[2]], L = 50, B = 32, at = (u, v) => [m[0] + ux * u - uy * v, m[1] + uy * u + ux * v, z], f = flats(); f.face([at(-L, -B), at(L, -B), at(L, B), at(-L, B)], [[0, 0], [1, 0], [1, 1], [0, 1]]);
  const map = canvas(512, 320, (c, w, h) => { for (let i = 0; i < 10; i++) { c.fillStyle = i % 2 ? '#4f9a3c' : '#5aa845'; c.fillRect(i * w / 10, 0, w / 10 + 1, h); } c.strokeStyle = '#f2f6ee'; c.lineWidth = 3; c.strokeRect(12, 12, w - 24, h - 24); c.beginPath(); c.moveTo(w / 2, 12); c.lineTo(w / 2, h - 12); c.stroke(); c.beginPath(); c.arc(w / 2, h / 2, 42, 0, 7); c.stroke(); for (const x of [12, w - 88]) c.strokeRect(x, h / 2 - 90, 76, 180); }), o = f.mesh(new T.MeshLambertMaterial({ map })); o.castShadow = false; group.add(o); return { at, ux, uy };
}
// Tall masts with a bank of lamps that light the pitch in the evening
function masts(group, spots, high, lit) { const g = shell(); for (const [x, y] of spots) { const z = groundAt(x, y); g.add(new T.CylinderGeometry(0.22, 0.5, high, 8), 0xb9bfc3, place(x, z + high / 2, -y)); g.add(new T.BoxGeometry(4.2, 2.6, 0.5), 0xdfe4e6, place(x, z + high, -y, 0, Math.atan2(x, y))); lit.ball(x, z + high, -y, 13, WHITE); } const m = new T.Mesh(g.geometry(), plain(0xffffff, { vertexColors: true })); group.add(m); }

// The national stadium: a high ring with slanting ribs, stands all round and a light roof
function stadium(group, { p: raw, height: H }, lit) {
  const p = smooth(raw, 1), m = middle(p), z = Math.min(...p.map(q => groundAt(...q))), wall = night => canvas(512, 256, (c, w, h) => {
    const rnd = seeded(5); c.fillStyle = night ? '#000' : '#d9d3c4'; c.fillRect(0, 0, w, h); for (let i = 0; i < 16; i++) { c.fillStyle = night ? `rgb(255,${168 + rnd() * 50},${70 + rnd() * 60})` : '#3b444a'; c.fillRect(i * 32 + 5, h * 0.72, 22, h * 0.22); c.fillStyle = night ? '#4a2c10' : '#8f8878'; c.beginPath(); c.moveTo(i * 32, h * 0.66); c.lineTo(i * 32 + 16, 8); c.lineTo(i * 32 + 24, 8); c.lineTo(i * 32 + 12, h * 0.66); c.fill(); } if (!night) { c.fillStyle = '#efece3'; c.fillRect(0, h * 0.66, w, 9); c.fillRect(0, 0, w, 10); } });
  const out = flats(); out.wall(p, q => groundAt(...q) - 1, z + H * 0.72, 26); group.add(out.mesh(glowing(wall(false), wall(true), 0xb8a070)));
  const inside = flats(); band(inside, scale(p, m, 0.56), z + 1.6, scale(p, m, 0.97), z + H * 0.7, 30); group.add(inside.mesh(plain(0xffffff, { map: seats, ...both })));
  const top = flats(); band(top, scale(p, m, 1.03), z + H * 0.84, scale(p, m, 0.66), z + H, 8); band(top, scale(p, m, 1.03), z + H * 0.74, scale(p, m, 1.03), z + H * 0.84, 8); group.add(top.mesh(plain(0xf3f4f2, { ...both, map: canvas(128, 64, (c, w, h) => { c.fillStyle = '#fff'; c.fillRect(0, 0, w, h); c.fillStyle = '#b9bfc2'; c.fillRect(0, 0, 4, h); c.fillStyle = '#dde1e2'; c.fillRect(64, 0, 3, h); c.fillRect(0, h / 2, w, 1); c.fillStyle = '#c6cbcd'; c.fillRect(0, h - 5, w, 5); }) })));
  const posts = shell(); p.forEach(([x, y], i) => { if (i % 2) return; const [a, b] = scale([[x, y]], m, 1.02)[0]; posts.add(new T.CylinderGeometry(0.3, 0.3, H * 0.16, 5), 0xe9ebea, place(a, z + H * 0.76, -b)); }); group.add(new T.Mesh(posts.geometry(), plain(0xffffff, { vertexColors: true })));
  const f = flats(); f.roof(scale(p, m, 0.6), z + 1.5); const turf = f.mesh(plain(0xa8523a)); turf.castShadow = false; group.add(turf); pitch(group, m, p, z + 1.6);
  for (let i = 0; i < p.length; i += 3) { const [x, y] = scale([p[i]], m, 0.68)[0]; lit.ball(x, z + H - 0.6, -y, 9, WHITE); }
}
// A smaller football ground: low open stands, one long roof, and four masts
function football(group, { p: raw, height: H }, lit) {
  const p = smooth(raw, 1), m = middle(p), z = Math.min(...p.map(q => groundAt(...q))) + 0.2, w = flats(); w.wall(p, q => groundAt(...q) - 0.6, z + 3.2, 12); band(w, p, z + 3.2, scale(p, m, 0.992), z + 3.2, 12); group.add(w.mesh(plain(0xe9e2cf, both)));
  const floor = flats(); floor.roof(scale(p, m, 0.99), z + 0.15); const o = floor.mesh(plain(0xa8623f)); o.castShadow = false; group.add(o); const { at } = pitch(group, m, p, z + 0.3);
  const s = flats(), roof = flats(); for (const side of [1, -1]) for (let k = 0; k < 9; k++) { const v = side * (38 + k * 1.1), h = z + 0.8 + k * 0.62, a = at(-46, v), b = at(46, v), c = at(46, v + side * 1.1), d = at(-46, v + side * 1.1); s.face([[a[0], a[1], h - 0.62], [b[0], b[1], h - 0.62], [b[0], b[1], h], [a[0], a[1], h]], [[0, 0.1], [3, 0.1], [3, 0.2], [0, 0.2]]); s.face([[a[0], a[1], h], [b[0], b[1], h], [c[0], c[1], h], [d[0], d[1], h]], [[0, k / 9], [3, k / 9], [3, (k + 1) / 9], [0, (k + 1) / 9]]); }
  group.add(s.mesh(plain(0xffffff, { map: seats, ...both }))); { const a = at(-38, 37), b = at(38, 37), c = at(38, 50), d = at(-38, 50); roof.face([[a[0], a[1], z + H + 1.6], [b[0], b[1], z + H + 1.6], [c[0], c[1], z + H], [d[0], d[1], z + H]], [[0, 0], [1, 0], [1, 1], [0, 1]]); roof.face([[d[0], d[1], z], [c[0], c[1], z], [c[0], c[1], z + H], [d[0], d[1], z + H]], [[0, 0], [1, 0], [1, 1], [0, 1]]); } group.add(roof.mesh(plain(0x3d79b5, both)));
  masts(group, [[-56, -44], [56, -44], [56, 52], [-56, 52]].map(([u, v]) => at(u, v)), 24, lit);
}
// The arena: folded panels in white and blue under a low dome
function arena(group, { p: raw, height: H }, lit) {
  const p = smooth(raw, 1), m = middle(p), z = Math.min(...p.map(q => groundAt(...q))), skin = night => canvas(512, 256, (c, w, h) => { const rnd = seeded(23), tone = night ? ['#0b2a5e', '#123f86', '#081a3a', '#2a62b8'] : ['#eef1f2', '#d4dbe0', '#2f6aa8', '#b9c6cf', '#f7f8f7', '#4d86bd']; c.fillStyle = night ? '#000' : '#cfd6da'; c.fillRect(0, 0, w, h); for (let r = 0; r < 5; r++) for (let i = -1; i < 16; i++) for (const k of [0, 1]) { const x = i * 32 + (r % 2) * 16, y = r * h / 5; c.fillStyle = tone[Math.floor(rnd() * tone.length)]; c.beginPath(); if (k) { c.moveTo(x, y); c.lineTo(x + 32, y); c.lineTo(x + 16, y + h / 5); } else { c.moveTo(x + 32, y); c.lineTo(x + 48, y + h / 5); c.lineTo(x + 16, y + h / 5); } c.fill(); } });
  const base = flats(); base.wall(scale(p, m, 0.93), q => groundAt(...q) - 1, z + 5, 14); group.add(base.mesh(glowing(canvas(64, 64, (c, w) => { c.fillStyle = '#3b4852'; c.fillRect(0, 0, w, w); c.fillStyle = '#dfe3e4'; for (let i = 0; i < 4; i++) c.fillRect(i * 16, 0, 2, w); }), canvas(64, 64, (c, w) => { c.fillStyle = '#ffcf86'; c.fillRect(0, 0, w, w); c.fillStyle = '#20140a'; for (let i = 0; i < 4; i++) c.fillRect(i * 16, 0, 3, w); }), 0xa08050)));
  const f = flats(); band(f, scale(p, m, 0.94), z + 4.6, scale(p, m, 1.04), z + H * 0.68, 24, 0, 0.6); band(f, scale(p, m, 1.04), z + H * 0.68, scale(p, m, 0.9), z + H * 0.86, 24, 0.6, 1); group.add(f.mesh(glowing(skin(false), skin(true), 0xffffff, both)));
  const r = flats(); [[0.9, 0.86, 0.6, 0.97], [0.6, 0.97, 0.25, 1.01]].forEach(([a, h, b, k]) => band(r, scale(p, m, a), z + H * h, scale(p, m, b), z + H * k, 20)); r.roof(scale(p, m, 0.25), z + H * 1.01); group.add(r.mesh(plain(0xe4e8ea, both))); for (let i = 0; i < p.length; i += 5) lit.ball(...((q => [q[0], z + 5.4, -q[1]])(scale([p[i]], m, 0.97)[0])), 5, WHITE);
}
// A sports hall with a rounded roof
function hall(group, { p, height: H }) {
  const z = Math.min(...p.map(q => groundAt(...q))), [A, B, , D] = p, L = Math.hypot(B[0] - A[0], B[1] - A[1]), w = flats(), r = flats(), mid = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t], long = L >= Math.hypot(D[0] - A[0], D[1] - A[1]), [a, b, c, d] = long ? p : [p[1], p[2], p[3], p[0]]; if (p.length !== 4) return;
  w.wall(p, q => groundAt(...q) - 1, z + H * 0.65, 12); const N = 9, top = t => z + H * (0.65 + 0.35 * Math.sin(t * Math.PI)); for (let i = 0; i < N; i++) { const s = i / N, t = (i + 1) / N; r.face([[...mid(a, d, s), top(s)], [...mid(b, c, s), top(s)], [...mid(b, c, t), top(t)], [...mid(a, d, t), top(t)]], [[0, s], [1, s], [1, t], [0, t]]); for (const [u, v] of [[a, d], [b, c]]) w.face([[...mid(u, v, s), z + H * 0.65], [...mid(u, v, t), z + H * 0.65], [...mid(u, v, t), top(t)], [...mid(u, v, s), top(s)]], [[s, 0.9], [t, 0.9], [t, 1], [s, 1]]); }
  const look = n => canvas(256, 128, (c, W, h) => { c.fillStyle = n ? '#000' : '#e9e4d6'; c.fillRect(0, 0, W, h); for (let i = 0; i < 8; i++) { c.fillStyle = n ? '#ffc070' : '#4b5b66'; c.fillRect(i * 32 + 5, h * 0.5, 22, h * 0.36); } if (!n) { c.fillStyle = '#2f6aa8'; c.fillRect(0, h * 0.3, W, 9); } }); group.add(w.mesh(glowing(look(false), look(true), 0x9a7a50, both)), r.mesh(plain(0x8fa9b8, both)));
}
// A market: open stalls full of colour below, shops above when it is high, and wide sheet roofs
function market(group, { p, height: H }, lit) {
  const m = middle(p), z = Math.min(...p.map(q => groundAt(...q))), look = n => canvas(512, 256, (c, w, h) => { const rnd = seeded(66), goods = ['#d9482f', '#f0a22e', '#3f8f4a', '#e9d34b', '#7a3f8f', '#2f73b5', '#e8e2d2', '#b5522f']; c.fillStyle = n ? '#1a1008' : '#ddd0b4'; c.fillRect(0, 0, w, h); for (let i = 0; i < 8; i++) { c.fillStyle = n ? `rgb(${190 + rnd() * 65},${120 + rnd() * 60},60)` : '#4a3d33'; c.fillRect(i * 64 + 5, h * 0.24, 54, h * 0.7); for (let k = 0; k < 26; k++) { c.fillStyle = goods[Math.floor(rnd() * goods.length)]; c.globalAlpha = n ? 0.55 : 1; const y = h * (0.56 + rnd() * 0.34); c.fillRect(i * 64 + 7 + rnd() * 42, y, 5 + rnd() * 8, 5 + rnd() * 9); c.globalAlpha = 1; } c.fillStyle = n ? '#5a3010' : goods[(i * 3) % 8]; c.fillRect(i * 64 + 3, h * 0.18, 58, h * 0.13); } });
  const floors = Math.max(1, Math.round(H / 5)), w = flats(); for (let k = 0; k < floors; k++) w.wall(p, k ? z + k * H / floors : q => groundAt(...q) - 0.4, z + (k + 1) * H / floors, 20); group.add(w.mesh(glowing(look(false), look(true), 0xc8a070)));
  const sheet = canvas(64, 64, (c, W) => { for (let i = 0; i < 8; i++) { c.fillStyle = i % 2 ? '#ffffff' : '#c4c4c4'; c.fillRect(i * 8, 0, 8, W); } }), r = flats(); band(r, scale(p, m, 1.03), z + H - 0.2, scale(p, m, 0.72), z + H + 1.9, 3); band(r, scale(p, m, 0.72), z + H + 1.9, scale(p, m, 0.72), z + H + 3, 3); band(r, scale(p, m, 0.76), z + H + 2.9, scale(p, m, 0.05), z + H + 4.4, 3); group.add(r.mesh(plain(0xa9583c, { map: sheet, ...both })));
  for (const [x, y] of scale(p, m, 1.05)) lit.ball(x, z + 4, -y, 4, WARM);
}
// A mosque: pale walls with pointed windows, a green dome and two slim towers
function mosque(group, { p, height: H }, lit) {
  const m = middle(p), z = Math.min(...p.map(q => groundAt(...q))), look = n => canvas(256, 256, (c, w, h) => { c.fillStyle = n ? '#000' : '#f1ead8'; c.fillRect(0, 0, w, h); for (const y of [20, 146]) for (let i = 0; i < 4; i++) { c.fillStyle = n ? '#ffc268' : '#48645a'; c.beginPath(); c.moveTo(i * 64 + 16, y + 92); c.lineTo(i * 64 + 16, y + 36); c.quadraticCurveTo(i * 64 + 18, y + 14, i * 64 + 32, y); c.quadraticCurveTo(i * 64 + 46, y + 14, i * 64 + 48, y + 36); c.lineTo(i * 64 + 48, y + 92); c.fill(); } if (!n) { c.fillStyle = '#5b8f6a'; c.fillRect(0, 124, w, 7); c.fillRect(0, 0, w, 7); } });
  const w = flats(), g = shell(), r = Math.min(7.5, Math.min(...p.map(q => Math.hypot(q[0] - m[0], q[1] - m[1]))) * 0.6); w.wall(p, q => groundAt(...q) - 1, z + H * 0.8, 15); group.add(w.mesh(glowing(look(false), look(true), 0xa08458))); const lid = flats(); lid.roof(p, z + H * 0.8); group.add(lid.mesh(plain(0xe3dcc8)));
  const put = (geo, c, x, h, y) => g.add(geo, c, place(x, h, -y)); put(new T.CylinderGeometry(r, r, 2.4, 24), 0xf1ead8, m[0], z + H * 0.8 + 1.2, m[1]); put(new T.SphereGeometry(r * 1.02, 24, 12, 0, 6.2832, 0, 1.65), 0x3f8f62, m[0], z + H * 0.8 + 2.3, m[1]); put(new T.CylinderGeometry(0.05, 0.2, 2.4, 6), 0xe0c060, m[0], z + H * 0.8 + r + 3.2, m[1]);
  for (const q of [p[0], p[Math.floor(p.length / 2)]]) { const [x, y] = scale([q], m, 0.94)[0]; put(new T.CylinderGeometry(1, 1.35, H * 1.9, 10), 0xf1ead8, x, z + H * 0.95, y); put(new T.CylinderGeometry(1.7, 1.2, 0.8, 10), 0x5b8f6a, x, z + H * 1.75, y); put(new T.ConeGeometry(1.15, 3.6, 10), 0x3f8f62, x, z + H * 1.9 + 1.8, y); lit.ball(x, z + H * 1.8, -y, 5, 0x8dffb0); } const o = new T.Mesh(g.geometry(), plain(0xffffff, { vertexColors: true })); o.castShadow = true; group.add(o);
}
// The highest tower of the city centre: blue glass on a wide base, with a top that rises to one side
function tower(group, { p, height: H }, lit) {
  const m = middle(p), z = Math.min(...p.map(q => groundAt(...q))), glass = n => canvas(512, 512, (c, w, h) => { const rnd = seeded(n ? 9 : 3); c.fillStyle = n ? '#04070c' : '#5f8aa6'; c.fillRect(0, 0, w, h); for (let r = 0; r < 16; r++) for (let i = 0; i < 16; i++) { const v = rnd(); if (n) { if (v > 0.44) continue; c.fillStyle = v < 0.3 ? `rgb(255,${196 + rnd() * 40},${120 + rnd() * 60})` : `rgb(${170 + rnd() * 50},${205 + rnd() * 30},255)`; } else c.fillStyle = `rgb(${74 + v * 44},${120 + v * 46},${150 + v * 48})`; c.fillRect(i * 32 + 2, r * 32 + 3, 29, 23); } if (!n) { c.fillStyle = '#cfdbe0'; for (let r = 0; r < 16; r++) c.fillRect(0, r * 32, w, 2.5); } });
  const mat = dimmed(glowing(glass(false), glass(true), 0x9a8068), 0.3), base = flats(); base.wall(p, q => groundAt(...q) - 1, z + 13, 48, 0, 0.23); group.add(base.mesh(mat)); const deck = flats(); deck.roof(p, z + 13); group.add(deck.mesh(plain(0xc9ccc9)));
  const q = smooth(scale(p, m, 0.66), 2), xs = q.map(a => a[0]), lo = Math.min(...xs), hi = Math.max(...xs), top = a => z + H - 9 + 14 * ((a[0] - lo) / (hi - lo)) ** 1.6, t = flats(); let u = 0;
  q.forEach((a, i) => { const b = q[(i + 1) % q.length], w = u + Math.hypot(b[0] - a[0], b[1] - a[1]) / 48; t.face([[...a, z + 13], [...b, z + 13], [...b, top(b)], [...a, top(a)]], [[u, 0], [w, 0], [w, (top(b) - z - 13) / 56], [u, (top(a) - z - 13) / 56]]); u = w; }); group.add(t.mesh(mat)); const lid = flats(); q.forEach((a, i) => { const b = q[(i + 1) % q.length]; lid.face([[...a, top(a)], [...b, top(b)], [...m, z + H - 6]], [[0, 0], [1, 0], [0.5, 1]]); }); group.add(lid.mesh(plain(0xdde2e2, both)));
  const g = shell(); g.add(new T.CylinderGeometry(0.12, 0.35, 16, 6), 0xd7dbdd, place(m[0], z + H + 1, -m[1])); group.add(new T.Mesh(g.geometry(), plain(0xffffff, { vertexColors: true }))); lit.ball(m[0], z + H + 9, -m[1], 6, 0xff3a26);
}
// Buses waiting in rows, and open roofs for the travellers. Where each one stands is ours
function buses(group, list, east) {
  const g = shell(), dark = 0x1f282e, n = list.length; if (!n) return null; g.add(new T.BoxGeometry(8.2, 2.05, 2.25), 0xffffff, place(0, 1.5, 0)); g.add(new T.BoxGeometry(8.24, 0.2, 2.29), 0x2f7d58, place(0, 1.02, 0)); g.add(new T.BoxGeometry(7.5, 0.72, 2.3), dark, place(-0.1, 1.86, 0)); g.add(new T.PlaneGeometry(2, 1), dark, place(4.115, 1.75, 0, 0, Math.PI / 2)); g.add(new T.PlaneGeometry(1.9, 0.7), dark, place(-4.115, 1.86, 0, 0, -Math.PI / 2)); g.add(new T.BoxGeometry(2.2, 0.22, 1.4), 0xd8dcdc, place(-1, 2.62, 0));
  for (const x of [-2.6, 2.6]) for (const z of [-1.14, 1.14]) g.add(new T.CircleGeometry(0.46, 10), 0x14181b, place(x, 0.46, z * 1.02, 0, z < 0 ? Math.PI : 0)); for (const z of [-0.85, 0.85]) { g.add(new T.PlaneGeometry(0.36, 0.2), 0xf6f3e4, place(4.12, 0.86, z, 0, Math.PI / 2)); g.add(new T.PlaneGeometry(0.24, 0.4), 0xb3231a, place(-4.12, 1.05, z, 0, -Math.PI / 2)); }
  const o = new T.InstancedMesh(g.geometry(), plain(0xffffff, { vertexColors: true }), n), M = new T.Matrix4(), c = new T.Color(), PAINT = [0xf4f4f0, 0xf4f4f0, 0xeef1f3, 0xf2d24a, 0x9fc6e4, 0xe9e5d8, 0xd6e6d2]; list.forEach(([x, y, th, k], i) => { o.setMatrixAt(i, M.makeRotationY(th).setPosition(x + east, groundAt(x + east, y) + 0.02, -y)); o.setColorAt(i, c.set(PAINT[k % PAINT.length])); }); o.computeBoundingSphere(); o.castShadow = true; group.add(o); return o;
}

// The ground of the automated test centre in Busanza: only its outline is from the map. The fence, the lines and the cones are ours. No police name or logo
function testyard(group, { p }) {
  const fence = shell(), paint = flats(), white = 0xe8e6df, up = (x, y, h) => groundAt(x, y) + h;
  p.forEach((a, i) => { const b = p[(i + 1) % p.length], l = Math.hypot(b[0] - a[0], b[1] - a[1]), n = Math.max(1, Math.round(l / 3)), th = Math.atan2(b[1] - a[1], b[0] - a[0]); for (let k = 0; k < n; k++) { const x = a[0] + (b[0] - a[0]) * (k + 0.5) / n, y = a[1] + (b[1] - a[1]) * (k + 0.5) / n, w = l / n; fence.add(new T.BoxGeometry(w, 1.3, 0.2), white, place(x, up(x, y, 0.25), -y, 0, th)); for (const h of [1.25, 1.6, 1.95]) fence.add(new T.BoxGeometry(w, 0.05, 0.05), 0x2f5f8f, place(x, up(x, y, h), -y, 0, th)); fence.add(new T.BoxGeometry(0.09, 1.2, 0.09), 0x2f5f8f, place(a[0] + (b[0] - a[0]) * k / n, up(x, y, 1.45), -(a[1] + (b[1] - a[1]) * k / n), 0, th)); } });
  // A lane that follows the fence inside, with a broken white line, and a row of cones
  const lane = scale(p, middle(p), 0.84); lane.forEach((a, i) => { const b = lane[(i + 1) % lane.length], l = Math.hypot(b[0] - a[0], b[1] - a[1]), ux = (b[0] - a[0]) / l, uy = (b[1] - a[1]) / l; for (let s = 1; s + 3 < l; s += 6) { const q = [[s, -0.07], [s + 3, -0.07], [s + 3, 0.07], [s, 0.07]].map(([u, v]) => { const x = a[0] + ux * u - uy * v, y = a[1] + uy * u + ux * v; return [x, y, up(x, y, 0.05)]; }); if (!q.some(([x, y]) => inBuilding(x, y))) paint.face(q, [[0, 0], [1, 0], [1, 1], [0, 1]]); } });
  const m = middle(p); for (let i = -5; i <= 5; i++) for (const o of [-1.6, 1.6]) { const x = m[0] + o, y = m[1] + i * 3; if (!inBuilding(x, y)) { fence.add(new T.ConeGeometry(0.2, 0.7, 8), 0xe8651e, place(x, up(x, y, 0.36), -y)); fence.add(new T.BoxGeometry(0.42, 0.04, 0.42), 0x26292b, place(x, up(x, y, 0.03), -y)); } }
  group.add(new T.Mesh(fence.geometry(), plain(0xffffff, { vertexColors: true })), paint.mesh(plain(0xf2f2ec, both)));
}

const DRAW = { testyard, stadium, football, arena, hall2: hall, market, mosque, citytower: tower };
export function addPlaces({ pic }, group) {
  const { head } = AREA, east = AREA.x0 - head.x0, lit = glows(pic), move = [];
  for (const l of head.landmarks) { if (DRAW[l.kind]) DRAW[l.kind](group, { ...l, p: l.p.map(([x, y]) => [x + east, y]) }, lit); if (l.buses) { const o = buses(group, l.buses, east); if (o) move.push(o); } }
  if (lit.size()) group.add(lit.mesh());
  return { follow(x, y, detail) { for (const o of move) o.visible = Math.hypot(o.boundingSphere.center.x - x, -o.boundingSphere.center.z - y) < o.boundingSphere.radius + detail; } };
}
