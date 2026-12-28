// The Kigali Convention Centre and what stands around it: the ringed dome, the hall, the curved hotel, the fountain with the statue, flags and parked cars.
// Places and outlines are from the map. Shapes, heights and colours are ours, made while looking at open photos (docs/CREDITS.md). No photo is copied and no company name is shown.
import * as T from 'three';
import { AREA, groundAt } from '../sim/index.js';
import { dimmed } from './light.js';
import { place, shell } from './mesh.js';

export const canvas = (w, h, f) => { const c = document.createElement('canvas'); c.width = w; c.height = h; f(c.getContext('2d'), w, h); const t = new T.CanvasTexture(c); Object.assign(t, { colorSpace: T.SRGBColorSpace, wrapS: T.RepeatWrapping, wrapT: T.RepeatWrapping, anisotropy: 4 }); return t; };
export const seeded = s => () => (s = (s * 16807) % 2147483647) / 2147483647;
// Lights up at dusk with its own picture of lights. See setEvening in light.js
export const glowing = (map, emissiveMap, dusk = 0xffffff, more = {}) => { const m = new T.MeshLambertMaterial({ map, emissiveMap, emissive: 0x000000, ...more }); m.userData.dusk = dusk; return m; };

// Flat pieces with a picture. Points are plan [x, y, height]
export function flats() {
  const pos = [], nor = [], uv = [], ix = [], A = new T.Vector3(), B = new T.Vector3();
  const face = (pts, st) => { const s = pos.length / 3; A.set(pts[1][0] - pts[0][0], pts[1][2] - pts[0][2], pts[0][1] - pts[1][1]); B.set(pts[2][0] - pts[0][0], pts[2][2] - pts[0][2], pts[0][1] - pts[2][1]); A.cross(B).normalize(); pts.forEach(([x, y, z], i) => { pos.push(x, z, -y); nor.push(A.x, A.y, A.z); uv.push(...st[i]); }); for (let i = 2; i < pts.length; i++) ix.push(s, s + i - 1, s + i); };
  // Upright walls around an outline (anticlockwise). wide: metres for one picture. v0, v1: which part of its height
  const wall = (p, low, high, wide, v0 = 0, v1 = 1, inside = false) => { let u = 0; p.forEach((a, i) => { const b = p[(i + 1) % p.length], l = Math.hypot(b[0] - a[0], b[1] - a[1]), w = u + l / wide, z = typeof low === 'function' ? low : () => low; const q = [[...a, z(a)], [...b, z(b)], [...b, high], [...a, high]], t = [[u, v0], [w, v0], [w, v1], [u, v1]]; face(inside ? [q[1], q[0], q[3], q[2]] : q, inside ? [t[1], t[0], t[3], t[2]] : t); u = w; }); };
  const roof = (p, z, scale = 8, hole = []) => { const all = [...p, ...hole], V = l => l.map(q => new T.Vector2(...q)); for (const f of T.ShapeUtils.triangulateShape(V(p), hole.length ? [V(hole)] : [])) face(f.map(i => [...all[i], z]), f.map(i => [all[i][0] / scale, all[i][1] / scale])); };
  const mesh = m => { const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(nor, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2)); g.setIndex(ix); g.computeBoundingSphere(); const o = new T.Mesh(g, m); o.castShadow = o.receiveShadow = true; return o; };
  return { face, wall, roof, mesh };
}

// The dome: panels that lean in, one ring above the other, between dark rails that climb round it like a spiral
const RADIUS = [[0, 0.98], [0.14, 1], [0.27, 0.99], [0.41, 0.92], [0.545, 0.83], [0.68, 0.7], [0.82, 0.54], [0.94, 0.36], [1, 0.25]];
const wideAt = t => { let i = 0; while (i < RADIUS.length - 2 && RADIUS[i + 1][0] < t) i++; const [a, b] = [RADIUS[i], RADIUS[i + 1]]; return a[1] + (b[1] - a[1]) * (t - a[0]) / (b[0] - a[0]); };
function dome(r, high) {
  const TURNS = 9.4, N = 48, clamp = t => Math.max(0, Math.min(1, t)), g = new T.Group(), W = 1024, pos = [], uv = [], ix = [], rail = shell(), rp = [], ri = [];
  const map = canvas(W, W, (c, w, h) => {
    const rnd = seeded(31); for (let x = 0; x < 128; x++) for (let k = 0; k < 2; k++) { const y0 = h * (0.46 + 0.16 * Math.sin(x / 128 * 6.283)), v = Math.floor(rnd() * 16); if (k) { c.fillStyle = `rgb(${150 + v},${140 + v},${122 + v})`; c.fillRect(x * 8, 0, 8, y0); c.fillStyle = 'rgba(70,60,48,.35)'; c.fillRect(x * 8, 0, 1, y0); } else { c.fillStyle = `rgb(${142 + v},${152 + v},${160 + v})`; c.fillRect(x * 8, y0 - 1, 8, h); } }
    c.strokeStyle = 'rgba(240,246,250,.85)'; c.lineWidth = 3; c.beginPath(); for (let x = -8; x < 40; x++) for (const s of [1, -1]) { c.moveTo(x * 32, h); c.lineTo(x * 32 + s * 330, h * 0.5); } c.save(); c.clip(new Path2D(`M0 ${h * 0.63}H${w}V${h}H0z`)); c.stroke(); c.restore();
  });
  const lights = canvas(256, 512, (c, w, h) => { for (let y = 0; y < h; y++) { const t = 1 - y / h, col = t > 0.62 ? [8, 26, 255] : t > 0.36 ? [255, 122, 0] : [0, 190, 34]; for (let x = 0; x < w; x += 4) { const f = (((t - x / w / TURNS) * TURNS) % 1 + 1) % 1, k = 0.4 + 0.6 * (1 - f); c.fillStyle = `rgb(${col.map(v => Math.round(v * k))})`; c.fillRect(x, y, 4, 1); } } });
  for (let i = -N; i < TURNS * N; i++) {
    const q = [i, i + 1].map(k => { const a = k / N * 6.28318, t0 = clamp(k / N / TURNS), t1 = clamp((k + N) / N / TURNS), r0 = wideAt(t0) * r, r1 = Math.max(0.2, wideAt(t1) * r - 0.75); return { a, t0, t1, r0, r1, u: k / N }; }); if (q[1].t1 - q[1].t0 < 0.002) continue;
    const s = pos.length / 3; for (const { a, t0, t1, r0, r1, u } of q) { pos.push(Math.cos(a) * r0, t0 * high, -Math.sin(a) * r0, Math.cos(a) * r1, t1 * high, -Math.sin(a) * r1); uv.push(u, t0, u, t1); } ix.push(s, s + 2, s + 3, s, s + 3, s + 1);
    const e = rp.length / 3; for (const { a, t0, r0 } of q) for (const [d, z] of [[-0.8, 0.16], [0.5, 0.14], [0.5, -0.2], [-0.2, -0.22]]) rp.push(Math.cos(a) * (r0 + d), t0 * high + z, -Math.sin(a) * (r0 + d)); for (let k = 0; k < 3; k++) ri.push(e + k, e + k + 1, e + k + 5, e + k, e + k + 5, e + k + 4);
  }
  const make = (p, i, m, t) => { const b = new T.BufferGeometry(); b.setAttribute('position', new T.Float32BufferAttribute(p, 3)); if (t) b.setAttribute('uv', new T.Float32BufferAttribute(t, 2)); b.setIndex(i); b.computeVertexNormals(); const o = new T.Mesh(b, m); o.castShadow = true; g.add(o); };
  make(pos, ix, dimmed(glowing(map, lights, 0xffffff, { side: T.DoubleSide, emissiveIntensity: 1.25 }), 0.16), uv); make(rp, ri, new T.MeshLambertMaterial({ color: 0x2f3134, side: T.DoubleSide }));
  // The flat top with its small mast
  const top = wideAt(1) * r; rail.add(new T.CylinderGeometry(top, top + 0.3, 0.5, 24), 0x8f887b, place(0, high, 0)); rail.add(new T.CylinderGeometry(0.06, 0.12, 9, 5), 0xdfe3e5, place(0, high + 4.6, 0)); for (let i = 0; i < 4; i++) { const a = i * 1.571; rail.add(new T.CylinderGeometry(0.08, 0.08, 6.2, 4), 0xdfe3e5, place(Math.cos(a) * 2.6, high + 1.6, Math.sin(a) * 2.6, 0, -a, 1.02)); } g.add(new T.Mesh(rail.geometry(), new T.MeshLambertMaterial({ vertexColors: true })));
  return g;
}

function centre(group, hallAt, domeAt, east) {
  const P = hallAt.p.map(([x, y]) => [x + east, y]), D = [domeAt.x + east, domeAt.y], deck = groundAt(...D) + 6, O = P[0], L = Math.hypot(P[1][0] - O[0], P[1][1] - O[1]), a = [(P[1][0] - O[0]) / L, (P[1][1] - O[1]) / L], b = [-a[1], a[0]], at = (u, v) => [O[0] + a[0] * u + b[0] * v, O[1] + a[1] * u + b[1] * v], rect = (u0, v0, u1, v1) => [at(u0, v0), at(u1, v0), at(u1, v1), at(u0, v1)], down = ([x, y]) => groundAt(x, y) - 1;
  const seen = (night, f) => canvas(256, 128, (c, w, h) => f(c, w, h, night));
  const glass = n => seen(n, (c, w, h) => { const rnd = seeded(8); c.fillStyle = n ? '#000' : '#38464f'; c.fillRect(0, 0, w, h); for (let i = 0; i < 8; i++) { c.fillStyle = n ? (rnd() < 0.75 ? `rgb(255,${165 + rnd() * 40},80)` : '#3a2408') : `rgb(${58 + rnd() * 26},${78 + rnd() * 26},${90 + rnd() * 26})`; c.fillRect(i * 32 + 2, 26, 28, h - 34); } c.fillStyle = n ? '#0a0806' : '#ece9e2'; c.fillRect(0, 0, w, 22); if (!n) for (let i = 0; i < 4; i++) { c.fillRect(i * 64, 0, 7, h); } });
  const base = flats(); base.wall(P, down, deck + 0.7, 16); base.wall(Array.from({ length: 32 }, (_, i) => [D[0] + Math.cos(i / 32 * 6.2832) * domeAt.r * 0.93, D[1] + Math.sin(i / 32 * 6.2832) * domeAt.r * 0.93]), deck, deck + 5.6, 14);
  group.add(base.mesh(glowing(glass(false), glass(true), 0x927f62)));
  const paving = flats(); paving.roof(P, deck, 6); const slab = paving.mesh(new T.MeshLambertMaterial({ map: canvas(128, 128, (c, w) => { const rnd = seeded(4); for (let i = 0; i < 64; i++) { const v = rnd() * 16; c.fillStyle = `rgb(${176 + v},${152 + v},${126 + v})`; c.fillRect((i % 8) * 16, (i >> 3) * 16, 15, 15); } c.globalCompositeOperation = 'destination-over'; c.fillStyle = '#8f7a64'; c.fillRect(0, 0, w, w); }) })); slab.castShadow = false; group.add(slab);
  // The long hall behind the dome, in two steps, and the small pavilion on the other side
  const white = n => seen(n, (c, w, h) => { c.fillStyle = n ? '#000' : '#eceae3'; c.fillRect(0, 0, w, h); for (let i = 0; i < 8; i++) { c.fillStyle = n ? '#7a4d1c' : '#5d6b73'; c.fillRect(i * 32 + 4, h * 0.52, 24, h * 0.4); } if (!n) { c.fillStyle = '#cfcbc0'; c.fillRect(0, h * 0.36, w, 5); for (let i = 0; i < 16; i++) c.fillRect(i * 16, 0, 1.5, h * 0.34); } });
  const hall = flats(), lid = flats(); for (const [q, z] of [[rect(104, 8, 190, 74), 7], [rect(112, 20, 184, 68), 10.5], [rect(5, 14, 25, 46), 5]]) { hall.wall(q, deck, deck + z, 22); lid.roof(q, deck + z); }
  group.add(hall.mesh(glowing(white(false), white(true), 0x8a8078)), lid.mesh(new T.MeshLambertMaterial({ color: 0xf0eee8 })));
  const d = dome(domeAt.r, domeAt.height - 11); d.position.set(D[0], deck + 5.4, -D[1]); group.add(d);
  // Its name, on both long sides
  const word = canvas(1024, 96, (c, w, h) => { c.clearRect(0, 0, w, h); c.fillStyle = '#fff'; c.font = '700 74px Overpass, Arial, sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('KIGALI CONVENTION CENTRE', w / 2, h / 2 + 5, w - 20); }), sign = flats(), far = Math.hypot(P[3][0] - O[0], P[3][1] - O[1]) + 0.35;
  for (const [u0, u1, v] of [[30, 78, -0.35], [92, 44, far]]) { const A = at(u0, v), B = at(u1, v); sign.face([[...A, deck - 3.9], [...B, deck - 3.9], [...B, deck - 0.3], [...A, deck - 0.3]], [[0, 0], [1, 0], [1, 1], [0, 1]]); }
  const s = sign.mesh(new T.MeshBasicMaterial({ map: word, alphaTest: 0.35 })); s.castShadow = false; s.material.userData.dusk = 1; group.add(s);
  return { at, deck };
}

// The hotel: a curved ring around a courtyard, with thin coloured fins in front of the windows
function hotel(group, { p: raw }, east) {
  const p = raw.map(([x, y]) => [x + east, y]), m = p.reduce((s, q) => [s[0] + q[0] / p.length, s[1] + q[1] / p.length], [0, 0]), inner = p.map(([x, y]) => [m[0] + (x - m[0]) * 0.54, m[1] + (y - m[1]) * 0.54]), low = Math.min(...p.map(q => groundAt(...q))), foot = low + 1.5, top = foot + 22.5;
  const FIN = ['#e2613a', '#ee8a4a', '#d8434a', '#f1c65c', '#8fb455', '#f6efe0', '#ee8a4a', '#e2613a'], fins = night => canvas(512, 512, (c, w, h) => {
    const rnd = seeded(17), f = h / 7; c.fillStyle = night ? '#000' : '#4a4f52'; c.fillRect(0, 0, w, h); for (let r = 0; r < 7; r++) { for (let i = 0; i < 12; i++) { c.fillStyle = night ? (rnd() < 0.6 ? `rgb(255,${170 + rnd() * 40},92)` : '#1c1206') : `rgb(${122 + rnd() * 40},${134 + rnd() * 40},${140 + rnd() * 40})`; c.fillRect(i * w / 12, r * f + 9, w / 12, f - 9); } if (!night) { c.fillStyle = '#f4f0e6'; c.fillRect(0, r * f, w, 16); } }
    for (let r = 0; r < 7; r++) for (let i = 0; i < 46; i++) { c.fillStyle = night ? '#2a1408' : FIN[Math.floor(rnd() * FIN.length)]; c.fillRect((i + rnd() * 0.5) * w / 46, r * f + 3, 4, f); } });
  const q = flats(); q.wall(p, foot, top, 24); q.wall(inner, foot, top - 0.5, 24, 0, 1, true); group.add(q.mesh(glowing(fins(false), fins(true), 0xa09280)));
  const b = flats(); b.wall(p, ([x, y]) => groundAt(x, y) - 1, foot, 10); b.roof(p, top - 0.4, 8, inner); b.wall(p, top, top + 0.8, 10); b.wall(p.map(([x, y]) => [x + (m[0] - x) * 0.012, y + (m[1] - y) * 0.012]), top - 0.4, top + 0.8, 10, 0, 1, true); group.add(b.mesh(new T.MeshLambertMaterial({ color: 0xe6e1d6 })));
  const y = flats(); y.roof(inner, foot + 0.1); const lawn = y.mesh(new T.MeshLambertMaterial({ color: 0x5b8a3c })); lawn.castShadow = false; group.add(lawn);
}

// The round garden in front: paving that follows the ground, a fountain in steps, and the statue of a woman on top
function fountain(group, [x, y]) {
  const g = shell(), z = groundAt(x, y), pos = [], ix = [], col = [], K = new T.Color(), RING = [[0, 0xb98f74], [9, 0xb98f74], [9, 0xd8cdb9], [11, 0xd8cdb9], [11, 0xb98f74], [17, 0xb98f74]], N = 40;
  RING.forEach(([r, c]) => { K.set(c); for (let i = 0; i < N; i++) { const a = i / N * 6.2832, px = x + Math.cos(a) * r, py = y + Math.sin(a) * r; pos.push(px, groundAt(px, py) + 0.12, -py); col.push(K.r, K.g, K.b); } }); for (const r of [0, 2, 4]) for (let i = 0; i < N; i++) { const j = (i + 1) % N, a = r * N + i, b = r * N + j; ix.push(a, a + N, b + N, a, b + N, b); }
  for (let q = 0; q < 6; q++) { const a = q / 6 * 6.2832, c = Math.cos(a), s = Math.sin(a), w = 1.6; K.set(0xb98f74); for (let i = 0; i <= 11; i++) { const r = 16.8 + i * 3.1; for (const k of [w, -w]) { const px = x + c * r - s * k, py = y + s * r + c * k; pos.push(px, groundAt(px, py) + 0.1, -py); col.push(K.r, K.g, K.b); } if (i) { const n = pos.length / 3; ix.push(n - 4, n - 3, n - 1, n - 4, n - 1, n - 2); } } } // paths to the street
  { const h = shell(); for (let i = 0; i < 48; i++) { const t = i % 8; if (t === 0 || t === 7) continue; const a = (i + 0.5) / 48 * 6.2832; for (const [r, k] of [[19, 1], [30, 0.7]]) { const px = x + Math.cos(a) * r, py = y + Math.sin(a) * r; h.add(new T.BoxGeometry(1.1, k * 1.4, r * 0.135), i % 2 ? 0x3f6a2c : 0x47752f, place(px, groundAt(px, py) + k * 0.4, -py, 0, a, 0)); } } const m = new T.Mesh(h.geometry(), new T.MeshLambertMaterial({ vertexColors: true })); m.castShadow = true; group.add(m); } // round hedges, open at the paths
  const f = new T.BufferGeometry(); f.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); f.setAttribute('color', new T.Float32BufferAttribute(col, 3)); f.setIndex(ix); f.computeVertexNormals(); const floor = new T.Mesh(f, new T.MeshLambertMaterial({ vertexColors: true, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -8 })); floor.receiveShadow = true; group.add(floor);
  const drum = (r0, r1, h, at, c, n = 28) => g.add(new T.CylinderGeometry(r1, r0, h, n), c, place(0, at + h / 2, 0)), W = 0xf0ede6, G = 0x9ba1a4;
  drum(6.5, 6.5, 0.9, -0.2, G); drum(6.1, 6.1, 0.12, 0.66, 0x6fb3cf); drum(2, 1.7, 2, 0.7, W); drum(2, 4, 0.8, 2.7, W); drum(3.7, 3.7, 0.08, 3.46, 0x6fb3cf); drum(1.2, 1, 1.4, 3.5, W); drum(1.3, 1.5, 0.5, 4.9, G);
  g.add(new T.LatheGeometry([[0.62, 0], [0.55, 0.3], [0.44, 1.2], [0.4, 1.7], [0.5, 2.1], [0.36, 2.5], [0.42, 3], [0.38, 3.3], [0.14, 3.5], [0.13, 3.65]].map(q => new T.Vector2(...q)), 14), W, place(0, 5.4, 0)); g.add(new T.SphereGeometry(0.27, 12, 9), W, place(0, 9.25, 0)); g.add(new T.SphereGeometry(0.2, 10, 7), W, place(0, 9.5, 0.12)); for (const s of [-1, 1]) g.add(new T.CylinderGeometry(0.09, 0.08, 1.4, 6), W, place(s * 0.45, 7.8, 0.12, -0.25, 0, s * 0.14));
  const o = new T.Mesh(g.geometry(), new T.MeshLambertMaterial({ vertexColors: true })); o.position.set(x, z, -y); o.castShadow = true; group.add(o);
  const jets = []; for (let i = 0; i < 16; i++) { const a = i / 16 * 6.2832; for (let k = 0; k < 6; k++) { const p = t => { const r = 5.7 - 2.6 * t, h = 0.8 + 7 * t * (1 - t) * 1.15; return [Math.cos(a) * r, h, Math.sin(a) * r]; }, A = p(k / 6), B = p((k + 1) / 6), w = 0.05; jets.push(A[0] - Math.sin(a) * w, A[1], A[2] + Math.cos(a) * w, A[0] + Math.sin(a) * w, A[1], A[2] - Math.cos(a) * w, B[0], B[1], B[2]); } }
  const j = new T.BufferGeometry(); j.setAttribute('position', new T.Float32BufferAttribute(jets, 3)); const water = new T.Mesh(j, new T.MeshBasicMaterial({ color: 0xeaf6fb, transparent: true, opacity: 0.6, side: T.DoubleSide, depthWrite: false })); water.position.copy(o.position); group.add(water);
}

// A row of poles with the flag of Rwanda
function flags(group, spots) {
  const pole = shell(), cloth = flats(); for (const [x, y] of spots) { const z = groundAt(x, y); pole.add(new T.CylinderGeometry(0.05, 0.08, 10, 6), 0xdfe2e4, place(x, z + 5, -y)); cloth.face([[x, y, z + 8.2], [x + 2.5, y - 0.5, z + 8], [x + 2.5, y - 0.5, z + 9.6], [x, y, z + 9.8]], [[0, 0], [1, 0], [1, 1], [0, 1]]); }
  const map = canvas(192, 128, (c, w, h) => { c.fillStyle = '#1da1dc'; c.fillRect(0, 0, w, h); c.fillStyle = '#fad201'; c.fillRect(0, h / 2, w, h / 4); c.fillStyle = '#20603d'; c.fillRect(0, h * 0.75, w, h / 4); c.translate(w * 0.82, h * 0.22); c.fillStyle = c.strokeStyle = '#e5be01'; c.beginPath(); c.arc(0, 0, 8, 0, 7); c.fill(); c.lineWidth = 2.5; for (let i = 0; i < 24; i++) { const a = i * 0.2618; c.beginPath(); c.moveTo(Math.cos(a) * 10, Math.sin(a) * 10); c.lineTo(Math.cos(a) * 19, Math.sin(a) * 19); c.stroke(); } });
  const m = cloth.mesh(new T.MeshLambertMaterial({ map, side: T.DoubleSide })); m.castShadow = false; group.add(new T.Mesh(pole.geometry(), new T.MeshLambertMaterial({ vertexColors: true })), m);
}

// Cars in the car park: one small shape, drawn many times
function parked(group, east) {
  const list = AREA.d.parked, n = list.length / 4, g = shell(), dark = 0x20262b; if (!n) return null;
  g.add(new T.BoxGeometry(4.1, 0.55, 1.66), 0xffffff, place(0, 0.58, 0)); { const c = new T.BoxGeometry(2.3, 0.55, 1.5), p = c.attributes.position; for (let i = 0; i < p.count; i++) if (p.getY(i) > 0) { p.setX(i, p.getX(i) * 0.72); p.setZ(i, p.getZ(i) * 0.86); } c.computeVertexNormals(); g.add(c, dark, place(-0.2, 1.13, 0)); g.add(new T.BoxGeometry(1.62, 0.04, 1.3), 0xffffff, place(-0.2, 1.42, 0)); }
  for (const x of [-1.28, 1.28]) for (const z of [-0.76, 0.76]) { const w = new T.CircleGeometry(0.31, 8); g.add(w, dark, place(x, 0.31, z * 1.11, 0, z < 0 ? Math.PI : 0)); } for (const z of [-0.6, 0.6]) { g.add(new T.PlaneGeometry(0.34, 0.16), 0xf6f3e4, place(2.06, 0.66, z, 0, Math.PI / 2)); g.add(new T.PlaneGeometry(0.3, 0.16), 0xb3231a, place(-2.06, 0.68, z, 0, -Math.PI / 2)); }
  const m = new T.InstancedMesh(g.geometry(), new T.MeshLambertMaterial({ vertexColors: true }), n), M = new T.Matrix4(), c = new T.Color(), PAINT = [0xf2f2ef, 0xd9dbdc, 0x9da3a7, 0x2b2f33, 0x7c1f1c, 0x21406b, 0xe8e6df, 0x5c6468, 0xb9b09c];
  for (let i = 0; i < n; i++) { const x = list[i * 4] / 10 + east, y = list[i * 4 + 1] / 10; m.setMatrixAt(i, M.makeRotationY(list[i * 4 + 2] / 100).setPosition(x, groundAt(x, y) + 0.01, -y)); m.setColorAt(i, c.set(PAINT[list[i * 4 + 3] % PAINT.length])); }
  m.computeBoundingSphere(); m.layers.set(1); group.add(m); return m;
}

export function addLandmarks(group) {
  const { head } = AREA, east = AREA.x0 - head.x0, find = k => head.landmarks.find(l => l.kind === k), hall = find('hall'), top = find('dome'), inn = find('hotel');
  if (hall && top) { const { at } = centre(group, hall, top, east); flags(group, Array.from({ length: 7 }, (_, i) => at(28 + i * 5, 92))); }
  if (inn) hotel(group, inn, east);
  const wet = find('fountain'); if (wet) fountain(group, [wet.at[0] + east, wet.at[1]]);
  const cars = parked(group, east); return { follow(x, y, detail) { if (cars) cars.visible = Math.hypot(cars.boundingSphere.center.x - x, -cars.boundingSphere.center.z - y) < cars.boundingSphere.radius + detail * 0.6; } };
}
