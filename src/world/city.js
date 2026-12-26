// Houses on the hills, shops by the road, towers downtown, trees and lamps.
import * as T from 'three';
import { land } from './terrain.js';
import { NIGHT, WARM, glows } from './light.js';

export function addCity({ scene, rnd, mat, add, box, cyl, pick, pic }) {
  const M = new T.Matrix4(), Q = new T.Quaternion(), UP = new T.Vector3(0, 1, 0), P = new T.Vector3(), Z = new T.Vector3(), C = new T.Color();
  const inst = (g, m, n) => { const q = new T.InstancedMesh(g, m, n); q.count = 0; q.frustumCulled = false; scene.add(q); return (x, h, y, a, w, t, d, c) => { M.compose(P.set(x, h, -y), Q.setFromAxisAngle(UP, a), Z.set(w, t, d)); q.setMatrixAt(q.count, M); if (c !== undefined) q.setColorAt(q.count, C.set(c)); q.count++; }; };
  const unit = new T.BoxGeometry(1, 1, 1), pyr = new T.CylinderGeometry(0, 0.78, 1, 4, 1); pyr.rotateY(Math.PI / 4);
  const walls = inst(unit, mat(0xffffff), 1900), roofs = inst(pyr, mat(0xffffff), 1500), pane = mat(0xffffff), glass = inst(unit, pane, 1800);
  pane.onBeforeCompile = s => { // at dusk some windows have a light on; the coloured shop signs are left out
    s.uniforms.night = NIGHT; s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying float vRoom;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvRoom = fract(sin(dot(instanceMatrix[3].xyz, vec3(12.99, 78.23, 37.7))) * 43758.5);');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nuniform float night; varying float vRoom;').replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\nif (night > 0.5 && vRoom > 0.55 && vColor.b > vColor.g && vColor.b < 0.3) totalEmissiveRadiance += vec3(1.0, 0.4, 0.09) * (vRoom - 0.15);');
  };
  const wc = [0xf0e4cc, 0xe6d2ad, 0xd9b98c, 0xf5efe2, 0xc98d63, 0xe9e2d6], rc = [0xb4512e, 0xa3472a, 0x8d5a45, 0x6f8797, 0xc05f36, 0x4f6d80];
  const roadNear = (x, y) => (Math.abs(y - 44) < 34 && Math.abs(x) > 60) || (Math.abs(x - 62) < 34 && y > 40);
  for (let i = 0; i < 1050; i++) {
    const t = rnd() * 6.283, r = 125 + 560 * rnd() ** 1.3, x = Math.cos(t) * r * 1.05, y = Math.sin(t) * r;
    if (roadNear(x, y) || (Math.abs(x) < 112 && Math.abs(y) < 92)) continue;
    const w = 7 + rnd() * 5, d = 6 + rnd() * 4, h = 3 + (rnd() < 0.2 ? 3 : 0), a = Math.round(rnd() * 4) * 0.4, g = land(x, y);
    walls(x, g + h / 2 - 1, y, a, w, h + 2, d, pick(wc)); roofs(x, g + h + 0.8, y, a, w * 1.05, 1.9, d * 1.08, pick(rc));
    if (r < 330) { glass(x, g + 1.5, y, a, w * 0.62, 1, d + 0.12, 0x39505c); glass(x, g + 1.5, y, a, w + 0.12, 1, d * 0.5, 0x39505c); }
  }
  const shop = (x, y, a, w, d, h, c) => { walls(x, h / 2, y, a, w, h, d, c); walls(x, h + 0.15, y, a, w + 0.7, 0.3, d + 0.7, pick(rc)); for (let f = 0; f < h / 3 - 0.4; f++) { glass(x, f * 3 + 1.6, y, a, w * 0.86, 1.5, d + 0.14, f ? 0x4a6878 : 0x2e3f49); glass(x, f * 3 + 1.6, y, a, w + 0.14, 1.5, d * 0.7, 0x4a6878); } glass(x, 2.85, y, a, w + 0.2, 0.5, d + 0.3, pick([0x1f6fb5, 0xd9482b, 0xf0b429, 0x2f8f5b])); };
  for (let x = -92; x < 104; x += 15) shop(x + rnd() * 3, -63 - rnd() * 4, 0, 11, 9, pick([3.6, 6.6, 6.6, 9.6]), pick(wc));
  for (let y = -44; y < 28; y += 15) { shop(82 + rnd() * 4, y, 0, 9, 11, pick([3.6, 6.6, 9.6, 12.6]), pick(wc)); shop(-82 - rnd() * 4, y, 0, 9, 11, pick([3.6, 6.6, 6.6]), pick(wc)); }
  for (let x = -48; x < 46; x += 15) shop(x, 65 + rnd() * 4, 0, 11, 9, pick([3.6, 6.6, 9.6]), pick(wc));
  for (let i = 0; i < 46; i++) { // downtown on its ridge, north-west
    const x = -430 + (rnd() - 0.5) * 260, y = 390 + (rnd() - 0.5) * 170, h = 22 + rnd() ** 2 * 85, w = 14 + rnd() * 14, g = land(x, y), c = pick([0xd8dee0, 0xb9c7cf, 0xe6ddcd, 0x8fa7b5]);
    walls(x, g + h / 2 - 5, y, 0.3, w, h + 10, w, c); for (let k = 4; k < h; k += 5) glass(x, g + k, y, 0.3, w + 0.5, 2.6, w + 0.5, 0x4b6f86);
  }
  const trunk = inst(new T.CylinderGeometry(0.5, 0.7, 1, 6), mat(0x6b4a30), 900), leaf = inst(new T.IcosahedronGeometry(1, 1), mat(0xffffff, { flatShading: true }), 1700), greens = [0x3d7a35, 0x4c8c3a, 0x2f6a36, 0x6a9c3f];
  const tree = (x, y, k = 1) => { const g = land(x, y), h = (3 + rnd() * 2.5) * k; trunk(x, g + h / 2, y, 0, 0.35 * k, h, 0.35 * k); leaf(x, g + h + 0.8 * k, y, rnd() * 3, 2 * k, 1.8 * k, 2 * k, pick(greens)); leaf(x + 0.9 * k, g + h + 1.7 * k, y + 0.5, rnd() * 3, 1.4 * k, 1.3 * k, 1.4 * k, pick(greens)); };
  for (let x = -50; x < 52; x += 10) { tree(x, -53.5); tree(x + 4, 34); if (x < 40) tree(x, 53.8); }
  for (let y = -34; y < 24; y += 10) { tree(72, y + 3); tree(-71.5, y); tree(52, y); tree(-51.5, y + 5); }
  for (let i = 0; i < 480; i++) { const t = rnd() * 6.283, r = 120 + 420 * rnd(), x = Math.cos(t) * r, y = Math.sin(t) * r; if (!roadNear(x, y) && (Math.abs(x) > 112 || Math.abs(y) > 92)) tree(x, y, 1 + rnd() * 0.7); }
  const palm = (x, y) => { const h = 5.4; cyl(0.13, 0.2, h, mat(0x8a6b48), x, h / 2, -y, scene, 7).castShadow = true; const lm = mat(0x3f8a3a, { side: T.DoubleSide }); for (let i = 0; i < 9; i++) { const g = new T.PlaneGeometry(2.6, 0.45, 4, 1), p = g.attributes.position; for (let k = 0; k < p.count; k++) { const u = p.getX(k) + 1.3; p.setZ(k, 0.28 * u - 0.24 * u * u); p.setX(k, u); p.setY(k, p.getY(k) * (1 - u / 3)); } g.rotateX(-Math.PI / 2); g.computeVertexNormals(); const m = add(g, lm, x, h, -y); m.rotation.y = i * 0.698; m.castShadow = true; } };
  palm(62, 44); palm(59.5, 46); palm(64.4, 42); palm(-47, -31); palm(47, -31); palm(-47, 30); palm(47, 30);
  // Street lamps
  const lit = glows(pic); for (let x = -40; x < 50; x += 22) { lit.ball(x, 5.9, 48.9 * -1, 1.5, WARM); lit.pool(x, 47.5, 10, WARM, 0.75); cyl(0.06, 0.09, 6, mat(0x7c868d), x, 3, 50.2, scene, 6); box(0.1, 0.08, 1.6, mat(0x7c868d), x, 6, 49.5); }
  scene.add(lit.mesh());
}
