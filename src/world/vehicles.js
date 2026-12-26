// Car bodies, motos and buses.
import * as T from 'three';
import { makeBody } from './car-body.js';
import { join } from './mesh.js';

export function makeVehicles({ mat, add, box, cyl, pic }, person) {
  const carBody = color => makeBody(pic, color, false);
  function moto() { const g = new T.Group(), k = mat(0x181a1c), r = mat(0xc8201f); for (const x of [-0.6, 0.6]) { const w = add(new T.TorusGeometry(0.27, 0.06, 8, 20), k, x, 0.33, 0, g); w.castShadow = true; } box(0.8, 0.16, 0.2, r, 0.05, 0.72, 0, g).castShadow = true; box(0.6, 0.08, 0.22, k, -0.25, 0.84, 0, g); box(0.4, 0.3, 0.2, mat(0x777f85), 0, 0.45, 0, g); box(0.05, 0.05, 0.6, k, 0.48, 1.0, 0, g); const p = person({ seated: true, shirt: 0xd8372b }); p.scale.setScalar(0.92); p.position.set(-0.12, 0.08, 0); g.add(p); add(new T.SphereGeometry(0.16, 12, 9), r, -0.12, 1.6, 0, g); join(g); return g; }
  function bus() { const g = new T.Group(), w = mat(0xf3f3ef), y = mat(0x2f8f5b); box(4.8, 1.55, 1.8, w, 1.4, 1.25, 0, g).castShadow = true; box(4.84, 0.22, 1.84, y, 1.4, 0.95, 0, g); box(4.4, 0.55, 1.84, mat(0x33454f), 1.3, 1.55, 0, g); box(0.05, 0.6, 1.6, mat(0x33454f), 3.82, 1.5, 0, g); for (const x of [0, 2.9]) for (const z of [-0.8, 0.8]) cyl(0.33, 0.33, 0.22, mat(0x15181a), x, 0.33, z, g).rotation.x = Math.PI / 2; g.children.forEach(c => c.position.x -= 0.6); join(g); return g; }
  return { carBody, moto, bus };
}
