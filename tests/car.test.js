// Checks that the car we draw is the size the lessons use, and that its mirrors are set like real ones. No graphics needed.
import * as T from 'three';
import { CAR, newCar } from '../src/sim/index.js';
import { makeBody } from '../src/world/car-body.js';
import { makeOwnCar } from '../src/world/own-car.js';

const bad = [], check = (ok, what) => { console.log((ok ? 'ok   ' : 'FAIL ') + what); if (!ok) bad.push(what); }, near = (a, b, e) => Math.abs(a - b) <= e;
const pic = () => new T.Texture(), mat = color => new T.MeshLambertMaterial({ color });
const box = (w, h, d, m, x, y, z, p) => { const q = new T.Mesh(new T.BoxGeometry(w, h, d), m); q.position.set(x, y, z); p.add(q); return q; };
const person = () => { const g = new T.Group(); box(0.3, 0.5, 0.3, mat(0xffffff), 0, 0.9, 0, g); return g; };
const corners = o => { const out = []; o.updateWorldMatrix(true, true); o.traverse(m => { if (!m.isMesh || m.geometry.type === 'PlaneGeometry') return; const p = m.geometry.attributes.position; for (let i = 0; i < p.count; i++) out.push(new T.Vector3().fromBufferAttribute(p, i).applyMatrix4(m.matrixWorld)); }); return out; };
const size = v => ({ back: Math.min(...v.map(p => p.x)), front: Math.max(...v.map(p => p.x)), left: Math.min(...v.map(p => p.z)), right: Math.max(...v.map(p => p.z)), low: Math.min(...v.map(p => p.y)), high: Math.max(...v.map(p => p.y)) });
const triangles = o => { let n = 0; o.traverse(m => { if (m.isMesh) n += (m.geometry.index || m.geometry.attributes.position).count / 3; }); return n; }, pieces = o => { let n = 0; o.traverse(m => { n += m.isMesh ? 1 : 0; }); return n; };

const body = makeBody(pic, 0xffffff, true), other = makeBody(pic, 0xffffff, false), all = corners(body), whole = size(all), low = size(all.filter(p => p.y < 0.9));
check(near(whole.front, CAR.front, 0.02) && near(whole.back, CAR.rear, 0.02), 'the drawn car is as long as the car in the lessons');
check(near(size(corners(other)).front, CAR.front, 0.02) && near(size(corners(other)).back, CAR.rear, 0.02), 'traffic cars have the same length');
check(near(low.right, CAR.half, 0.02) && near(low.left, -CAR.half, 0.02), 'the drawn car is as wide as the car in the lessons');
check(whole.right < CAR.half + 0.25 && whole.left > -CAR.half - 0.25, 'the door mirrors stick out less than 25 cm');
check(whole.low > -0.01 && whole.high > 1.4 && whole.high < 1.6, 'the car stands on the ground and has a normal height');
check(body.wheels.length === 4 && body.wheels.every(w => near(w.h.position.y, CAR.wheel, 0.001) && (near(w.h.position.x, 0, 0.001) || near(w.h.position.x, CAR.L, 0.001))), 'the wheels are on the axles');
check(all.every(p => Number.isFinite(p.x + p.y + p.z)), 'no broken points in the shape');

const own = makeOwnCar({ scene: new T.Scene(), mat, box, pic }, person), eye = new T.Vector3(0.86, 1.28, -0.36); own.car.updateMatrixWorld(true);
for (const [id, name, side] of [['mL', 'left', -1], ['mC', 'inside', 0], ['mR', 'right', 1]]) {
  const m = own.glasses[id], at = m.getWorldPosition(new T.Vector3()), n = new T.Vector3(0, 0, 1).applyQuaternion(m.getWorldQuaternion(new T.Quaternion())), ray = at.clone().sub(eye).normalize(); check(ray.dot(n) < -0.3, `the ${name} mirror faces the driver`);
  if (side <= 0) { const seen = ray.reflect(n); check(seen.x < -0.8, `the ${name} mirror looks behind the car`); }
  const p = m.geometry.attributes.position, u = m.geometry.attributes.uv, swapped = Array.from({ length: 4 }, (_, i) => new T.Vector3().fromBufferAttribute(p, i).applyMatrix4(m.matrixWorld).z > at.z ? u.getX(i) === 0 : u.getX(i) === 1).every(Boolean); check(swapped, `the ${name} mirror swaps left and right like real glass`);
}
check(Object.keys(own.pedals).every(id => id in newCar({ x: 0, y: 0 })), 'every pedal follows a foot control of the lessons');
for (const [o, name, most] of [[body, 'the learner\'s car', 8500], [other, 'a traffic car', 5500]]) check(triangles(o) < most && pieces(o) <= 14, `${name} is light enough for a phone (${triangles(o)} triangles in ${pieces(o)} pieces)`);
check(triangles(own.cabin) < 8500 && pieces(own.cabin) <= 20, `the inside is light enough for a phone (${triangles(own.cabin)} triangles in ${pieces(own.cabin)} pieces)`);
if (bad.length) { console.error('\nFAILED:\n- ' + bad.join('\n- ')); process.exit(1); }
console.log('\nThe car passes.');
