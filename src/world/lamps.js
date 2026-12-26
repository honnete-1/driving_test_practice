// Street lamps beside the real roads. Their places and their look are ours. At dusk each one has a glow and a pool of light on the ground.
import * as T from 'three';
import { AREA, groundAt } from '../sim/index.js';
import { LEVELS } from '../quality.js';
import { WARM, glows } from './light.js';
import { place, shell } from './mesh.js';

const HIGH = 7.2, ARM = 1.9, STEP = 14;

export function addLamps({ pic }, group) {
  const { lamps } = AREA, q = shell(), grey = 0x7f888e;
  q.add(new T.CylinderGeometry(0.05, 0.1, HIGH, 6, 1, true), grey, place(0, HIGH / 2, 0)); q.add(new T.CylinderGeometry(0.035, 0.045, ARM, 5, 1, true), grey, place(ARM / 2 - 0.03, HIGH + 0.1, 0, 0, 0, -Math.PI / 2 + 0.1)); q.add(new T.BoxGeometry(0.62, 0.09, 0.24), 0x5d666c, place(ARM + 0.1, HIGH + 0.18, 0)); q.add(new T.BoxGeometry(0.5, 0.02, 0.18), 0xf4f0e2, place(ARM + 0.1, HIGH + 0.125, 0));
  const posts = new T.InstancedMesh(q.geometry(), new T.MeshLambertMaterial({ vertexColors: true }), lamps.length), m = new T.Matrix4(), lit = glows(pic), parts = []; posts.frustumCulled = false; group.add(posts);
  for (const t of lamps) { const from = lit.size(), x = t.x + Math.cos(t.to) * (ARM + 0.1), y = t.y + Math.sin(t.to) * (ARM + 0.1); lit.ball(x, groundAt(t.x, t.y) + HIGH + 0.1, -y, 1.7, WARM); lit.pool(x, y, 11, WARM, 0.75); parts.push(lit.index.slice(from)); }
  const glow = lit.mesh(), ix = glow.geometry.index; glow.frustumCulled = false; group.add(glow);
  let lx = 1e9, ly = 1e9, far = LEVELS.medium.lamps;
  return {
    reach(level) { far = level.lamps; lx = 1e9; },
    follow(x, y) { // draw only the lamps that are near enough
      if (Math.hypot(x - lx, y - ly) < STEP) return; lx = x; ly = y; let n = 0, k = 0;
      lamps.forEach((t, i) => { if (Math.hypot(t.x - x, t.y - y) > far) return; m.makeRotationY(t.to).setPosition(t.x, groundAt(t.x, t.y), -t.y); posts.setMatrixAt(n++, m); ix.array.set(parts[i], k); k += parts[i].length; });
      posts.count = n; posts.visible = n > 0; posts.instanceMatrix.needsUpdate = true; glow.geometry.setDrawRange(0, k); ix.needsUpdate = true;
    }
  };
}
