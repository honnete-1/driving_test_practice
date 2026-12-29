// Houses on the hills, shops by the road, towers downtown, trees and lamps.
import * as T from 'three';
import { land } from './terrain.js';
import { NIGHT, WARM, glows } from './light.js';
import { forest } from './plants.js';

export function addCity(kit) {
  const { scene, rnd, mat, box, cyl, pick, pic } = kit, trees = [], bulbs = [];
  const M = new T.Matrix4(), Q = new T.Quaternion(), UP = new T.Vector3(0, 1, 0), P = new T.Vector3(), Z = new T.Vector3(), C = new T.Color();
  // Many copies of one shape. They are kept in eight directions around the yard, so what is behind the car is not drawn
  const sets = [], inst = (g, m) => { const bins = {}; sets.push({ g, m, bins }); return (x, h, y, a, w, t, d, c) => { const k = Math.floor((Math.atan2(y, x) / 6.28319 + 1) % 1 * 8), b = bins[k] ||= { at: [], c: [] }; M.compose(P.set(x, h, -y), Q.setFromAxisAngle(UP, a), Z.set(w, t, d)); b.at.push(...M.elements); C.set(c ?? 0xffffff); b.c.push(C.r, C.g, C.b); }; };
  const finish = () => { for (const { g, m, bins } of sets) for (const b of Object.values(bins)) { const n = b.at.length / 16, q = new T.InstancedMesh(g, m, n); q.instanceMatrix.array.set(b.at); q.instanceColor = new T.InstancedBufferAttribute(new Float32Array(b.c), 3); q.computeBoundingSphere(); scene.add(q); } };
  const unit = new T.BoxGeometry(1, 1, 1), pyr = new T.CylinderGeometry(0, 0.78, 1, 4, 1); pyr.rotateY(Math.PI / 4);
  const walls = inst(unit, mat(0xffffff)), roofs = inst(pyr, mat(0xffffff)), pane = mat(0xffffff), glass = inst(unit, pane);
  pane.onBeforeCompile = s => { // at dusk some windows have a light on; the coloured shop signs are left out
    s.uniforms.night = NIGHT; s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying float vRoom;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvRoom = fract(sin(dot(instanceMatrix[3].xyz, vec3(12.99, 78.23, 37.7))) * 43758.5);');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nuniform float night; varying float vRoom;').replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\nif (night > 0.5 && vRoom > 0.55 && vColor.b > vColor.g && vColor.b < 0.3) totalEmissiveRadiance += vec3(1.0, 0.4, 0.09) * (vRoom - 0.15);');
  };
  const wc = [0xf0e4cc, 0xe9d9b8, 0xd9b98c, 0xf5efe2, 0xc98d63, 0xf3ede0], rc = [0xa3543a, 0x96492f, 0x8a4a38, 0x9da4a8, 0xb0603f, 0xa85a40, 0x8d5a45];
  const town = (x, y) => { const v = 0.5 + 0.5 * Math.sin(x * 0.011 + 0.8) * Math.cos(y * 0.013 + 2); return v > 0.3 ? 1 : v / 0.3; }; // houses stand in groups, with trees between them
  const roadNear = (x, y) => (Math.abs(y - 44) < 34 && Math.abs(x) > 60) || (Math.abs(x - 62) < 34 && y > 40);
  for (let i = 0; i < 3600; i++) {
    const t = rnd() * 6.283, r = 125 + 720 * rnd() ** 1.15, x = Math.cos(t) * r * 1.05, y = Math.sin(t) * r;
    if (roadNear(x, y) || (Math.abs(x) < 112 && Math.abs(y) < 92) || rnd() > 0.35 + 0.65 * town(x, y)) continue;
    const w = 7 + rnd() * 5, d = 6 + rnd() * 4, h = 3 + (rnd() < 0.2 ? 3 : 0), a = Math.round(rnd() * 4) * 0.4, g = land(x, y);
    walls(x, g + h / 2 - 1, y, a, w, h + 2, d, pick(wc)); roofs(x, g + h + 0.95, y, a, w * 1.12, 2.3, d * 1.16, pick(rc));
    if (i % 5 < 3) bulbs.push(x - Math.cos(t) * 7.5, g + 2.4, -y + Math.sin(t) * 7.5); // the side that looks at the yard
    if (r < 330) { glass(x, g + 1.5, y, a, w * 0.62, 1, d + 0.12, 0x39505c); glass(x, g + 1.5, y, a, w + 0.12, 1, d * 0.5, 0x39505c); }
  }
  const shop = (x, y, a, w, d, h, c) => { walls(x, h / 2, y, a, w, h, d, c); walls(x, h + 0.15, y, a, w + 0.7, 0.3, d + 0.7, pick(rc)); for (let f = 0; f < h / 3 - 0.4; f++) { glass(x, f * 3 + 1.6, y, a, w * 0.86, 1.5, d + 0.14, f ? 0x4a6878 : 0x2e3f49); glass(x, f * 3 + 1.6, y, a, w + 0.14, 1.5, d * 0.7, 0x4a6878); } glass(x, 2.85, y, a, w + 0.2, 0.5, d + 0.3, pick([0x1f6fb5, 0xd9482b, 0xf0b429, 0x2f8f5b])); };
  for (let x = -92; x < 104; x += 15) shop(x + rnd() * 3, -63 - rnd() * 4, 0, 11, 9, pick([3.6, 6.6, 6.6, 9.6]), pick(wc));
  for (let y = -44; y < 28; y += 15) { shop(82 + rnd() * 4, y, 0, 9, 11, pick([3.6, 6.6, 9.6, 12.6]), pick(wc)); shop(-82 - rnd() * 4, y, 0, 9, 11, pick([3.6, 6.6, 6.6]), pick(wc)); }
  for (let x = -48; x < 46; x += 15) shop(x, 65 + rnd() * 4, 0, 11, 9, pick([3.6, 6.6, 9.6]), pick(wc));
  for (let i = 0; i < 46; i++) { // downtown on its ridge, north-west
    const x = -430 + (rnd() - 0.5) * 260, y = 390 + (rnd() - 0.5) * 170, h = 22 + rnd() ** 2 * 85, w = 14 + rnd() * 14, g = land(x, y), c = pick([0xe2dfd6, 0xd5dadb, 0xe9e2d2, 0xc9d3d4]), pane = pick([0x4f8f84, 0x4f7f9c, 0x5f97ae]);
    walls(x, g + h / 2 - 5, y, 0.3, w, h + 10, w, c); for (let k = 4; k < h; k += 5) glass(x, g + k, y, 0.3, w + 0.5, 3.4, w + 0.5, pane);
  }
  // Royal palms and shade trees along the streets, then groves on the hills
  const tree = (x, y, kind, size = 0.9 + rnd() * 0.25) => trees.push({ x, y, kind, size });
  for (let x = -50; x < 52; x += 10) { tree(x, -53.5, 0); tree(x + 4, 34, x % 20 ? 2 : 1, 0.95); if (x < 40) tree(x, 53.8, 0); }
  for (let y = -34; y < 24; y += 10) { tree(72, y + 3, 0); tree(-71.5, y, 0); tree(52, y, 2, 0.95); tree(-51.5, y + 5, 1, 0.95); }
  for (let i = 0; i < 1500; i++) { const t = rnd() * 6.283, r = 115 + 640 * rnd(), x = Math.cos(t) * r, y = Math.sin(t) * r; if (!roadNear(x, y) && (Math.abs(x) > 112 || Math.abs(y) > 92) && rnd() < 1.1 - 0.75 * town(x, y)) tree(x, y, pick([1, 3, 1, 3, 2, 1, 0]), 0.9 + rnd() * 0.7); }
  for (const [x, y] of [[62, 44], [59.5, 46], [64.4, 42], [-47, -31], [47, -31], [-47, 30], [47, 30]]) tree(x, y, 0, 0.9);
  // Street lamps
  const lit = glows(pic); for (let x = -40; x < 50; x += 22) { lit.ball(x, 5.9, 48.9 * -1, 1.5, WARM); lit.pool(x, 47.5, 10, WARM, 0.75); cyl(0.06, 0.09, 6, mat(0x7c868d), x, 3, 50.2, scene, 6); box(0.1, 0.08, 1.6, mat(0x7c868d), x, 6, 49.5); }
  scene.add(lit.mesh());
  finish();
  { // At dusk: the small lights of the houses on the hills
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(bulbs, 3)); const p = new T.Points(g, new T.PointsMaterial({ color: 0xffd894, size: 3.2, sizeAttenuation: false, fog: false })); p.userData.evening = true; p.visible = false; scene.add(p);
  }
  // Trees close to the practice yard belong to it. The others also stand around the automated yard
  const g = new T.Group(), inner = new T.Group(), close = t => Math.abs(t.x) < 71 && Math.abs(t.y) < 50; scene.add(g, inner); const far = forest(kit, g, trees.filter(t => !close(t)), land), here = forest(kit, inner, trees.filter(close), land);
  return { inner, reach(q) { far.reach(q); here.reach(q); }, follow(x, y, yard) { far.follow(x, y); if (yard) here.follow(x, y); } };
}
