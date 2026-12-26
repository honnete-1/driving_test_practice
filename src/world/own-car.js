// The learner's car from the inside: dashboard, dials that move, seats, doors, and the people sitting in it.
import * as T from 'three';
import { CELL, makeBody, roofAt, wallZ } from './car-body.js';
import { join, pad, place, shell } from './mesh.js';

const DARK = 0x33393f, MID = 0x59626b, PALE = 0x8b9197, SEAT = 0x4d5863, PIPE = 0x7c8791, BLACK = 0x15181a;

const plain = (w, h, d) => new T.BoxGeometry(w, h, d);

export function makeOwnCar({ scene, mat, box, pic }, person) {
  const car = makeBody(pic, 0xdfe3e5, true); scene.add(car);
  car.children.forEach(m => { if (m.isMesh && [car.stickMaterial, ...car.stop, car.blink[-1], car.blink[1]].includes(m.material)) m.layers.set(1); }); // our own lamps cannot be seen in our own mirrors
  const cabin = new T.Group(); car.add(cabin); const q = shell(), stick = shell(), lining = shell(), SEATS = [-0.36, 0.36];
  const picture = (cell, x, y, z, w, h, tilt = 0) => stick.add(new T.PlaneGeometry(w, h), 0xffffff, place(x, y, z, 0, -Math.PI / 2).multiply(place(0, 0, 0, tilt))), cellUV = [], from = [2.6, 0.5, 0];
  const show = (cell, ...a) => { picture(cell, ...a); cellUV.push(cell); };

  // Dashboard: one curved sheet from door to door, dark on top so it does not shine in the windscreen
  const top = [[2.3, 0.944], [2.12, 0.96], [1.9, 0.974], [1.74, 0.974], [1.67, 0.96], [1.65, 0.93]], low = [[1.65, 0.93], [1.66, 0.85], [1.7, 0.74], [1.77, 0.6], [1.85, 0.42]];
  const sweep = pts => (u, v) => { const [x, y] = pts[Math.round(v * (pts.length - 1))], z = u * 2 - 1; return [x + 0.05 * z * z * (x < 2 ? 1 : 0), y, z * 0.735]; };
  q.sheet(sweep(top), 8, top.length - 1, DARK, { from }); q.sheet(sweep(low), 8, low.length - 1, MID, { from }); q.add(plain(0.02, 0.018, 1.36), PALE, place(1.655, 0.895, 0));
  // The hood over the dials, and the dials
  const hood = (r, d) => (u, v) => { const a = u * Math.PI; return [1.86 - v * d, 0.962 + Math.sin(a) * r * 0.72, -0.36 + Math.cos(a) * r]; }; q.sheet(hood(0.185, 0.235), 14, 2, DARK, { from: [1.75, 0.9, -0.36] }); q.sheet(hood(0.175, 0.23), 14, 2, BLACK, { from: [1.75, 0.95, -0.36], inward: true }); q.sheet((u, v) => { const a = u * Math.PI, r = 0.175 + v * 0.01; return [1.625, 0.962 + Math.sin(a) * r * 0.72, -0.36 + Math.cos(a) * r]; }, 14, 1, BLACK, { from: [2, 1, -0.36] });
  const [da, db, dc, dd] = CELL.dials, band = [da, db + (dd - db) * 0.12, dc, db + (dd - db) * 0.8], dials = new T.Group(); dials.position.set(1.735, 1.015, -0.36); dials.rotation.set(0, -Math.PI / 2, 0); const face = new T.Group(); face.rotation.x = -0.3; dials.add(face); cabin.add(dials); dials.updateMatrixWorld(true);
  stick.add(new T.PlaneGeometry(0.29, 0.148), 0xffffff, place(1.735, 1.015, -0.36, 0, -Math.PI / 2, 0).multiply(place(0, 0, 0, -0.3))); cellUV.push(band);
  const needleG = new T.BoxGeometry(0.056, 0.0032, 0.002).translate(0.022, 0, 0), needles = [-0.0725, 0.0725].map(x => { const n = new T.Mesh(needleG, new T.MeshBasicMaterial({ color: 0xff5a36 })); n.position.set(x, 0, 0.004); face.add(n); return n; });
  // Middle: screen, air vents, heater knobs, console
  q.add(pad(0.028, 0.142, 0.226, 0.012), BLACK, place(1.7, 1.0, 0.1, 0, 0, -0.1)); show(CELL.screen, 1.6845, 1.0015, 0.1, 0.2, 0.12, -0.1);
  for (const [z, w] of [[-0.64, 0.12], [0.03, 0.09], [0.17, 0.09], [0.64, 0.12]]) show(CELL.vent, 1.647 + 0.05 * (z / 0.735) ** 2, 0.858, z, w, 0.052, 0.12);
  show(CELL.knobs, 1.672, 0.785, 0.1, 0.2, 0.075, 0.3); q.add(plain(0.02, 0.15, 0.4), DARK, place(1.725, 0.73, 0.44, 0, 0, 0.42));
  q.add(plain(1.35, 0.3, 0.2), DARK, place(1.08, 0.47, 0)); q.add(pad(0.42, 0.1, 0.17, 0.04), MID, place(0.62, 0.65, 0)); q.add(new T.CylinderGeometry(0.03, 0.075, 0.1, 10), BLACK, place(1.42, 0.66, 0));
  // Floor, doors, back of the car
  const inner = { from: [1, 0.8, 0], inward: true }; q.sheet((u, v) => [-0.6 + u * 2.8, 0.31, (v - 0.5) * 1.5], 1, 1, 0x2b2f33, inner); q.sheet((u, v) => [2.14, 0.3 + v * 0.66, (u - 0.5) * 1.5], 1, 1, BLACK, inner); q.sheet((u, v) => [-0.6, 0.3 + v * 0.64, (u - 0.5) * 1.4], 1, 1, MID, inner); q.sheet((u, v) => [-0.62 + u * 0.42, 0.905, (v - 0.5) * 1.4], 1, 1, DARK, { from: [0, 0.5, 0] });
  for (const s of [-1, 1]) {
    const ys = [0.3, 0.55, 0.72, 0.8, 0.9, 0.952], ins = [0.09, 0.075, 0.06, 0.075, 0.055, 0.03]; q.sheet((u, v) => { const x = -0.6 + u * 2.8, k = Math.round(v * 5); return [x, ys[k], s * (wallZ(x, 0.94) - ins[k])]; }, 12, 5, MID, inner);
    q.sheet((u, v) => { const x = -0.6 + u * 2.8; return [x, 0.953, s * (wallZ(x, 0.95) - 0.03 * v)]; }, 10, 1, DARK, { from: [1, 0, 0] });
    for (const x of [1.15, 0.35]) { q.add(pad(0.5, 0.05, 0.075, 0.02), DARK, place(x, 0.74, s * 0.665)); q.add(plain(0.09, 0.022, 0.02), PALE, place(x + 0.28, 0.85, s * 0.705)); }
    lining.add(pad(0.13, 0.018, 0.4, 0.008), 0xa9a69e, place(1.3, 1.452, s * 0.33, 0, 0, -0.18)); // sun visor
  }
  // Seats
  for (const z of SEATS) { q.add(pad(0.5, 0.13, 0.48, 0.05), SEAT, place(0.74, 0.62, z, 0, 0, 0.09)); q.add(pad(0.13, 0.62, 0.46, 0.055), SEAT, place(0.42, 0.93, z, 0, 0, 0.2)); for (const k of [-1, 1]) { q.add(pad(0.44, 0.1, 0.07, 0.03), PIPE, place(0.76, 0.655, z + k * 0.215, 0, 0, 0.09)); q.add(pad(0.1, 0.46, 0.065, 0.03), PIPE, place(0.465, 0.9, z + k * 0.205, 0, 0, 0.2)); } q.add(pad(0.1, 0.16, 0.25, 0.045), SEAT, place(0.335, 1.32, z, 0, 0, 0.14)); q.add(plain(0.34, 0.3, 0.4), BLACK, place(0.72, 0.42, z)); }
  q.add(plain(0.44, 0.14, 1.28), SEAT, place(0.0, 0.58, 0)); q.add(pad(0.13, 0.5, 1.28, 0.05), SEAT, place(-0.25, 0.83, 0, 0, 0, 0.24)); for (const z of [-0.36, 0.36]) q.add(pad(0.08, 0.12, 0.22, 0.03), SEAT, place(-0.33, 1.11, z, 0, 0, 0.2));
  // Steering column and stalks. The inside mirror's housing
  q.add(new T.CylinderGeometry(0.045, 0.06, 0.24, 12), DARK, place(1.65, 0.92, -0.36, 0, 0, 1.2)); for (const k of [-1, 1]) q.add(plain(0.016, 0.016, 0.13), BLACK, place(1.6, 0.985, -0.36 + k * 0.11, k * -0.2));
  q.add(pad(0.028, 0.078, 0.245, 0.013), BLACK, place(1.425, 1.385, 0, 0, -0.3, 0.08)); q.add(new T.CylinderGeometry(0.008, 0.008, 0.09, 6), BLACK, place(1.45, 1.43, 0, 0, 0, -0.5));

  // The roof lining keeps one soft colour: no light reaches it from above
  lining.sheet((u, v) => roofAt(0.03 + u * 0.94, (v * 2 - 1) * 0.95, 0.035), 6, 6, 0xb9b6ae, { inward: true }); { const m = new T.MeshBasicMaterial({ vertexColors: true }); m.userData.dusk = 0.3; cabin.add(new T.Mesh(lining.geometry(), m)); }
  const inside = new T.Mesh(q.geometry(), new T.MeshLambertMaterial({ vertexColors: true })); inside.receiveShadow = true; cabin.add(inside);
  { const g = stick.geometry(), u = g.attributes.uv; cellUV.forEach(([a, b, c, d], i) => { for (let k = i * 4; k < i * 4 + 4; k++) u.setXY(k, a + (c - a) * u.getX(k), b + (d - b) * u.getY(k)); }); const m = new T.MeshBasicMaterial({ map: car.stickMaterial.map, color: 0xd8d8d8 }); m.userData.dusk = 0.75; cabin.add(new T.Mesh(g, m)); }

  // Steering wheel, gear lever and handbrake: each moves, so each is its own piece
  const single = (s, p, x, y, z) => { const m = new T.Mesh(s.geometry(), new T.MeshLambertMaterial({ vertexColors: true })); m.position.set(x, y, z); p.add(m); return m; };
  const wheelG = new T.Group(), tilt = new T.Group(); wheelG.position.set(1.545, 0.995, -0.36); wheelG.rotation.y = -Math.PI / 2; tilt.rotation.x = -0.38; wheelG.add(tilt); cabin.add(wheelG);
  const sw = shell(); sw.add(new T.TorusGeometry(0.182, 0.0145, 7, 32), 0x1d2124); sw.add(pad(0.13, 0.085, 0.045, 0.02), 0x24292d); for (const [x, y, w, h, a] of [[-0.115, 0.004, 0.12, 0.03, 0], [0.115, 0.004, 0.12, 0.03, 0], [0, -0.11, 0.032, 0.13, 0]]) sw.add(pad(w, h, 0.016, 0.006), 0x30363b, place(x, y, 0.004, 0, 0, a)); for (const k of [-1, 1]) sw.add(pad(0.05, 0.018, 0.006, 0.003), 0x9aa1a7, place(k * 0.1, 0.005, 0.013)); sw.add(new T.BoxGeometry(0.022, 0.03, 0.032), 0xf2c21c, place(0, 0.182, 0)); const spin = single(sw, tilt, 0, 0, 0);
  const lv = shell(); lv.add(new T.CylinderGeometry(0.008, 0.01, 0.17, 8), 0xb8bfc4, place(0, 0.085, 0)); lv.add(new T.SphereGeometry(0.03, 12, 8), 0x111417, place(0, 0.18, 0, 0, 0, 0, [1, 1.25, 1])); const lever = single(lv, cabin, 1.42, 0.7, 0);
  const hb = shell(); hb.add(pad(0.25, 0.026, 0.03, 0.011), 0x1b1f22, place(0.125, 0, 0)); hb.add(new T.CylinderGeometry(0.007, 0.007, 0.012, 6), 0xc0c6ca, place(0.253, 0, 0, 0, 0, Math.PI / 2)); const brake = single(hb, cabin, 0.86, 0.66, 0.0);
  // Pedals from left to right: clutch (manual only), brake, gas. They go down with the learner's feet
  const pedals = {}; for (const [id, z, w, h] of [['clu', -0.5, 0.07, 0.06], ['brk', -0.39, 0.08, 0.06], ['thr', -0.27, 0.05, 0.12]]) { const p = shell(); p.add(pad(0.022, 0.2, 0.018, 0.006), 0x8b9197, place(0.02, -0.1, 0)); p.add(pad(0.02, h, w, 0.008), 0x14171a, place(0, -0.2, 0, 0, 0, -0.35)); pedals[id] = single(p, cabin, 1.93, 0.66, z); }
  const glasses = {}; // Mirror glass, turned towards the driver. Left and right are swapped, as in a real mirror. view.js puts the live pictures on
  for (const [id, x, y, z, w, h, turn, up] of [['mL', 1.925, 1.045, -0.938, 0.182, 0.106, 0.2, 0], ['mC', 1.4095, 1.3835, -0.005, 0.228, 0.064, -0.3, 0.08], ['mR', 1.925, 1.045, 0.938, 0.182, 0.106, -0.2, 0]]) { const g = new T.PlaneGeometry(w, h), u = g.attributes.uv; for (let i = 0; i < 4; i++) u.setXY(i, 1 - u.getX(i), id === 'mC' ? 0.2 + 0.56 * u.getY(i) : u.getY(i)); const m = new T.Mesh(g, new T.MeshBasicMaterial({ color: 0x9fb4bf })); m.rotation.order = 'YXZ'; m.rotation.set(up, -Math.PI / 2 + turn, 0); m.position.set(x, y, z); car.add(m); glasses[id] = m; }

  // The people. Each one is joined into a single piece
  const sit = (o, z) => { const p = person({ seated: true, shins: true, ...o }); join(p); p.scale.setScalar(0.8); p.position.set(0.62, 0.05, z); cabin.add(p); return p; };
  const teacher = sit({ shirt: 0xf0b429, skin: 0x5f3d29 }, 0.36), officer = sit({ shirt: 0x24495c, vest: true, cap: 0x24495c, skin: 0x4a2d1d }, 0.36), driver = sit({ shirt: 0xe9e4d8, skin: 0x6d452e }, -0.36);
  const clip = box(0.03, 0.05, 0.03, mat(0xc8201f), 0.56, 0.76, -0.1, cabin); // belt buckle
  const strap = box(0.02, 0.62, 0.05, mat(0x20262b), 0.83, 1.08, -0.36, cabin); strap.rotation.set(0.75, 0, 0.1);
  return { car, cabin, spin, lever, brake, pedals, needles, glasses, teacher, officer, driver, clip, strap };
}
