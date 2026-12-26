// The outside of a small hatchback: our own design, no real brand. It fits the size in CAR (src/sim/car.js).
// Car frame in metres: x forward from the rear axle, y up, z to the right. The driver sits at z = -0.36.
import * as T from 'three';
import { CAR } from '../sim/index.js';
import { pad, place, shell } from './mesh.js';
import { MODELS } from './models.js';

export const HALF = CAR.half, ARCH = 0.352, BLACK = 0x17191b, RUBBER = 0x101112;
const ease = (a, b, v) => { v = T.MathUtils.clamp((v - a) / (b - a), 0, 1); return v * v * (3 - 2 * v); };
const curve = pts => x => { let i = 1; while (i < pts.length - 1 && x > pts[i][0]) i++; const [a, p] = pts[i - 1], [b, q] = pts[i]; return p + (q - p) * T.MathUtils.clamp((x - a) / (b - a), 0, 1); };

// Seen from above, both ends are rounded. f = 1 is the full width, f = 0 the middle of the bumper
const rearX = f => 0.05 - 0.8 * (1 - f ** 5) ** 0.2, frontX = f => CAR.L + 0.8 * (1 - f ** 3.2) ** 0.3125;
const widthAt = x => HALF * (x < 0.05 ? (1 - Math.min(1, (0.05 - x) / 0.8) ** 5) ** 0.2 : x > CAR.L ? (1 - Math.min(1, (x - CAR.L) / 0.8) ** 3.2) ** 0.3125 : 1);
const lowAt = x => { for (const c of [0, CAR.L]) { const d = Math.abs(x - c); if (d <= ARCH) return CAR.wheel + Math.sqrt(ARCH * ARCH - d * d); } return 0.2 + 0.06 * ease(2.85, 3.3, x) + 0.08 * ease(-0.35, -0.75, x); };
const lean = (x, y) => -ease(2.7, 3.3, x) * (1.5 * Math.max(0, y - 0.52) ** 1.6 + 0.35 * Math.max(0, 0.36 - y)) + ease(-0.3, -0.75, x) * (0.36 * Math.max(0, y - 0.6) + 0.3 * Math.max(0, 0.36 - y));

// Everything that differs between the cars: the sides' upper edge, the roof, the windows and the back
const lines = {};
export function shapeOf(kind) {
  if (lines[kind]) return lines[kind]; const { xr, xb, roof, top, windows } = MODELS[kind], topAt = curve(top), ROOF = curve(roof);
  const inset = (w, y, x) => { const k = topAt(x) - y; return w * (1 - 0.13 * Math.max(0, (0.45 - y) / 0.25) ** 2 - 0.8 * Math.max(0, y - 0.62) ** 2 - 0.045 * Math.max(0, 1 - k / 0.07) ** 2); };
  // A point on the painted skin. side is -1 left or 1 right
  const skin = (x, y, side, w = widthAt(x)) => [x + lean(x, y), y, side * inset(w, y, x)];
  // The glasshouse: how wide it is at a height, and the line of the roof
  const beltZ = x => 0.772 - 0.075 * ease(1.75, 2.24, x) - 0.075 * ease(xb + 0.63, xb + 0.01, x), roofZ = x => 0.6 - 0.035 * ease(0.9, 1.45, x) - 0.045 * ease(xr + 0.62, xr, x);
  const wallZ = (x, y, t = T.MathUtils.clamp((y - 0.93) / (ROOF(x) - 0.93), 0, 1)) => beltZ(x) + (roofZ(x) - beltZ(x)) * t ** 1.2;
  const roofAt = (u, v, drop = 0) => { const x = xr - 0.05 * (1 - v * v) + u * (1.45 - xr + 0.12 * (1 - v * v)), e = T.MathUtils.clamp(x, xr, 1.45); return [x, ROOF(e) + 0.042 * (1 - v * v) - drop, v * roofZ(e)]; };
  const screenAt = (u, v) => { const k = 1 - v * v, zb = beltZ(2.24), zt = roofZ(1.45); return [2.24 + 0.1 * k + (1.45 + 0.07 * k - 2.24 - 0.1 * k) * u + 0.035 * Math.sin(Math.PI * u), 0.952 + (ROOF(1.45) + 0.042 * k - 0.952) * u + 0.02 * Math.sin(Math.PI * u), v * (zb + (zt - zb) * u)]; };
  const low = topAt(xb), backAt = (u, v) => { const k = 1 - v * v, zb = beltZ(xb + 0.01), zt = roofZ(xr); return [xb - 0.05 * k + (xr - xb) * u - 0.02 * Math.sin(Math.PI * u), low + (ROOF(xr) + 0.042 * k - low) * u, v * (zb + (zt - zb) * u)]; };
  // Side of the glasshouse in x and y: its outline, with holes for the windows
  const SIDE = [[xb, low - 0.004], [0.2, 0.93], [1.2, 0.94], [2.24, 0.95], [1.97, 1.12], [1.7, 1.292], ...[...roof].reverse(), [xr + (xb - xr) * 0.5, low + (ROOF(xr) - low) * 0.5]];
  return (lines[kind] = { topAt, inset, skin, ROOF, beltZ, roofZ, wallZ, roofAt, screenAt, backAt, SIDE, WIN: windows, xb });
}

// Pictures for lamps, number plate, dials and screen share one canvas. Boxes are [left, bottom, right, top] from 0 to 1
export const CELL = { head: [0, 0.75, 0.25, 1], tail: [0.25, 0.75, 0.5, 1], plate: [0.5, 0.875, 0.75, 1], grille: [0.75, 0.75, 1, 1], dials: [0, 0.375, 0.5, 0.75], screen: [0.5, 0.5, 0.75, 0.75], vent: [0.5, 0.375, 0.625, 0.5], knobs: [0.625, 0.375, 0.875, 0.5], shade: [0, 0, 0.375, 0.375] };
export function decals(pic) {
  return pic(1024, 1024, (c, W) => {
    const on = (k, f) => { const [a, b, d, e] = CELL[k].map(v => v * W), w = d - a, h = e - b; c.save(); c.beginPath(); c.rect(a, W - e, w, h); c.clip(); c.translate(a, W - e); f(w, h); c.restore(); }, disc = (x, y, r, s) => { c.beginPath(); c.arc(x, y, r, 0, 7); c.fillStyle = s; c.fill(); }, glow = (x, y, r, a, b) => { const g = c.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, a); g.addColorStop(1, b); return g; };
    const text = (s, x, y, px, col, weight = 800) => { c.fillStyle = col; c.font = `${weight} ${px}px Overpass, Arial, sans-serif`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(s, x, y); };
    on('head', (w, h) => { const g = c.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#5d666d'); g.addColorStop(1, '#aab4ba'); c.fillStyle = g; c.fillRect(0, 0, w, h); for (const [x, r] of [[w * 0.32, h * 0.36], [w * 0.7, h * 0.3]]) { disc(x, h * 0.52, r, '#e9eef0'); disc(x, h * 0.52, r * 0.86, '#4c555c'); disc(x, h * 0.52, r * 0.62, glow(x - 8, h * 0.44, r * 0.7, '#ffffff', '#b9c9d4')); } c.fillStyle = '#ffffff'; c.fillRect(0, h * 0.9, w, h * 0.1); });
    on('tail', (w, h) => { const g = c.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#8d1715'); g.addColorStop(1, '#6a0f0f'); c.fillStyle = g; c.fillRect(0, 0, w, h); c.fillStyle = '#e8e4e0'; c.fillRect(w * 0.08, h * 0.62, w * 0.84, h * 0.13); c.strokeStyle = 'rgba(255,255,255,.12)'; c.lineWidth = 2; for (let i = 0; i < 16; i++) { c.beginPath(); c.moveTo(0, i * h / 16); c.lineTo(w, i * h / 16); c.stroke(); } });
    on('plate', (w, h) => { c.fillStyle = '#f4c51d'; c.fillRect(0, 0, w, h); c.lineWidth = 6; c.strokeStyle = '#17181a'; c.strokeRect(5, 5, w - 10, h - 10); c.scale(0.46, 1); text('RAA 000 A', w / 0.92, h * 0.55, 84, '#17181a'); }); // 000: a number for practice, not a real car
    on('grille', (w, h) => { c.fillStyle = '#0d0f10'; c.fillRect(0, 0, w, h); c.fillStyle = '#2b3034'; for (let i = 0; i < 9; i++) c.fillRect(0, i * h / 9 + 6, w, 7); for (let i = 0; i < 22; i++) c.fillRect(i * w / 22, 0, 3, h); });
    on('dials', (w, h) => {
      c.fillStyle = '#0b0d0f'; c.fillRect(0, 0, w, h);
      const dial = (x, r, n, step, small, unit) => { disc(x, h * 0.54, r, '#3a4148'); disc(x, h * 0.54, r * 0.96, '#101316'); for (let i = 0; i <= n * 2; i++) { const a = (-225 + 270 * i / (n * 2)) * Math.PI / 180; c.strokeStyle = '#f0f2f3'; c.lineWidth = i % 2 ? 2 : 4; c.beginPath(); c.moveTo(x + Math.cos(a) * r * 0.9, h * 0.54 + Math.sin(a) * r * 0.9); c.lineTo(x + Math.cos(a) * r * (i % 2 ? 0.82 : 0.76), h * 0.54 + Math.sin(a) * r * (i % 2 ? 0.82 : 0.76)); c.stroke(); if (i % 2 === 0) text(String(i / 2 * step), x + Math.cos(a) * r * 0.6, h * 0.54 + Math.sin(a) * r * 0.6, small, '#f0f2f3'); } text(unit, x, h * 0.54 + r * 0.55, 17, '#aeb6bc', 600); };
      dial(w * 0.25, h * 0.31, 8, 1, 22, 'x1000'); dial(w * 0.75, h * 0.31, 8, 20, 20, 'km/h');
    });
    on('screen', (w, h) => { c.fillStyle = '#0a0c0e'; c.fillRect(0, 0, w, h); c.fillStyle = '#13324d'; c.fillRect(10, 22, w - 20, h - 80); text('RADIO', w / 2, h * 0.33, 46, '#eaf4fb', 600); text('FM 92.0', w / 2, h * 0.58, 28, '#9fc3dc', 600); for (let i = 0; i < 5; i++) { c.fillStyle = '#2a3036'; c.fillRect(14 + i * (w - 28) / 5, h - 46, (w - 28) / 5 - 8, 30); } });
    on('vent', (w, h) => { c.fillStyle = '#0c0e10'; c.fillRect(0, 0, w, h); c.strokeStyle = '#6b737a'; c.lineWidth = 5; c.strokeRect(3, 3, w - 6, h - 6); c.fillStyle = '#343b41'; for (let i = 0; i < 5; i++) c.fillRect(10, 18 + i * 21, w - 20, 8); });
    on('knobs', (w, h) => { c.fillStyle = '#1b1f23'; c.fillRect(0, 0, w, h); for (let i = 0; i < 3; i++) { const x = w * (0.2 + i * 0.3); disc(x, h / 2, h * 0.36, '#8a9299'); disc(x, h / 2, h * 0.3, '#23282d'); c.fillStyle = '#e8ebed'; c.fillRect(x - 2, h * 0.24, 4, h * 0.16); } });
    on('shade', (w, h) => { c.clearRect(0, 0, w, h); c.filter = 'blur(26px)'; c.fillStyle = '#000'; c.fillRect(52, 92, w - 104, h - 184); c.filter = 'none'; });
  });
}

// lite: fewer pieces, for traffic that is never seen from close by
function buildShapes(lite, kind) {
  const { topAt, inset, skin, beltZ, wallZ, roofAt, screenAt, backAt, SIDE, WIN, xb } = shapeOf(kind), M = MODELS[kind], tough = kind === 'suv';
  const block = (w, h, d, r) => lite ? new T.BoxGeometry(w, h, d) : pad(w, h, d, r), paint = shell(), trim = shell(), glass = shell(), stick = shell(), red = shell(), amber = { [-1]: shell(), 1: shell() }, WHITE = 0xffffff;
  // 1. The painted sides, wrapped round both ends. The lower edge follows the wheel arches
  const xs = [...[0, 0.25, 0.5, 0.7, 0.84, 0.93, 0.975].map(rearX), ...[0, 1].flatMap(i => (lite ? [180, 165, 130, 90, 50, 15, 0] : [180, 172, 160, 140, 115, 90, 65, 40, 20, 8, 0]).map(a => i * CAR.L + ARCH * Math.cos(a * Math.PI / 180) * 0.9999)), 0.37, 0.75, 1.2, 1.65, 2.05, 2.13, 2.87, ...[0.95, 0.88, 0.76, 0.6, 0.42, 0.22, 0].map(frontX)].sort((a, b) => a - b), n = xs.length - 1, rows = lite ? [0, 0.2, 0.5, 0.75, 0.93, 1] : [0, 0.05, 0.16, 0.32, 0.5, 0.66, 0.8, 0.9, 0.96, 1], m = rows.length - 1;
  const at = u => xs[Math.round(u * n)];
  for (const side of [-1, 1]) {
    paint.sheet((u, v) => { const x = at(u), lo = lowAt(x), y = lo + (topAt(x) - lo) * rows[Math.round(v * m)]; return skin(x, y, side); }, n, m, WHITE);
    // the ledge under the side windows
    const cab = xs.filter(x => x > Math.max(-0.7, xb - 0.07) && x < 2.3); paint.sheet((u, v) => { const x = cab[Math.round(u * (cab.length - 1))], p = skin(x, topAt(x), side); return [p[0], p[1] + 0.004 * v, side * (Math.abs(p[2]) + (beltZ(x) - 0.03 - Math.abs(p[2])) * v)]; }, cab.length - 1, 1, WHITE, { from: [1, 0, 0] });
  }
  // 2. Bonnet, and the small shelf under the back window
  const nose = xs.filter(x => x > 2.12); paint.sheet((u, v) => { const x = nose[Math.round(u * (nose.length - 1))], s = v * 2 - 1, p = skin(x, topAt(x), 1); return [p[0] - 0.02 * (1 - s * s) * ease(3.3, 3.1, x), p[1] + 0.05 * (1 - Math.abs(s) ** 2.4) * ease(3.32, 2.7, x), p[2] * s]; }, nose.length - 1, 10, WHITE, { from: [2.7, 0, 0] });
  const tail = xs.filter(x => x < xb + 0.13); paint.sheet((u, v) => { const x = tail[Math.round(u * (tail.length - 1))], p = skin(x, topAt(x), 1); return [p[0], p[1], p[2] * (v * 2 - 1)]; }, tail.length - 1, 4, WHITE, { from: [xb + 0.13, 0, 0] });
  // 3. Roof, pillars and window frames
  paint.sheet((u, v) => roofAt(u, v * 2 - 1), 10, 8, WHITE);
  const flat = SIDE.map(p => new T.Vector2(...p)), holes = WIN.map(w => w.map(p => new T.Vector2(...p))), pts = [...flat, ...holes.flat()], faces = T.ShapeUtils.triangulateShape(flat, holes);
  const panel = (side, off, inside) => { const g = new T.BufferGeometry(), p = pts.flatMap(q => [q.x, q.y, side * (wallZ(q.x, q.y) - off)]); g.setAttribute('position', new T.Float32BufferAttribute(p, 3)); const a = faces.flatMap(([i, j, k]) => (side > 0) !== inside ? [i, j, k] : [i, k, j]); g.setIndex(a); g.computeVertexNormals(); return g; };
  for (const side of [-1, 1]) {
    paint.add(panel(side, 0, false), WHITE); trim.add(panel(side, 0.035, true), M.inside.pillar);
    for (const w of WIN) {
      w.forEach((a, i) => { const b = w[(i + 1) % w.length], q = (p, o) => [p[0], p[1], side * (wallZ(...p) - o)], c = w.reduce((s, p) => [s[0] + p[0] / w.length, s[1] + p[1] / w.length], [0, 0]); trim.sheet((u, v) => q(u ? b : a, v * 0.036 - 0.001), 1, 1, BLACK, { from: [...c, side * 0.7], inward: true }); });
      const g = new T.BufferGeometry(), v = w.map(p => new T.Vector2(...p)); g.setAttribute('position', new T.Float32BufferAttribute(w.flatMap(p => [p[0], p[1], side * (wallZ(...p) - 0.018)]), 3)); g.setIndex(T.ShapeUtils.triangulateShape(v, []).flatMap(([i, j, k]) => side > 0 ? [i, j, k] : [i, k, j])); g.computeVertexNormals(); glass.add(g, WHITE);
    }
    trim.sheet((u, v) => { const x = xb + 0.43 + u * (1.61 - xb), y = 0.947 + v * 0.018; return [x, y, side * (wallZ(x, y) + 0.004)]; }, 10, 1, BLACK); // rubber under the windows
  }
  // 4. Windscreen and back window, each with a black edge
  for (const [f, a, b] of [[screenAt, 0.035, 0.94], [backAt, 0.09, 0.9]]) {
    glass.sheet((u, v) => f(u, v * 2 - 1), 5, 10, WHITE); const e = (u, v) => { const p = f(u, v); return [p[0] + (f === screenAt ? 0.003 : -0.003), p[1] + 0.003, p[2]]; };
    for (const inward of [false, true]) { const o = { inward }; trim.sheet((u, v) => e(u * a, v * 2 - 1), 1, 10, BLACK, o); trim.sheet((u, v) => e(b + u * (1 - b), v * 2 - 1), 1, 10, BLACK, o); for (const s of [-1, 1]) trim.sheet((u, v) => e(u, s * (0.945 + v * 0.055)), 5, 1, BLACK, o); }
  }
  // 5. Thin dark lines for the doors, bonnet and tailgate, drawn just above the paint
  const seam = (list, side, w = 0.004) => { for (let i = 1; i < list.length; i++) { const [a, b] = [list[i - 1], list[i]], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, nx = -(b[1] - a[1]) / l * w, ny = (b[0] - a[0]) / l * w; trim.sheet((u, v) => { const x = a[0] + (b[0] - a[0]) * u + nx * (v * 2 - 1), y = a[1] + (b[1] - a[1]) * u + ny * (v * 2 - 1), p = skin(x, y, side); return [p[0], p[1], p[2] + side * 0.005]; }, Math.max(1, Math.ceil(l / (lite ? 0.12 : 0.05))), 1, 0x24282b); } };
  for (const side of [-1, 1]) {
    seam([[2.03, 0.94], [2.07, 0.72], [2.06, 0.5], [1.98, 0.29], [0.78, 0.27]], side); seam([[0.74, 0.935], [0.75, 0.6], [0.74, 0.27]], side); seam([[0.7, 0.27], [0.44, 0.3], [0.38, 0.5], [0.2, 0.7], [0.0, 0.8], [-0.14, 0.93]], side);
    trim.sheet((u, v) => { const x = 0.38 + u * 1.74, y = 0.2 + v * (tough ? 0.13 : 0.055), p = skin(x, y, side); return [p[0], p[1], p[2] + side * 0.004]; }, 8, 1, BLACK); // sill
    for (const c of [0, CAR.L]) { trim.sheet((u, v) => { const a = u * Math.PI, r = ARCH + (tough ? 0.055 : 0.02) * v, x = c - Math.cos(a) * r, y = CAR.wheel + Math.sin(a) * r, p = skin(x, Math.max(y, 0.29), side); return [p[0], p[1], p[2] + side * 0.007]; }, lite ? 12 : 24, 1, BLACK); trim.sheet((u, v) => { const a = u * Math.PI; return [c - Math.cos(a) * ARCH, CAR.wheel + Math.sin(a) * ARCH, side * (0.84 - v * 0.3)]; }, 10, 1, RUBBER, { from: [c, CAR.wheel, side * 0.7], inward: true }); trim.add(new T.CircleGeometry(ARCH, 12, 0, Math.PI), RUBBER, place(c, CAR.wheel, side * 0.55, 0, side > 0 ? 0 : Math.PI)); }
    for (const x of [0.88, 0.14]) paint.add(block(0.17, 0.028, 0.03, 0.012), WHITE, place(x, 0.845, side * (inset(HALF, 0.845, x) + 0.014))); // door handles
  }
  // 6. Front and back. f runs from the middle of the bumper (0) to the corner (1)
  const front = (g, y, o = 0.006) => { const p = skin(frontX(Math.abs(g)), y, Math.sign(g) || 1, HALF * Math.abs(g)), k = Math.abs(g) ** 2.2; return [p[0] + o * (1 - 0.5 * k), p[1], p[2] + Math.sign(g) * o * k]; };
  const back = (g, y, o = 0.006) => { const p = skin(rearX(Math.abs(g)), y, Math.sign(g) || 1, HALF * Math.abs(g)), k = Math.abs(g) ** 4; return [p[0] - o * (1 - 0.6 * k), p[1], p[2] + Math.sign(g) * o * k]; };
  const face = (to, f, g0, g1, y0, y1, colour, box, nu = 8, o = 0.006) => to.sheet((u, v) => { const g = g0 + (g1 - g0) * u, a = typeof y0 === 'function' ? y0(Math.abs(g)) : y0, b = typeof y1 === 'function' ? y1(Math.abs(g)) : y1; return f(g, a + (b - a) * v, o); }, nu, 2, colour, { box });
  { const [g, a, b] = { hatch: [0.5, 0.585, 0.65], saloon: [0.42, 0.54, 0.66], suv: [0.54, 0.53, 0.67] }[kind]; face(stick, front, -g, g, a, b, WHITE, CELL.grille, 10); face(trim, front, -g - 0.02, g + 0.02, b + 0.002, b + (tough ? 0.03 : 0.014), 0xd5dbde, null, 10, 0.009); } face(stick, front, -0.66, 0.66, 0.29, 0.42, WHITE, CELL.grille, 12); face(trim, front, -0.9, 0.9, 0.255, tough ? 0.3 : 0.282, tough ? 0xaab0b3 : BLACK, null, 14);
  if (tough) for (const s of [-1, 1]) { trim.add(block(1.45, 0.022, 0.028, 0.01), 0xb9bfc2, place(0.38, 1.545, s * 0.53)); for (const x of [-0.3, 0.4, 1.06]) trim.add(block(0.05, 0.05, 0.026, 0.01), BLACK, place(x, 1.522, s * 0.53)); } // roof rails
  for (const s of [-1, 1]) {
    face(stick, front, s * 0.55, s * 0.945, g => 0.6 + 0.03 * g, g => 0.655 + 0.115 * ease(0.5, 0.95, g), WHITE, CELL.head, 8);
    face(amber[s], front, s * 0.72, s * 0.9, 0.33, 0.375, WHITE, null, 5); face(amber[s], back, s * 0.72, s * 0.985, 0.665, 0.705, WHITE, null, 6, 0.01);
    face(stick, back, s * 0.7, s * 0.99, 0.64, 0.87, WHITE, CELL.tail, 7); face(red, back, s * 0.73, s * 0.985, 0.775, 0.85, WHITE, null, 6, 0.01); face(trim, back, s * 0.7, s * 0.88, 0.4, 0.43, 0xa31c18, null, 4);
  }
  face(trim, back, -0.95, 0.95, 0.28, 0.37, BLACK, null, 14); face(trim, back, -0.93, 0.93, 0.585, 0.593, 0x24282b, null, 12); face(red, back, -0.2, 0.2, 0.895, 0.908, WHITE, null, 2, 0.012);
  const plate = (x, y, turn) => stick.sheet((u, v) => [x, y + (v - 0.5) * 0.115, turn * (0.5 - u) * 0.5], 1, 1, WHITE, { box: CELL.plate, from: [1, y, 0] }); plate(3.302, 0.505, 1); plate(-0.752, 0.705 - 0.2, -1);
  trim.sheet((u, v) => [-0.55 + u * 3.6, 0.215, (v - 0.5) * 1.42], 1, 1, 0x0c0d0e, { from: [1, 1, 0] }); // underneath
  // 7. Door mirrors: the housings. Their glass is separate, because it shows a live picture
  for (const s of [-1, 1]) { paint.add(pad(0.1, 0.14, 0.215, 0.045), WHITE, place(1.985, 1.045, s * 0.945, 0, s * -0.2)); trim.add(block(0.05, 0.035, 0.17, 0.015), BLACK, place(1.985, 0.965, s * 0.81, s * -0.25)); trim.add(block(0.02, 0.128, 0.2, 0.01), BLACK, place(1.937, 1.045, s * 0.94, 0, s * -0.2)); amber[s].add(new T.BoxGeometry(0.02, 0.016, 0.1), WHITE, place(2.03, 1.05, s * 0.985, 0, s * 0.3)); }
  // The 4x4 stands higher and has taller sides
  const raise = g => { if (M.lift) { const p = g.attributes.position; for (let i = 0; i < p.count; i++) p.setY(i, p.getY(i) + M.lift + M.stretch * ease(0.66, 0.8, p.getY(i))); g.computeBoundingSphere(); } return g; };
  return { paint: raise(paint.geometry()), trim: raise(trim.geometry()), glass: raise(glass.geometry()), stick: raise(stick.geometry()), red: raise(red.geometry()), amber: { [-1]: raise(amber[-1].geometry()), 1: raise(amber[1].geometry()) }, wheel: wheelShape(lite ? 12 : 22) };
}
function wheelShape(n) { // the axle lies along z; the outside looks to +z
  const q = shell(), R = CAR.wheel, lathe = (pts, c) => q.add(new T.LatheGeometry(pts.map(p => new T.Vector2(...p)), n), c, place(0, 0, 0, Math.PI / 2));
  lathe([[0.19, -0.09], [0.25, -0.095], [0.278, -0.082], [R, -0.055], [R, 0.055], [0.278, 0.082], [0.25, 0.095], [0.198, 0.088]], 0x1b1c1e); lathe([[0.198, 0.088], [0.19, 0.078], [0.175, 0.03], [0.17, -0.08]], 0xc3c9cd); q.add(new T.CircleGeometry(0.18, 20), 0x33383c, place(0, 0, 0.005)); q.add(new T.CircleGeometry(0.19, 16), 0x222528, place(0, 0, -0.085, 0, Math.PI));
  for (let i = 0; i < 5; i++) for (const d of [-0.16, 0.16]) q.add(new T.BoxGeometry(0.15, 0.026, 0.022), 0xd4dadd, new T.Matrix4().makeRotationZ(i * 1.2566 + d * 0.9).multiply(place(0.112, 0, 0.062, 0, 0.12, d * 0.35)));
  q.add(new T.CylinderGeometry(0.045, 0.05, 0.03, 12), 0xc3c9cd, place(0, 0, 0.062, Math.PI / 2)); return q.geometry();
}

const made = {}; let shared = null;
// Makes one car. own: the learner's car, with clear glass and finer shapes. The wheels cast no shadow: the dark patch below does that
export function makeBody(pic, color, own, kind = 'hatch') {
  const shapes = made[kind + own] ||= buildShapes(!own, kind), size = MODELS[kind].wheel; shared ||= { trim: new T.MeshStandardMaterial({ vertexColors: true, roughness: 0.75 }), stick: new T.MeshStandardMaterial({ map: decals(pic), roughness: 0.35 }), wheel: new T.MeshStandardMaterial({ vertexColors: true, roughness: 0.55, metalness: 0.15 }) };
  const g = new T.Group(), put = (s, m, shade) => { const q = new T.Mesh(s, m); q.castShadow = !!shade; g.add(q); return q; };
  put(shapes.paint, new T.MeshStandardMaterial({ color, roughness: 0.28, metalness: 0.35 }), true).receiveShadow = true; put(shapes.trim, shared.trim); put(shapes.stick, shared.stick);
  const pane = new T.MeshStandardMaterial({ color: own ? 0xbfd3d6 : 0x24313a, transparent: true, opacity: own ? 0.18 : 0.8, roughness: 0.06, metalness: 0.1, depthWrite: false, side: own ? T.DoubleSide : T.FrontSide }); g.glass = put(shapes.glass, pane); g.glass.renderOrder = 5;
  const lamp = c => new T.MeshBasicMaterial({ color: c }), stop = lamp(0x7a1512); put(shapes.red, stop); g.stop = [stop]; g.blink = {}; for (const k of [-1, 1]) { g.blink[k] = lamp(0x9a5a14); put(shapes.amber[k], g.blink[k]); }
  g.wheels = []; for (const [x, z] of [[0, -0.745], [0, 0.745], [CAR.L, -0.745], [CAR.L, 0.745]]) { const h = new T.Group(), sp = new T.Group(), w = new T.Mesh(shapes.wheel, shared.wheel); if (z < 0) w.rotation.y = Math.PI; sp.add(w); h.add(sp); h.scale.setScalar(size); h.position.set(x, CAR.wheel * size, z); g.add(h); g.wheels.push({ h, sp, front: x > 1 }); }
  // A soft dark patch under the car, so it stands on the road even when a slow phone has dropped its shadows
  const under = new T.Mesh(new T.PlaneGeometry(4.9, 2.5), new T.MeshBasicMaterial({ map: shared.stick.map, transparent: true, opacity: 0.5, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -3, polygonOffsetUnits: -30 })), [a, b, c, d] = CELL.shade, u = under.geometry.attributes.uv; for (let i = 0; i < 4; i++) u.setXY(i, a + (c - a) * u.getX(i), b + (d - b) * u.getY(i)); under.rotation.x = -Math.PI / 2; under.position.set(1.27, 0.02, 0); under.renderOrder = 1; g.add(under);
  g.outside = g.children.filter(m => m.isMesh && [shared.stick, stop, g.blink[-1], g.blink[1], under.material].includes(m.material)); // the driver cannot see these
  g.stickMaterial = shared.stick; return g;
}
