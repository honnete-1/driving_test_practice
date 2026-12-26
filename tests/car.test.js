// Checks that the car we draw is the size the lessons use, and that its mirrors are set like real ones. No graphics needed.
import * as T from 'three';
import { CAR, coach, newCar, newRun } from '../src/sim/index.js';
import { ICON } from '../src/icons.js';
import { WORDS } from '../src/strings.js';
import { CARS, MODELS } from '../src/world/models.js';
import { makeBody } from '../src/world/car-body.js';
import { makeOwnCar } from '../src/world/own-car.js';

const bad = [], check = (ok, what) => { console.log((ok ? 'ok   ' : 'FAIL ') + what); if (!ok) bad.push(what); }, near = (a, b, e) => Math.abs(a - b) <= e;
const pic = () => new T.Texture(), mat = color => new T.MeshLambertMaterial({ color });
const box = (w, h, d, m, x, y, z, p) => { const q = new T.Mesh(new T.BoxGeometry(w, h, d), m); q.position.set(x, y, z); p.add(q); return q; };
const person = () => { const g = new T.Group(); box(0.3, 0.5, 0.3, mat(0xffffff), 0, 0.9, 0, g); return g; };
const corners = o => { const out = []; o.updateWorldMatrix(true, true); o.traverse(m => { if (!m.isMesh || m.geometry.type === 'PlaneGeometry') return; const p = m.geometry.attributes.position; for (let i = 0; i < p.count; i++) out.push(new T.Vector3().fromBufferAttribute(p, i).applyMatrix4(m.matrixWorld)); }); return out; };
const size = v => ({ back: Math.min(...v.map(p => p.x)), front: Math.max(...v.map(p => p.x)), left: Math.min(...v.map(p => p.z)), right: Math.max(...v.map(p => p.z)), low: Math.min(...v.map(p => p.y)), high: Math.max(...v.map(p => p.y)) });
const triangles = o => { let n = 0; o.traverse(m => { if (m.isMesh) n += (m.geometry.index || m.geometry.attributes.position).count / 3; }); return n; }, pieces = o => { let n = 0; o.traverse(m => { n += m.isMesh ? 1 : 0; }); return n; };

for (const kind of CARS) {
  const name = WORDS.en.cars[kind], say = t => `${name}: ${t}`, tall = MODELS[kind].lift + MODELS[kind].stretch, body = makeBody(pic, 0xffffff, true, kind), other = makeBody(pic, 0xffffff, false, kind), all = corners(body), whole = size(all), low = size(all.filter(p => p.y < 0.9));
  check(near(whole.front, CAR.front, 0.02) && near(whole.back, CAR.rear, 0.02), say('as long as the car in the lessons'));
  check(near(size(corners(other)).front, CAR.front, 0.02) && near(size(corners(other)).back, CAR.rear, 0.02), say('the same length as a traffic car'));
  check(near(low.right, CAR.half, 0.02) && near(low.left, -CAR.half, 0.02), say('as wide as the car in the lessons'));
  check(whole.right < CAR.half + 0.25 && whole.left > -CAR.half - 0.25, say('the door mirrors stick out less than 25 cm'));
  check(whole.low > -0.01 && whole.high > 1.4 && whole.high < 1.6 + tall, say('stands on the ground and has a normal height'));
  check(body.wheels.length === 4 && body.wheels.every(w => near(w.h.position.y, CAR.wheel * MODELS[kind].wheel, 0.001) && (near(w.h.position.x, 0, 0.001) || near(w.h.position.x, CAR.L, 0.001))), say('the wheels are on the axles'));
  check(all.every(p => Number.isFinite(p.x + p.y + p.z)), say('no broken points in the shape'));

  const own = makeOwnCar({ scene: new T.Scene(), mat, box, pic }, person, kind), eye = new T.Vector3(0.86, 1.28 + tall, -0.36); own.car.updateMatrixWorld(true);
  for (const [id, title, side] of [['mL', 'left', -1], ['mC', 'inside', 0], ['mR', 'right', 1]]) {
    const m = own.glasses[id], at = m.getWorldPosition(new T.Vector3()), n = new T.Vector3(0, 0, 1).applyQuaternion(m.getWorldQuaternion(new T.Quaternion())), ray = at.clone().sub(eye).normalize(); check(ray.dot(n) < -0.3, say(`the ${title} mirror faces the driver`));
    if (side <= 0) { const seen = ray.reflect(n); check(seen.x < -0.8, say(`the ${title} mirror looks behind the car`)); }
    const p = m.geometry.attributes.position, u = m.geometry.attributes.uv, swapped = Array.from({ length: 4 }, (_, i) => new T.Vector3().fromBufferAttribute(p, i).applyMatrix4(m.matrixWorld).z > at.z ? u.getX(i) === 0 : u.getX(i) === 1).every(Boolean); check(swapped, say(`the ${title} mirror swaps left and right like real glass`));
  }
  check(Object.keys(own.pedals).every(id => id in newCar({ x: 0, y: 0 })), say('every pedal follows a foot control of the lessons'));
  // The hands must hold the wheel at every angle, and reach the lever and the handbrake
  const s = newCar({ x: 0, y: 0 }), pose = (t, more = {}) => own.pose(Object.assign(s, more), { manual: true, inside: true, t, exam: false }), hands = own.driver.group.children.slice(0, 2), hub = new T.Vector3(1.545, 0.995, -0.36); let far = 0;
  for (let i = 0; i <= 200; i++) { pose(i / 60, { steer: i / 100 - 1 }); for (const h of hands) far = Math.max(far, Math.abs(h.position.distanceTo(hub) - own.radius)); } check(far < 0.06, say('both hands stay on the steering wheel'));
  const reach = (more, id) => { for (let i = 0; i < 40; i++) pose(10 + i / 60, more); own.car.updateMatrixWorld(true); const at = new T.Vector3(...own.parts[id].at); at.y -= tall; return hands[1].position.distanceTo(at); }; const g = reach({ steer: 0, gear: '1' }, 'gear'), b = reach({ hb: false }, 'hand'); check(g < 0.12 && b < 0.14, say('the right hand reaches the gear lever and the handbrake'));
  check(Object.keys(own.parts).every(id => ['en', 'rw'].every(l => WORDS[l].parts[id]?.length >= 2)) && Object.keys(WORDS.en.parts).every(id => own.parts[id]), say('every part in the tour has a place and words in both languages'));
  for (const [o, what, most, max] of [[body, 'outside', 9500, 14], [other, 'in traffic', 6000, 14], [own.cabin, 'inside', 24000, 34]]) check(triangles(o) < most && pieces(o) <= max, say(`${what} is light enough for a phone (${triangles(o)} triangles in ${pieces(o)} pieces)`));
}
check(Object.keys(WORDS.en.btn).every(k => ICON[k] && WORDS.rw.btn[k]), 'every button has a picture and a name in both languages');
{ const r = newRun('tcross', { auto: false }), s = r.car; Object.assign(s, { belt: true, on: true, we: 150, hb: false, v: 9 }); check(['4', '5'].every(g => { s.gear = g; return coach(r)[0] !== 'gear1'; }), 'the teacher accepts 4th and 5th gear when the car is fast'); }
if (bad.length) { console.error('\nFAILED:\n- ' + bad.join('\n- ')); process.exit(1); }
console.log('\nThe car passes.');
