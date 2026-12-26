// The learner's own arms and legs, seen from the driver's seat. The hands follow the wheel, and the right one goes to the gear lever and the handbrake.
import * as T from 'three';
import { pad, place, shell } from './mesh.js';

const SKIN = 0x6d452e, PALM = 0x7d5238, SHIRT = 0xe9e4d8, TROUSERS = 0x2a3140, SHOE = 0x17181a, UP = new T.Vector3(0, 1, 0);
const A = new T.Vector3(), B = new T.Vector3(), M = new T.Matrix4(), X = new T.Vector3(), Y = new T.Vector3(), Z = new T.Vector3();
// A rounded stick from a to b
function limb(q, a, b, r0, r1, colour, m = new T.Matrix4(), n = 7) {
  A.set(...a); B.set(...b); const d = B.clone().sub(A), l = d.length(), t = new T.Matrix4().compose(A.clone().addScaledVector(d, 0.5), new T.Quaternion().setFromUnitVectors(UP, d.normalize()), new T.Vector3(1, 1, 1));
  q.add(new T.CylinderGeometry(r1, r0, l, n, 1, true), colour, m.clone().multiply(t)); q.add(new T.SphereGeometry(r1, n, 5), colour, m.clone().multiply(place(...b)));
}
// A closed hand. The bar it holds runs along y; the arm comes from +x; the driver looks from +z. mirror makes the left hand
function handShape(mirror) {
  const q = shell(), m = new T.Matrix4().makeScale(1, 1, mirror ? -1 : 1), l = (a, b, r0, r1, c = SKIN) => limb(q, a, b, r0, r1, c, m);
  q.add(new T.SphereGeometry(1, 12, 9), SKIN, m.clone().multiply(place(0.05, -0.004, 0.006, 0, 0, 0.1, [0.047, 0.05, 0.024]))); q.add(new T.SphereGeometry(1, 9, 7), PALM, m.clone().multiply(place(0.03, 0.002, 0.004, 0, 0, 0, [0.028, 0.043, 0.02])));
  [[-0.036, 0.0088, 0.9], [-0.0125, 0.0098, 1], [0.011, 0.0102, 1.05], [0.034, 0.0096, 0.98]].forEach(([y, r, s]) => { l([0.045, y * 0.95, -0.006], [0.014, y, -0.03 * s], r * 1.12, r * 1.06); l([0.014, y, -0.03 * s], [-0.022 * s, y, -0.02], r * 1.06, r); l([-0.022 * s, y, -0.02], [-0.027 * s, y, 0.006], r, r * 0.84); });
  l([0.06, 0.012, 0.018], [0.03, 0.045, 0.029], 0.015, 0.0125); l([0.03, 0.045, 0.029], [0.004, 0.066, 0.024], 0.0125, 0.0105); l([0.07, -0.008, 0.008], [0.122, -0.02, 0.014], 0.031, 0.026);
  return q.geometry();
}
const WRIST = new T.Vector3(0.115, -0.018, 0.013), ELBOW = [new T.Vector3(0.98, 0.79, -0.665), new T.Vector3(0.98, 0.79, -0.07)];
const BACK = new T.Vector3(0.58, 0.98, -0.2); // the elbow when the hand is on the handbrake
export function makeDriver(cabin) {
  const g = new T.Group(), M0 = new T.MeshLambertMaterial({ vertexColors: true }), put = (geo, p = g) => { const m = new T.Mesh(geo, M0); p.add(m); return m; }; cabin.add(g);
  const hands = [put(handShape(true)), put(handShape(false))];
  // Forearms: one metre long shapes along y, stretched between wrist and elbow. The sleeve is rolled up
  const arm = () => { const q = shell(); q.add(new T.CylinderGeometry(0.034, 0.0265, 0.42, 14, 1, true), SKIN, place(0, 0.2, 0)); q.add(new T.CylinderGeometry(0.06, 0.042, 0.68, 14, 1, true), SHIRT, place(0, 0.68, 0)); q.add(new T.CylinderGeometry(0.0455, 0.0445, 0.07, 14, 1), 0xd6cfc0, place(0, 0.365, 0)); return q.geometry(); }, arms = [put(arm()), put(arm())];
  // Upper arms and thighs stay still; each lower leg turns at the knee
  const upper = shell(), still = shell(); for (const [i, z] of [[0, -0.56], [1, -0.16]]) limb(upper, [ELBOW[i].x, ELBOW[i].y, ELBOW[i].z], [0.64, 1.06, z], 0.062, 0.075, SHIRT, undefined, 9);
  for (const z of [-0.485, -0.27]) limb(still, [0.66, 0.68, z], [1.24, 0.735, z - 0.005], 0.092, 0.074, TROUSERS, undefined, 10); put(upper.geometry()); const thighs = put(still.geometry());
  const legs = [-0.49, -0.275].map(z => { const q = shell(), h = new T.Group(); h.position.set(1.24, 0.735, z); limb(q, [0, 0, 0], [0.45, -0.3, 0], 0.072, 0.047, TROUSERS, undefined, 9); q.add(pad(0.27, 0.075, 0.098, 0.032), SHOE, place(0.55, -0.335, 0, 0, 0, 0.42)); q.add(pad(0.1, 0.08, 0.09, 0.035), SHOE, place(0.45, -0.345, 0)); q.add(pad(0.27, 0.018, 0.1, 0.006), 0xd8d4cb, place(0.565, -0.37, 0, 0, 0, 0.42)); put(q.geometry(), h); g.add(h); return h; });

  // Where a hand is and how it is turned: [position, turn]
  const pose = (p, x, y) => { X.copy(x).normalize(); Z.crossVectors(X, y).normalize(); Y.crossVectors(Z, X); return [p.clone(), new T.Quaternion().setFromRotationMatrix(M.makeBasis(X, Y, Z))]; };
  const v = (x, y, z) => new T.Vector3(x, y, z), GRIP = 110 * Math.PI / 180;
  // On the wheel a hand turns with it, lets go at its limit, goes back and takes hold again. The two hands do this at different moments
  function onWheel(side, turn, tilt, radius) {
    const start = side ? 0.55 : 0.25, p = turn / GRIP + start, k = p - Math.floor(p), hold = k < 0.8, a = hold ? k : 0.8 * (1 - (k - 0.8) / 0.2), free = hold ? 0 : Math.sin((k - 0.8) / 0.2 * Math.PI);
    const f = (side ? 0.3 : Math.PI - 0.3) + (a - start) * GRIP, c = Math.cos(f), s = Math.sin(f), R = radius + free * 0.035; tilt.updateWorldMatrix(true, false); M.copy(g.matrixWorld).invert().multiply(tilt.matrixWorld);
    const point = v(c * R, s * R, free * 0.03).applyMatrix4(M), out = v(c, s, 0).transformDirection(M), along = v(-s, c, 0).multiplyScalar(side ? 1 : -1).transformDirection(M); return pose(point, out, along);
  }
  const toGear = lever => { M.copy(g.matrixWorld).invert().multiply(lever.matrixWorld); return pose(v(0, 0.192, 0).applyMatrix4(M).add(v(-0.012, 0.012, 0)), v(-0.75, 0.6, -0.12), v(0, 0, -1)); };
  const toBrake = brake => { M.copy(g.matrixWorld).invert().multiply(brake.matrixWorld); const a = v(1, 0, 0).transformDirection(M); return pose(v(0.2, 0.004, 0).applyMatrix4(M), v(-a.y, a.x, 0.1), a); };
  let way = [0, 0], first = true; const now = [], feet = [0, 0, 0, 0];
  return {
    group: g, showLegs(on) { legs.forEach(h => { h.visible = on; }); thighs.visible = on; },
    // busy: 'gear', 'hand' or null
    update(s, { tilt, lever, brake, radius, manual, busy }) {
      g.updateWorldMatrix(true, false); lever.updateWorldMatrix(true, false); brake.updateWorldMatrix(true, false);
      way = way.map((q, i) => first ? 0 : q + ((busy === ['gear', 'hand'][i] ? 1 : 0) - q) * 0.16);
      for (const i of [0, 1]) {
        const [p, q] = onWheel(i, s.steer * 7.8, tilt, radius); if (i) for (const [k, to] of [[0, toGear(lever)], [1, toBrake(brake)]]) if (way[k] > 0.004) { p.lerp(to[0], way[k]); q.slerp(to[1], way[k]); p.y += Math.sin(way[k] * Math.PI) * 0.03; }
        now[i] = p; hands[i].position.copy(p); hands[i].quaternion.copy(q); A.copy(WRIST); if (!i) A.z *= -1; A.applyQuaternion(q).add(p); const to = B.copy(ELBOW[i]); if (i) to.lerp(BACK, way[1]); to.sub(A); const l = to.length(); arms[i].position.copy(A); arms[i].quaternion.setFromUnitVectors(UP, to.normalize()); arms[i].scale.set(1, l, 1);
      }
      // Left foot: beside the clutch, or on it. Right foot: on the gas, and across to the brake
      const goal = [manual && s.clu > 0.04 ? 1 : 0, s.brk > 0.03 ? 1 : 0, s.clu, Math.max(s.brk, s.thr)]; goal.forEach((t, i) => { feet[i] = first ? t : feet[i] + (t - feet[i]) * 0.3; }); first = false;
      legs[0].rotation.set(0, manual ? 0.12 * (1 - feet[0]) : 0.12, -0.04 + 0.05 * (1 - feet[0])); legs[0].position.x = 1.21 + 0.05 * feet[2]; legs[1].rotation.set(0, 0.17 * feet[1], -0.02); legs[1].position.x = 1.215 + 0.05 * feet[3];
    }
  };
}
