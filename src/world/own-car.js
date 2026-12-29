// The learner's car from the inside. Three cabins share the seats, doors and controls below; the dashboard, wheel and colours come from models.js.
// Same frame as the body: x forward from the rear axle, y up, z to the right. The driver sits at z = -0.36.
import { dropsPicture } from './rain.js';
import * as T from 'three';
import { makeBody, shapeOf } from './car-body.js';
import { DIAL, makeDials } from './dials.js';
import { makeDriver } from './hands.js';
import { join, pad, place, shell } from './mesh.js';
import { MODELS } from './models.js';

const BLACK = 0x131517, FLOOR = 0x25282b, plain = (w, h, d) => new T.BoxGeometry(w, h, d), tube = (r0, r1, l, n = 14) => new T.CylinderGeometry(r0, r1, l, n);
const FACE = place(0, 0, 0, 0, -Math.PI / 2), RADIUS = 0.186;

// One picture sheet per car for the screen, the switches and the gear patterns. Boxes are [left, bottom, right, top] from 0 to 1
const CELL = { screen: [0, 0.5, 0.5, 1], climate: [0.5, 0.75, 1, 1], doors: [0.5, 0.625, 0.75, 0.75], thumb: [0.75, 0.625, 0.875, 0.75], hazard: [0.5, 0.5, 0.625, 0.625], start: [0.625, 0.5, 0.75, 0.625], knob: [0.75, 0.5, 0.875, 0.625], gate: [0.875, 0.5, 1, 0.75] };
function pictures(pic, dash) {
  return pic(1024, 1024, (c, W) => {
    const on = (k, f) => { const [a, b, d, e] = CELL[k].map(v => v * W), w = d - a, h = e - b; c.save(); c.beginPath(); c.rect(a, W - e, w, h); c.clip(); c.translate(a, W - e); f(w, h); c.restore(); }, disc = (x, y, r, s) => { c.beginPath(); c.arc(x, y, r, 0, 7); c.fillStyle = s; c.fill(); };
    const text = (s, x, y, px, col, weight = 700, align = 'center') => { c.fillStyle = col; c.font = `${weight} ${px}px Overpass, Arial, sans-serif`; c.textAlign = align; c.textBaseline = 'middle'; c.fillText(s, x, y); };
    const tile = (x, y, w, h, s) => { c.beginPath(); c.roundRect(x, y, w, h, 12); c.fillStyle = s; c.fill(); };
    on('screen', (w, h) => {
      c.fillStyle = '#07090c'; c.fillRect(0, 0, w, h);
      if (dash === 'round') { tile(24, 30, w - 48, 250, '#12324c'); text('RADIO', w / 2, 110, 74, '#eaf4fb', 800); text('FM 92.0', w / 2, 205, 56, '#9fd0ee', 600); for (let i = 0; i < 6; i++) { tile(24 + (i % 3) * 158, 310 + Math.floor(i / 3) * 92, 146, 78, '#262c32'); text(String(i + 1), 97 + (i % 3) * 158, 351 + Math.floor(i / 3) * 92, 42, '#cdd5da', 700); } }
      else { // A small drawn map and big touch buttons
        const mapH = dash === 'tall' ? 270 : 300, mapW = dash === 'tall' ? w : 300; c.save(); c.beginPath(); c.rect(0, 0, mapW, mapH); c.clip(); c.fillStyle = '#1b2a22'; c.fillRect(0, 0, mapW, mapH); c.lineCap = 'round'; for (const [col, l] of [['#46525c', 30], ['#77838c', 20]]) { c.strokeStyle = col; c.lineWidth = l; c.beginPath(); c.moveTo(-10, mapH * 0.85); c.quadraticCurveTo(mapW * 0.45, mapH * 0.8, mapW * 0.5, mapH * 0.45); c.quadraticCurveTo(mapW * 0.55, mapH * 0.1, mapW + 10, mapH * 0.12); c.moveTo(mapW * 0.1, -10); c.lineTo(mapW * 0.5, mapH * 0.45); c.lineTo(mapW * 0.95, mapH + 10); c.stroke(); } disc(mapW * 0.5, mapH * 0.45, 34, '#77838c'); disc(mapW * 0.5, mapH * 0.45, 15, '#1b2a22'); disc(mapW * 0.36, mapH * 0.78, 15, '#ffd23e'); c.restore();
        const list = dash === 'tall' ? [[14, 284, 236, 104], [262, 284, 236, 104], [14, 402, 154, 96], [180, 402, 154, 96], [346, 402, 152, 96]] : [[314, 12, 186, 136], [314, 160, 186, 136], [12, 314, 156, 186], [180, 314, 156, 186], [348, 314, 152, 186]], col = ['#1f5f8f', '#2b3138', '#2b3138', '#2b3138', '#2b3138'], word = ['FM 92.0', 'MEDIA', '♪', '+', '☰']; list.forEach(([x, y, a, b], i) => { tile(x, y, a, b, col[i]); text(word[i], x + a / 2, y + b / 2, i < 2 ? 38 : 56, '#e8eef2', 700); }); }
    });
    on('climate', (w, h) => { c.fillStyle = '#121416'; c.fillRect(0, 0, w, h); for (const [x, s] of [[w * 0.2, '22°'], [w * 0.8, '22°']]) { tile(x - 62, 24, 124, 74, '#04070a'); text(s, x, 64, 50, '#9fd8ff', 700); } tile(w / 2 - 70, 24, 140, 74, '#04070a'); for (let i = 0; i < 5; i++) { c.fillStyle = i < 3 ? '#9fd8ff' : '#27333b'; c.fillRect(w / 2 - 46 + i * 20, 80 - i * 9, 12, 10 + i * 9); } ['A/C', 'MAX', 'AUTO', '↻', 'OFF'].forEach((s, i) => { tile(16 + i * 98, 130, 88, 96, '#2a2f34'); text(s, 60 + i * 98, 180, 30, '#dfe5e8', 700); }); });
    on('doors', (w, h) => { c.fillStyle = '#15181a'; c.fillRect(0, 0, w, h); for (let i = 0; i < 4; i++) { tile(14 + i * 60, 22, 50, 84, '#30363b'); c.fillStyle = '#c9d0d4'; c.fillRect(30 + i * 60, 44, 18, 4); c.strokeStyle = '#c9d0d4'; c.lineWidth = 3; c.strokeRect(28 + i * 60, 58, 22, 22); } });
    on('thumb', (w, h) => { c.fillStyle = '#1b1f22'; c.fillRect(0, 0, w, h); [['+', 0.5, 0.2], ['−', 0.5, 0.8], ['‹', 0.2, 0.5], ['›', 0.8, 0.5]].forEach(([s, x, y]) => text(s, w * x, h * y, 44, '#dfe4e7', 700)); disc(w / 2, h / 2, 15, '#59626a'); });
    on('hazard', (w, h) => { c.fillStyle = '#1d2023'; c.fillRect(0, 0, w, h); c.strokeStyle = '#ff4030'; c.lineJoin = 'round'; for (const [k, l] of [[1, 9], [0.45, 6]]) { c.lineWidth = l; c.beginPath(); c.moveTo(w / 2, h * 0.56 - 46 * k); c.lineTo(w / 2 + 46 * k, h * 0.56 + 32 * k); c.lineTo(w / 2 - 46 * k, h * 0.56 + 32 * k); c.closePath(); c.stroke(); } });
    on('start', (w, h) => { c.fillStyle = '#111315'; c.fillRect(0, 0, w, h); disc(w / 2, h / 2, 62, '#c4cacd'); disc(w / 2, h / 2, 54, '#1b1e21'); text('START', w / 2, h * 0.4, 27, '#f2f5f6', 800); text('STOP', w / 2, h * 0.63, 27, '#ff6a55', 800); });
    on('knob', (w, h) => { c.fillStyle = '#0e1012'; c.fillRect(0, 0, w, h); c.strokeStyle = '#eef2f4'; c.lineWidth = 6; c.beginPath(); for (const x of [32, 64, 96]) { c.moveTo(x, 40); c.lineTo(x, 88); } c.moveTo(32, 64); c.lineTo(96, 64); c.stroke(); [['1', 32, 20], ['3', 64, 20], ['5', 96, 20], ['2', 32, 110], ['4', 64, 110], ['R', 96, 110]].forEach(([s, x, y]) => text(s, x, y, 30, '#eef2f4', 800)); });
    on('gate', (w, h) => { c.fillStyle = '#0e1012'; c.fillRect(0, 0, w, h); ['P', 'R', 'N', 'D'].forEach((s, i) => text(s, w / 2, 36 + i * 61, 52, '#eef2f4', 800)); });
  });
}
// A fine grain for leather, cloth and plastic
const grain = pic => { const t = pic(128, 128, (c, W) => { const d = c.createImageData(W, W); let q = 5; for (let i = 0; i < d.data.length; i += 4) { q = (q * 16807) % 2147483647; const v = 222 + q % 33; d.data[i] = d.data[i + 1] = d.data[i + 2] = v; d.data[i + 3] = 255; } c.putImageData(d, 0, 0); }); t.wrapS = t.wrapT = T.RepeatWrapping; return t; };
// Lays the grain over every surface, and makes low corners darker, because little daylight gets there
function finish(g) {
  const p = g.attributes.position, n = g.attributes.normal, u = g.attributes.uv, c = g.attributes.color, S = T.MathUtils.smoothstep;
  for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i), a = Math.abs(n.getX(i)), b = Math.abs(n.getY(i)), d = Math.abs(n.getZ(i)); if (a > b && a > d) u.setXY(i, z * 9, y * 9); else if (b > d) u.setXY(i, x * 9, z * 9); else u.setXY(i, x * 9, y * 9); const k = (0.42 + 0.58 * S(y, 0.32, 0.92)) * (x > 1.66 ? 0.55 + 0.45 * S(y, 0.8, 0.92) : 1); c.setXYZ(i, c.getX(i) * k, c.getY(i) * k, c.getZ(i) * k); }
  return g;
}

export function makeOwnCar({ mat, box, pic }, person, kind = 'hatch') {
  const M = MODELS[kind], L = M.inside, { wallZ, roofAt } = shapeOf(kind), lift = M.lift + M.stretch, tall = L.dash === 'tall', wide = L.dash === 'wide', round = L.dash === 'round';
  const car = makeBody(pic, M.colour, true, kind), cabin = new T.Group(); cabin.position.y = lift; car.add(cabin); car.outside.forEach(m => { if (!m.material.transparent) m.layers.set(1); }); // our own lamps cannot be seen in our own mirrors
  const q = shell(), gloss = shell(), stick = shell(), lining = shell(), cells = [], SEATS = [-0.36, 0.36], from = [2.6, 0.5, 0], inner = { from: [1, 0.8, 0], inward: true };
  const show = (cell, x, y, z, w, h, back = 0, m = null) => { stick.add(new T.PlaneGeometry(w, h), 0xffffff, m || place(x, y, z).multiply(FACE).multiply(place(0, 0, 0, back))); cells.push(cell); };

  // Dashboard: curved sheets from door to door. The upper part is dark, so it does not shine in the windscreen
  const up = tall ? 0.016 : 0, top = [[2.3, 0.944], [2.12, 0.96], [1.92, 0.974 + up], [1.74, 0.978 + up], [1.675, 0.966 + up], [1.652, 0.94]], mid = wide ? [[1.652, 0.94], [1.646, 0.915], [1.65, 0.868]] : [[1.652, 0.94], [1.655, 0.905], [1.662, 0.86]], low = [[mid[2][0], mid[2][1]], [1.655, 0.83], [1.682, 0.755], [1.76, 0.7], [2.1, 0.665]];
  const sweep = pts => (u, v) => { const [x, y] = pts[Math.round(v * (pts.length - 1))], z = u * 2 - 1; return [x + 0.05 * z * z * (x < 2 ? 1 : 0), y, z * 0.735]; }, bend = z => 0.05 * (z / 0.735) ** 2;
  q.sheet(sweep(top), 10, 5, L.top, { from }); (wide ? gloss : q).sheet(sweep(mid), 10, 2, wide ? L.strip : L.top, { from }); q.sheet(sweep(low), 10, 4, L.low, { from });
  const line = (y, x, h, colour) => gloss.sheet((u, v) => { const z = (u * 2 - 1) * 0.72; return [x + bend(z) - 0.003, y + (v - 0.5) * h, z]; }, 10, 1, colour, { from }); line(wide ? 0.942 : 0.862, wide ? 1.651 : 1.66, 0.006, L.metal); if (wide) line(0.866, 1.65, 0.005, L.metal);
  // Seams: glove box, airbag, and a line of stitches
  for (const y of [0.835, 0.7]) q.sheet((u, v) => { const z = 0.24 + u * 0.42; return [(y > 0.8 ? 1.653 : 1.706) + bend(z) - 0.002, y + v * 0.004, z]; }, 4, 1, BLACK, { from }); for (const z of [0.24, 0.66]) q.sheet((u, v) => [1.653 + 0.053 * u ** 1.4 + bend(z) - 0.002, 0.837 - u * 0.137, z + v * 0.004], 4, 1, BLACK, { from }); gloss.add(plain(0.014, 0.018, 0.09), L.metal, place(1.655 + bend(0.45), 0.815, 0.45));
  if (!round) for (let i = 0; i < 46; i++) { const z = -0.7 + i * 0.031; if (Math.abs(z + 0.36) < 0.2) continue; q.add(plain(0.003, 0.003, 0.015), L.stitch, place(1.676 + bend(z), 0.972 + up, z)); }
  // The hood over the dials
  const hz = -0.36, hr = 0.196, hood = (r, d) => (u, v) => { const a = u * Math.PI; return [1.87 - v * d, 0.955 + Math.sin(a) ** 0.6 * r * 0.93, hz + Math.sign(Math.cos(a)) * Math.abs(Math.cos(a)) ** 0.8 * r]; };
  q.sheet(hood(hr, 0.222), 18, 2, L.top, { from: [1.75, 0.9, hz] }); q.sheet(hood(hr - 0.014, 0.222), 18, 2, BLACK, { from: [1.75, 0.95, hz], inward: true }); { const a = hood(hr - 0.014, 0.222), b = hood(hr, 0.222); q.sheet((u, v) => { const s = a(u, 1), e = b(u, 1); return s.map((k, i) => k + (e[i] - k) * v); }, 18, 1, L.top, { from: [2, 1, hz] }); }
  const dials = makeDials(pic, L.dial); dials.mesh.position.set(1.728, 1.018, hz); dials.mesh.rotation.set(0, -Math.PI / 2, 0); dials.mesh.rotateX(-0.27); cabin.add(dials.mesh); q.add(plain(0.02, 0.03, 0.36), BLACK, place(1.7, 0.945, hz));
  const needleG = plain(0.058, 0.0034, 0.002).translate(0.021, 0, 0), hub = tube(0.0085, 0.0085, 0.004, 12).rotateX(Math.PI / 2), needles = [DIAL.x - 0.5, 0.5 - DIAL.x].map(x => { const s = shell(); s.add(needleG, L.dial.accent); s.add(hub, 0x25282b); const n = new T.Mesh(s.geometry(), new T.MeshBasicMaterial({ vertexColors: true })); n.position.set(x * DIAL.w, (0.5 - DIAL.y) * DIAL.h, 0.004); dials.mesh.add(n); return n; });

  // Air vents: a frame and slats that really stand out
  const vent = (z, y, w, h, up2 = false) => { const x = 1.647 + bend(z); if (h === 0) { gloss.add(new T.TorusGeometry(w, 0.007, 6, 22), L.metal, place(x, y, z).multiply(FACE)); q.add(new T.CircleGeometry(w, 18), BLACK, place(x + 0.002, y, z).multiply(FACE)); for (const k of [-0.55, 0, 0.55]) q.add(plain(0.012, 0.005, w * 2 * Math.sqrt(1 - k * k) * 0.93), 0x4a5259, place(x - 0.003, y + k * w, z, 0, 0, 0.35)); q.add(plain(0.014, w * 1.7, 0.006), 0x4a5259, place(x - 0.004, y, z)); return; } gloss.add(pad(0.016, h + 0.016, w + 0.016, 0.006), L.metal, place(x + 0.003, y, z)); q.add(plain(0.016, h, w), BLACK, place(x - 0.001, y, z)); const n = Math.round((up2 ? w : h) / 0.012); for (let i = 0; i < n; i++) { const k = (i + 0.5) / n - 0.5; q.add(up2 ? plain(0.012, h * 0.96, 0.004) : plain(0.012, 0.004, w * 0.97), 0x4a5259, place(x - 0.008, y + (up2 ? 0 : k * h), z + (up2 ? k * w : 0), 0, up2 ? 0.4 : 0, up2 ? 0 : 0.4)); } };
  if (round) { vent(-0.655, 0.9, 0.043, 0); vent(0.655, 0.9, 0.043, 0); vent(-0.075, 0.903, 0.036, 0); vent(0.135, 0.903, 0.036, 0); }
  if (wide) { vent(-0.635, 0.905, 0.13, 0.04); vent(0.6, 0.905, 0.16, 0.04); vent(-0.075, 0.905, 0.095, 0.04); vent(0.135, 0.905, 0.095, 0.04); }
  if (tall) { vent(-0.645, 0.9, 0.095, 0.062); vent(0.645, 0.9, 0.095, 0.062); vent(-0.1, 0.915, 0.036, 0.115, true); vent(0.18, 0.915, 0.036, 0.115, true); }
  // The middle: screen, switches, and a sloping panel that runs down into the console between the seats
  const mz = 0.03, slope = [[1.648, 0.885], [1.632, 0.835], [1.59, 0.785], [1.535, 0.757]], half = tall ? 0.155 : 0.142; gloss.sheet((u, v) => { const [x, y] = slope[Math.round(v * 3)], k = u * 2 - 1; return [x - 0.012 * (1 - k ** 6), y, mz + k * half]; }, 10, 3, round ? 0x2e3338 : 0x17191b, { from }); for (const s of [-1, 1]) gloss.sheet((u, v) => { const [x, y] = slope[Math.round(u * 3)]; return [x - 0.004 + v * 0.2, y + 0.002, mz + s * half]; }, 3, 1, round ? L.strip : L.metal, { from: [1.7, 0.8, 0] });
  if (round) { gloss.add(pad(0.03, 0.115, 0.225, 0.012), BLACK, place(1.672, 1.005, mz, 0, 0, -0.1)); show('screen', 1.6555, 1.0065, mz, 0.205, 0.1, -0.1); for (const k of [-0.085, 0, 0.085]) { gloss.add(tube(0.026, 0.029, 0.022, 18), 0x1c2023, place(1.597, 0.812, mz + k, 0, 0, Math.PI / 2 - 0.85)); gloss.add(new T.TorusGeometry(0.028, 0.0025, 5, 18), L.metal, place(1.602, 0.808, mz + k).multiply(FACE).multiply(place(0, 0, 0, -0.85))); gloss.add(plain(0.006, 0.022, 0.004), 0xf2f4f5, place(1.587, 0.824, mz + k, 0, 0, -0.85)); } }
  if (wide) { gloss.add(pad(0.02, 0.165, 0.29, 0.012), BLACK, place(1.655, 1.045, mz, 0, 0, -0.1)); show('screen', 1.6435, 1.046, mz, 0.272, 0.147, -0.1); show('climate', 1.6225, 0.838, mz, 0.24, 0.07, -0.42); }
  if (tall) { gloss.add(pad(0.024, 0.205, 0.215, 0.012), BLACK, place(1.642, 0.955, mz + 0.01, 0, 0, -0.1)); show('screen', 1.628, 0.956, mz + 0.01, 0.196, 0.187, -0.1); show('climate', 1.6115, 0.825, mz, 0.25, 0.068, -0.62); }
  const haz = tall ? [1.6085, 0.862, mz + 0.01] : [1.6425, 0.903, mz], start = [1.6425 + 0.004, wide ? 0.835 : 0.885, wide ? -0.15 : -0.148]; q.add(pad(0.012, 0.034, 0.034, 0.005), BLACK, place(haz[0] + 0.007, haz[1], haz[2])); show('hazard', ...haz, 0.03, 0.03); gloss.add(tube(0.02, 0.02, 0.012, 18), L.metal, place(start[0] + 0.007, start[1], start[2], 0, 0, Math.PI / 2)); show('start', ...start, 0.029, 0.029);
  // Console from the panel to the arm rest
  const crest = [[1.56, 0.762], [1.4, 0.748], [1.22, 0.705], [1.0, 0.655], [0.72, 0.65], [0.4, 0.65]], cw = tall ? 0.135 : 0.115, across = [[-1, 0.31], [-1, -0.02], [-0.86, 0], [0.86, 0], [1, -0.02], [1, 0.31]];
  q.sheet((u, v) => { const [x, y] = crest[Math.round(u * 5)], [k, h] = across[Math.round(v * 5)]; return [x, h > 0 ? h : y + h, k * cw]; }, 5, 5, wide ? L.low : L.top, { from: [1, 0.4, 0] }); q.add(pad(0.36, 0.085, 0.18, 0.03), L.seat, place(0.55, 0.69, 0)); for (const z of [-0.036, 0.036]) { gloss.add(new T.TorusGeometry(0.036, 0.004, 6, 20), L.metal, place(1.225, 0.715, z * 1.05, Math.PI / 2)); q.add(new T.CircleGeometry(0.035, 16), 0x060707, place(1.225, 0.714, z * 1.05, -Math.PI / 2)); }
  const lx = 1.43, ly = 0.744; gloss.add(new T.TorusGeometry(0.052, 0.006, 6, 24), L.metal, place(lx, ly + 0.004, 0, Math.PI / 2 - 0.0, 0.08, 0)); q.add(tube(0.016, 0.05, 0.075, 12), wide ? L.low : 0x1d2022, place(lx, ly + 0.036, 0)); for (let i = 0; i < 3; i++) q.add(new T.TorusGeometry(0.043 - i * 0.01, 0.005, 5, 16), wide ? L.pipe : 0x2b2f32, place(lx, ly + 0.014 + i * 0.021, 0, Math.PI / 2)); 
  if (tall) { const x = 1.615 + bend(0.45); gloss.add(pad(0.026, 0.026, 0.27, 0.011), L.metal, place(x, 0.955, 0.42)); for (const z of [0.3, 0.54]) gloss.add(pad(0.05, 0.022, 0.022, 0.008), L.metal, place(x + 0.02, 0.955, z)); } // the passenger's handle

  // Floor, doors, back of the car
  q.sheet((u, v) => [-0.6 + u * 2.8, 0.31, (v - 0.5) * 1.5], 1, 1, FLOOR, inner); q.sheet((u, v) => [2.14, 0.3 + v * 0.66, (u - 0.5) * 1.5], 1, 1, BLACK, inner); q.sheet((u, v) => [Math.max(-0.6, M.xb + 0.03), 0.3 + v * 0.64, (u - 0.5) * 1.4], 1, 1, L.low, inner); { const a = Math.max(-0.62, M.xb), b = -0.2 + L.back; q.sheet((u, v) => [a + u * (b - a), 0.905, (v - 0.5) * 1.4], 1, 1, L.top, { from: [0, 0.5, 0] }); } q.add(pad(0.5, 0.018, 0.4, 0.008), 0x17191b, place(1.52, 0.322, -0.37)); q.add(pad(0.5, 0.018, 0.4, 0.008), 0x17191b, place(1.52, 0.322, 0.37));
  for (const s of [-1, 1]) {
    const ys = [0.3, 0.55, 0.72, 0.8, 0.9, 0.952], ins = [0.09, 0.075, 0.06, 0.075, 0.055, 0.03], at = (x, k, more = 0) => s * (wallZ(x, 0.94) - ins[k] - more);
    q.sheet((u, v) => { const x = -0.6 + u * 2.8, k = Math.round(v * 5); return [x, ys[k], at(x, k)]; }, 12, 5, L.low, inner); q.sheet((u, v) => { const x = -0.6 + u * 2.8; return [x, 0.953, s * (wallZ(x, 0.95) - 0.034 * v)]; }, 10, 1, L.top, { from: [1, 0, 0] }); q.sheet((u, v) => { const x = -0.55 + u * 2.7; return [x, 0.9 + v * 0.05, at(x, 4, 0.002 - 0.024 * v)]; }, 10, 1, L.top, inner);
    gloss.sheet((u, v) => { const x = 0.82 + u * 0.8; return [x, 0.852 + v * 0.022, at(x, 4, 0.004)]; }, 6, 1, wide ? L.strip : L.metal, inner);
    for (const x of [1.2, 0.35]) { q.add(pad(0.56, 0.05, 0.085, 0.02), wide ? L.seat : L.top, place(x, 0.748, s * 0.662)); gloss.add(pad(0.1, 0.02, 0.022, 0.008), L.metal, place(x + 0.24, 0.83, s * 0.7)); q.add(pad(0.13, 0.055, 0.01, 0.005), BLACK, place(x + 0.24, 0.83, s * 0.712)); } q.add(new T.CircleGeometry(0.075, 18), 0x1a1c1e, place(1.62, 0.5, s * 0.672, 0, s > 0 ? Math.PI : 0)); gloss.add(new T.TorusGeometry(0.076, 0.004, 5, 20), 0x4c5358, place(1.62, 0.5, s * 0.67));
    lining.add(pad(0.13, 0.018, 0.4, 0.008), L.lining, place(1.3, 1.452, s * 0.33, 0, 0, -0.18)); // sun visor
    if (tall) q.add(pad(0.028, 0.22, 0.028, 0.012), BLACK, place(1.66, 1.2, s * 0.655, s * -0.12, 0, 0.66)); // handle on the pillar
  }
  show('doors', 0, 0, 0, 0.13, 0.055, 0, place(1.33, 0.7745, -0.664, -Math.PI / 2, 0, 0));
  // Seats: a cushion, side bolsters, stitched panels and a head rest
  for (const z of SEATS) {
    q.add(pad(0.5, 0.13, 0.48, 0.05), L.seat, place(0.74, 0.62, z, 0, 0, 0.09)); q.add(pad(0.13, 0.62, 0.46, 0.055), L.seat, place(0.42, 0.93, z, 0, 0, 0.2)); q.add(pad(0.1, 0.16, 0.25, 0.045), L.seat, place(0.335, 1.32, z, 0, 0, 0.14)); q.add(plain(0.34, 0.3, 0.4), BLACK, place(0.72, 0.42, z)); for (const k of [-0.05, 0.05]) gloss.add(tube(0.006, 0.006, 0.1, 6), 0xb0b6ba, place(0.35, 1.235, z + k));
    for (const k of [-1, 1]) { q.add(pad(0.45, 0.1, 0.075, 0.035), L.pipe, place(0.76, 0.66, z + k * 0.215, 0, 0, 0.09)); q.add(pad(0.1, 0.46, 0.07, 0.033), L.pipe, place(0.465, 0.9, z + k * 0.205, 0, 0, 0.2)); } for (let i = 0; i < 4; i++) q.add(plain(0.005, 0.005, 0.32), L.stitch, place(0.62 + i * 0.09, 0.677 + i * 0.008, z)); 
  }
  const b = L.back; q.add(plain(0.44, 0.14, 1.28), L.seat, place(0.0 + b, 0.58, 0)); q.add(pad(0.13, 0.5, 1.28, 0.05), L.seat, place(-0.25 + b, 0.83, 0, 0, 0, 0.24)); for (const z of SEATS) q.add(pad(0.08, 0.12, 0.22, 0.03), L.seat, place(-0.33 + b, 1.11, z, 0, 0, 0.2));
  // Steering column, and the right stalk for the wipers. The inside mirror's housing
  q.add(tube(0.045, 0.066, 0.24, 14), BLACK, place(1.65, 0.925, -0.36, 0, 0, 1.2)); const stalk = (o, z) => { o.add(tube(0.0075, 0.0095, 0.115, 8), BLACK, place(0, 0, z * 0.058, z * Math.PI / 2)); o.add(tube(0.0115, 0.0105, 0.04, 10), 0x2a2e31, place(0, 0, z * 0.128, z * Math.PI / 2)); o.add(tube(0.0118, 0.0118, 0.005, 10), 0xe7eaec, place(0, 0, z * 0.107, z * Math.PI / 2)); }, right = shell(); stalk(right, 1); q.add(right.geometry(), 0x2a2e31, place(1.592, 0.985, -0.36 + 0.055, -0.22));
  q.add(pad(0.03, 0.09, 0.275, 0.014), BLACK, place(1.4245, 1.385, 0, 0, -0.3, 0.08)); q.add(tube(0.008, 0.008, 0.09, 6), BLACK, place(1.45, 1.43, 0, 0, 0, -0.5));

  // The roof lining keeps one soft colour: no light reaches it from above
  lining.sheet((u, v) => roofAt(0.03 + u * 0.94, (v * 2 - 1) * 0.95, 0.035), 6, 6, L.lining, { inward: true }); { const m = new T.MeshBasicMaterial({ vertexColors: true }); m.userData.dusk = 0.3; cabin.add(new T.Mesh(lining.geometry(), m)); }
  const skin = grain(pic), rich = new T.MeshStandardMaterial({ vertexColors: true, map: skin, bumpMap: skin, bumpScale: 0.5, roughness: 0.78, envMapIntensity: 0.55 }), simple = new T.MeshLambertMaterial({ vertexColors: true });
  const inside = new T.Mesh(finish(q.geometry()), rich); inside.receiveShadow = true; cabin.add(inside); const shine = new T.MeshStandardMaterial({ vertexColors: true, roughness: 0.32, metalness: 0.45, envMapIntensity: 0.9 }); cabin.add(new T.Mesh(gloss.geometry(), shine));
  const sheetPic = new T.MeshBasicMaterial({ map: pictures(pic, L.dash), color: 0xdcdcdc }); sheetPic.userData.dusk = 0.75;
  const cut = (g, list) => { const u = g.attributes.uv; list.forEach((k, i) => { const [x0, y0, x1, y1] = CELL[k]; for (let j = i * 4; j < i * 4 + 4; j++) u.setXY(j, x0 + (x1 - x0) * u.getX(j), y0 + (y1 - y0) * u.getY(j)); }); return g; }; cabin.add(new T.Mesh(cut(stick.geometry(), cells), sheetPic));

  // Everything that moves is its own piece: wheel, signal stalk, gear lever, handbrake, pedals
  const single = (s, p, x, y, z) => { const m = new T.Mesh(s.geometry(), shine); m.position.set(x, y, z); p.add(m); return m; };
  const wheelG = new T.Group(), tilt = new T.Group(); wheelG.position.set(1.545, 0.995, -0.36); wheelG.rotation.y = -Math.PI / 2; tilt.rotation.x = -0.38; wheelG.add(tilt); cabin.add(wheelG);
  const sw = shell(); sw.add(new T.TorusGeometry(RADIUS, tall ? 0.0172 : 0.0155, 10, 44), L.rim);
  for (const [a, w] of round ? [[Math.PI - 0.12, 0.036], [0.12, 0.036], [-Math.PI / 2, 0.05]] : wide ? [[Math.PI + 0.05, 0.034], [-0.05, 0.034], [-Math.PI / 2 - 0.42, 0.03], [-Math.PI / 2 + 0.42, 0.03]] : [[Math.PI + 0.02, 0.048], [-0.02, 0.048], [-Math.PI / 2, 0.062]]) { const m = place(0, 0, 0, 0, 0, a); sw.add(pad(0.13, w, 0.018, 0.008), L.hub, m.clone().multiply(place(0.115, 0, -0.004))); sw.add(pad(0.1, w * 0.36, 0.008, 0.003), L.spoke, m.clone().multiply(place(0.122, 0, 0.0075))); }
  sw.add(new T.SphereGeometry(1, 20, 12), L.hub, place(0, -0.006, 0.0, 0, 0, 0, round ? [0.07, 0.06, 0.036] : wide ? [0.074, 0.064, 0.036] : [0.066, 0.066, 0.038])); sw.add(new T.TorusGeometry(0.0165, 0.0026, 6, 20), L.metal, place(0, -0.004, 0.0355)); for (const k of [-1, 1]) { sw.add(pad(0.034, 0.026, 0.01, 0.004), 0x0f1112, place(k * 0.094, 0.004, 0.012)); for (const j of [-1, 1]) sw.add(pad(0.011, 0.007, 0.004, 0.002), 0xc6ccd0, place(k * 0.094 + j * 0.008, 0.004, 0.018)); }
  if (!round) for (let i = 0; i < 56; i++) { const a = i / 56 * 6.2832; sw.add(plain(0.0022, 0.009, 0.002), L.stitch, place(Math.cos(a) * (RADIUS - 0.0125), Math.sin(a) * (RADIUS - 0.0125), 0.0125, 0, 0, a + 0.5 + Math.PI / 2)); } sw.add(pad(0.02, 0.0345, 0.0345, 0.006), 0xf2c21c, place(0, RADIUS, 0)); const spin = single(sw, tilt, 0, 0, 0);
  const st = shell(); stalk(st, -1); const signal = single(st, cabin, 1.592, 0.985, -0.36 - 0.055);
  const lv = shell(); lv.add(tube(0.008, 0.01, 0.17, 10), 0xc8ced2, place(0, 0.085, 0)); lv.add(new T.SphereGeometry(0.03, 16, 12), wide ? L.strip : 0x101214, place(0, 0.18, 0, 0, 0, 0, [1, 1.12, 1])); lv.add(new T.TorusGeometry(0.0225, 0.004, 6, 18), L.metal, place(0, 0.158, 0, Math.PI / 2)); const lever = single(lv, cabin, lx, ly, 0), flat = k => { const g = new T.PlaneGeometry(k === 'knob' ? 0.036 : 0.03, k === 'knob' ? 0.036 : 0.075), m = new T.Mesh(cut(g, [k]), sheetPic); m.rotation.set(-Math.PI / 2, 0, -Math.PI / 2, 'YXZ'); return m; };
  const knob = flat('knob'), gate = flat('gate'); knob.position.set(-0.004, 0.2145, 0); lever.add(knob); gate.position.set(lx - 0.012, ly + 0.0125, -0.078); gate.rotation.set(-Math.PI / 2, 0.16, -Math.PI / 2, 'ZYX'); gate.rotation.set(0, 0, 0); gate.quaternion.setFromRotationMatrix(new T.Matrix4().makeBasis(new T.Vector3(0, 0, 1), new T.Vector3(0.995, 0.09, 0).normalize(), new T.Vector3(-0.09, 0.995, 0).normalize())); knob.quaternion.setFromRotationMatrix(new T.Matrix4().makeBasis(new T.Vector3(0, 0, 1), new T.Vector3(1, 0, 0), new T.Vector3(0, 1, 0))); cabin.add(gate);
  const hb = shell(); hb.add(pad(0.25, 0.028, 0.032, 0.012), wide ? L.hub : 0x1b1f22, place(0.125, 0, 0)); hb.add(tube(0.008, 0.008, 0.014, 8), 0xd6dbde, place(0.254, 0, 0, 0, 0, Math.PI / 2)); hb.add(pad(0.02, 0.031, 0.035, 0.008), L.metal, place(0.236, 0, 0)); const brake = single(hb, cabin, 0.88, 0.672, 0);
  // Pedals from left to right: clutch (manual only), brake, gas. They go down with the learner's feet
  const pedals = {}; for (const [id, z, w, h] of [['clu', -0.5, 0.075, 0.062], ['brk', -0.385, 0.085, 0.062], ['thr', -0.268, 0.055, 0.13]]) { const p = shell(); p.add(pad(0.022, 0.2, 0.018, 0.006), 0x8b9197, place(0.02, -0.1, 0)); p.add(pad(0.02, h, w, 0.008), 0xb4babe, place(0, -0.2, 0, 0, 0, -0.35)); for (const j of [-1, 0, 1]) p.add(plain(0.008, 0.008, w * 0.86), 0x17191b, place(-0.012 - j * h * 0.11, -0.2 + j * h * 0.3, 0, 0, 0, -0.35)); pedals[id] = single(p, cabin, 1.93, 0.66, z); }
  // Mirror glass, turned towards the driver. Left and right are swapped, as in a real mirror. view.js puts the live pictures on
  const glasses = {}; for (const [id, x, y, z, w, h, turn, tip] of [['mL', 1.925, 1.045, -0.938, 0.196, 0.122, 0.2, 0], ['mC', 1.4085, 1.3835, -0.005, 0.256, 0.074, -0.3, 0.08], ['mR', 1.925, 1.045, 0.938, 0.196, 0.122, -0.2, 0]]) { const g = new T.PlaneGeometry(w, h), u = g.attributes.uv; for (let i = 0; i < 4; i++) u.setXY(i, 1 - u.getX(i), id === 'mC' ? 0.2 + 0.56 * u.getY(i) : u.getY(i)); const m = new T.Mesh(g, new T.MeshBasicMaterial({ color: 0x9fb4bf })); m.rotation.order = 'YXZ'; m.rotation.set(tip, -Math.PI / 2 + turn, 0); m.position.set(x, y + lift, z); car.add(m); glasses[id] = m; }
  // Wipers: they lie at the foot of the windscreen, and turn in the plane of the glass
  const slant = new T.Vector3(-0.79, 0.493, 0).normalize(), out = new T.Vector3(0.493, 0.79, 0).normalize(), wipers = [-0.6, 0.02].map((z, i) => { const g = new T.Group(), s = shell(); s.add(plain(0.5 - i * 0.04, 0.008, 0.014), 0x0c0d0e, place(0.29, 0, 0)); s.add(plain(0.3, 0.012, 0.01), 0x1d2022, place(0.14, 0.006, 0.008)); g.position.set(2.275 + i * 0.07, 0.985 + lift, z); g.quaternion.setFromRotationMatrix(new T.Matrix4().makeBasis(slant, new T.Vector3().crossVectors(out, slant), out)); const m = new T.Mesh(s.geometry(), shared.dark); g.add(m); car.add(g); return m; });

  // Drops on the windscreen in the rain. The wipers clear them
  const drops = new T.Mesh(new T.PlaneGeometry(1.5, 0.92), new T.MeshBasicMaterial({ map: dropsPicture(pic), transparent: true, opacity: 0, depthWrite: false })); drops.material.userData.dusk = 0.45; drops.quaternion.setFromRotationMatrix(new T.Matrix4().makeBasis(new T.Vector3(0, 0, 1), slant, new T.Vector3().crossVectors(new T.Vector3(0, 0, 1), slant))); drops.position.set(1.93, 1.215 + lift, 0); drops.renderOrder = 5; drops.visible = false; car.add(drops); let water = 0;

  // The people. Each one is joined into a single piece
  const sit = (o, z) => { const p = person({ seated: true, shins: true, ...o }); join(p); p.scale.setScalar(0.8); p.position.set(0.62, 0.05, z); cabin.add(p); return p; };
  const teacher = sit({ shirt: 0xf0b429, skin: 0x5f3d29 }, 0.36), officer = sit({ shirt: 0x24495c, vest: true, cap: 0x24495c, skin: 0x4a2d1d }, 0.36), driver = sit({ shirt: 0xe9e4d8, skin: 0x6d452e }, -0.36), me = makeDriver(cabin);
  const clip = box(0.03, 0.05, 0.03, mat(0xc8201f), 0.72, 0.72, -0.105, cabin); // belt buckle

  // Where each part is, for the "Know the car" tour: [x, y, z], and sometimes a closer place to look from
  const spot = (x, y, z, ex = 0.86, ey = 1.28, ez = -0.36) => ({ at: [x, y + lift, z], eye: [ex, ey + lift, ez] }), low2 = [1.2, 0.86, -0.36];
  const parts = {
    wheel: spot(1.545, 0.995, -0.36), horn: spot(1.51, 0.99, -0.36, 1.0, 1.2), signal: spot(1.592, 0.985, -0.54, 1.05, 1.2), wipe: spot(1.592, 1.01, -0.18, 1.05, 1.2), speedo: spot(1.728, 1.022, -0.36 + 0.085, 1.22, 1.17), rev: spot(1.728, 1.022, -0.36 - 0.085, 1.22, 1.17), lamps: spot(1.745, 1.083, -0.36, 1.2, 1.2), start: spot(...start, 1.15, 1.16, -0.28), hazard: spot(...haz, 1.1, 1.18, -0.2),
    gear: spot(lx, ly + 0.15, 0, 1.05, 1.17, -0.4), hand: spot(1.02, 0.735, 0, 1.12, 1.2, -0.34), clutch: spot(1.93, 0.46, -0.5, ...low2), brake: spot(1.93, 0.46, -0.385, ...low2), gas: spot(1.93, 0.46, -0.268, ...low2), belt: spot(0.72, 0.745, -0.105, 0.98, 1.22, -0.2), mC: spot(1.4085, 1.3835, 0), mL: spot(1.925, 1.045, -0.938), mR: spot(1.925, 1.045, 0.938)
  };
  const GEAR = { 1: [-0.24, -0.26], 2: [-0.24, 0.26], 3: [0, -0.26], 4: [0, 0.26], 5: [0.24, -0.26], R: [0.24, 0.26], N: [0, 0] }, AUTO = { P: -0.28, R: -0.1, N: 0.08, D: 0.26 }; let fine = true, was = null, busy = null, till = 0, swing = 0;
  // Moves every part to match the car in the lesson
  function pose(s, { manual, inside: seen, t, exam, legs }) {
    me.showLegs(legs !== false);
    spin.rotation.z = s.steer * 7.8; const [a, c] = manual ? GEAR[s.gear] || [0, 0] : [0, AUTO[s.gear] ?? 0]; lever.rotation.x += (a - lever.rotation.x) * 0.2; lever.rotation.z += (c - lever.rotation.z) * 0.2; signal.rotation.x += (-0.2 * s.ind - signal.rotation.x) * 0.3;
    if (was && s.gear !== was.gear) { busy = 'gear'; till = t + 0.75; } else if (was && s.hb !== was.hb) { busy = 'hand'; till = t + 0.75; } if (t > till || till - t > 2) busy = null; was = { gear: s.gear, hb: s.hb };
    brake.rotation.z += ((s.hb ? 0.5 : 0.06) - brake.rotation.z) * 0.2; for (const id in pedals) pedals[id].rotation.z = 0.3 * s[id]; pedals.clu.visible = knob.visible = manual; gate.visible = !manual;
    const flash = t % 0.8 < 0.45, side = k => flash && (s.haz || s.ind === k); for (const k of [-1, 1]) car.blink[k].color.set(side(-k) ? 0xffb02e : 0x9a5a14); car.stop.forEach(m => m.color.set(s.brk > 0.05 ? 0xff3b2f : 0x7a1512));
    needles[0].rotation.z = (225 - 270 * Math.min(1, s.we * 9.55 / 8000)) * Math.PI / 180; needles[1].rotation.z = (225 - 270 * Math.min(1, Math.abs(s.v) * 3.6 / 160)) * Math.PI / 180;
    if (seen) dials.update({ gear: s.gear, kmh: Math.round(Math.abs(s.v) * 3.6), belt: s.belt, hb: s.hb, on: s.on, lamp: !!s.lamp, wipe: !!s.wipe, haz: !!(s.haz && flash), left: side(1), right: side(-1) });
    swing = s.wipe ? swing + 1 / 60 : swing % 1.3 && swing % 1.3 < 1.27 ? swing + 1 / 60 : 0; const w = 0.5 - 0.5 * Math.cos(swing % 1.3 / 1.3 * 6.2832); wipers.forEach(m => { m.visible = fine || !!swing; m.rotation.z = -1.5 + 1.6 * w; });
    water = s.wet ? Math.max(0, Math.min(1, water + (s.wipe ? -0.02 : 0.0014))) : 0; drops.visible = !!seen && !!s.wet; drops.material.opacity = 0.3 + 0.65 * water;
    clip.material.color.set(s.belt ? 0x2f8f5b : 0xc8201f); car.wheels.forEach(q2 => { q2.h.visible = !seen; }); car.outside.forEach(m => { m.visible = !seen; }); car.glass.material.opacity = seen ? 0.05 : 0.3;
    driver.visible = !seen; me.group.visible = !!seen; teacher.visible = !exam; officer.visible = !!exam; if (seen) { car.updateWorldMatrix(true, false); me.update(s, { tilt, lever, brake, radius: RADIUS, manual, busy }); }
  }
  return { car, cabin, driver: me, glasses, pedals, parts, pose, tilt, lift, radius: RADIUS, setFine(on) { fine = on; inside.material = on ? rich : simple; } };
}
const shared = { dark: new T.MeshLambertMaterial({ vertexColors: true }) };
