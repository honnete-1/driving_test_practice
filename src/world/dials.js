// The instruments behind the steering wheel: two dials, the gear, the speed as a number, and the warning lamps.
// Everything is painted once. After that, lamps and numbers only point at another part of the picture: painting again would make a phone stutter.
import * as T from 'three';
import { drawIcon } from '../icons.js';

export const DIAL = { w: 0.34, h: 0.17, x: 0.25, r: 0.182, y: 0.575 }; // the panel in metres; the dials as parts of its width and height
const OFF = 'rgba(255,255,255,.09)', RED = 0xff4436, GREEN = 0x3fe07c, BLUE = 0x5aa8ff, AMBER = 0xffb02e;
const LAMPS = [['belt', RED], ['hand', RED], ['battery', RED], ['oil', RED], ['lights', BLUE], ['wipe', GREEN], ['hazard', AMBER]];
// The picture: the panel is the upper 512 of 768 lines. Below it lie small cells, 12 in a row, with every lamp, number and letter in white
const W = 1024, H = 512, ALL = 768, CELL = 85, KEYS = ['left', 'right', ...LAMPS.map(l => l[0]), ...'0123456789PRND'];
function paint(c, look) {
  c.fillStyle = look.back; c.fillRect(0, 0, W, ALL); const cy = H * DIAL.y, r = W * DIAL.r;
  const text = (s, x, y, px, col, weight = 700) => { c.fillStyle = col; c.font = `${weight} ${px}px Overpass, Arial, sans-serif`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(s, x, y); };
  const dial = (x, n, step, unit, red) => {
    const g = c.createRadialGradient(x, cy, r * 0.2, x, cy, r * 1.06); g.addColorStop(0, look.face); g.addColorStop(0.9, look.face); g.addColorStop(0.93, look.ring); g.addColorStop(1, look.back); c.fillStyle = g; c.beginPath(); c.arc(x, cy, r * 1.06, 0, 7); c.fill();
    const at = (i, q) => { const a = (-225 + 270 * i) * Math.PI / 180; return [x + Math.cos(a) * r * q, cy + Math.sin(a) * r * q]; };
    if (red) { c.strokeStyle = '#e03a2c'; c.lineWidth = 9; c.beginPath(); c.arc(x, cy, r * 0.87, (-225 + 270 * red) * Math.PI / 180, 45 * Math.PI / 180); c.stroke(); }
    for (let i = 0; i <= n * 4; i++) { const big = i % 4 === 0; c.strokeStyle = big ? look.ink : look.soft; c.lineWidth = big ? 6 : 2.5; c.beginPath(); c.moveTo(...at(i / n / 4, 0.9)); c.lineTo(...at(i / n / 4, big ? 0.76 : 0.83)); c.stroke(); if (big) text(String(i / 4 * step), ...at(i / n / 4, 0.59), 36, look.ink); }
    text(unit, x, cy + r * 0.72, 24, look.soft, 600);
  };
  dial(W * DIAL.x, 8, 1, 'x1000', 0.81); dial(W * (1 - DIAL.x), 8, 20, 'km/h'); text('km/h', W / 2, H * 0.74, 22, look.soft, 600);
  for (const [id, x, y, s] of SPOTS) if (id) drawIcon(c, id, x, y, s, OFF);
  KEYS.forEach((k, i) => { const x = (i % 12 + 0.5) * CELL, y = H + (Math.floor(i / 12) + 0.5) * CELL; if (k.length > 1) drawIcon(c, k, x, y, 74, '#ffffff'); else text(k, x, y + 4, 88, '#ffffff', 800); });
}
// Where lamps and numbers stand on the panel, in picture lines: [picture, x, y, size]. The gear and three digits come last
const SPOTS = [['left', W * 0.045, H * 0.12, 62], ['right', W * 0.955, H * 0.12, 62], ...LAMPS.map(([id], i) => [id, W * (0.26 + i * 0.08), H * 0.095, 60]), [null, W / 2, H * 0.4, 100], ...[-1, 0, 1].map(k => [null, W / 2 + k * 34, H * 0.64, 56])];

export function makeDials(pic, look) {
  const n = SPOTS.length + 1, g = new T.BufferGeometry(), pos = new Float32Array(n * 12), uv = new Float32Array(n * 8), col = new Float32Array(n * 12).fill(1), ix = [], tint = new T.Color(), ink = new T.Color(look.ink);
  const quad = (i, x, y, w, h, z, [u0, v0, u1, v1]) => { pos.set([x - w, y - h, z, x + w, y - h, z, x + w, y + h, z, x - w, y + h, z], i * 12); uv.set([u0, v0, u1, v0, u1, v1, u0, v1], i * 8); }, k = DIAL.w / W;
  const cell = key => { const i = KEYS.indexOf(key), x = i % 12 * CELL, y = H + Math.floor(i / 12) * CELL; return [(x + 1) / W, 1 - (y + CELL - 1) / ALL, (x + CELL - 1) / W, 1 - (y + 1) / ALL]; };
  // Shows picture 'key' at place i in a colour, or hides it when key is empty
  const set = (i, key, colour) => { const [, x, y, s] = SPOTS[i], h = key ? s * k * 0.55 : 0; quad(i + 1, (x - W / 2) * k, (H / 2 - y) * k, h, h, 0.0015, cell(key || 'P')); tint.set(colour); for (let j = 0; j < 4; j++) col.set([tint.r, tint.g, tint.b], (i + 1) * 12 + j * 3); };
  quad(0, 0, 0, DIAL.w / 2, DIAL.h / 2, 0, [0, 1 - H / ALL, 1, 1]); for (let i = 0; i < n; i++) ix.push(i * 4, i * 4 + 1, i * 4 + 2, i * 4, i * 4 + 2, i * 4 + 3);
  for (const [name, data, size] of [['position', pos, 3], ['uv', uv, 2], ['color', col, 3]]) g.setAttribute(name, new T.BufferAttribute(data, size)); g.setIndex(ix); g.boundingSphere = new T.Sphere(new T.Vector3(), DIAL.w);
  const mesh = new T.Mesh(g, new T.MeshBasicMaterial({ map: pic(W, ALL, c => paint(c, look)), vertexColors: true })); mesh.material.userData.dusk = 0.85; let last = '';
  function update(s) {
    const key = `${s.gear}${s.kmh}${[s.belt, s.hb, s.on, s.lamp, s.wipe, s.haz, s.left, s.right].map(Number).join('')}`; if (key === last) return; last = key;
    [s.left, s.right, !s.belt, s.hb, !s.on, !s.on, s.lamp, s.wipe, s.haz].forEach((on, i) => set(i, on && SPOTS[i][0], i < 2 ? GREEN : LAMPS[i - 2][1])); // battery and oil shine while the engine is off, as in a real car
    set(9, String(s.gear), ink); const t = String(s.kmh), two = t.length === 2 ? 0.5 : 0; [0, 1, 2].forEach(i => { SPOTS[10 + i][1] = W / 2 + (i - 1 + two) * 34; set(10 + i, t.length === 1 ? (i === 1 ? t : '') : t.length === 2 ? (i < 2 ? t[i] : '') : t[i], ink); }); for (const a of ['position', 'uv', 'color']) g.attributes[a].needsUpdate = true;
  }
  update({ gear: 'N', kmh: 0 }); return { mesh, update };
}
