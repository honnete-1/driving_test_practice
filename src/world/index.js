// Everything you see. Builds the world once, then sync() moves it to match the simulation.
import * as T from 'three';
import { CAR, groundAt } from '../sim/index.js';
import { makeKit } from './kit.js';
import { addSky } from './sky.js';
import { RED, TIMES, WHITE, glows, setEvening } from './light.js';
import { LEVELS } from '../quality.js';
import { addArea } from './area.js';
import { addTerrain } from './terrain.js';
import { addGround } from './ground.js';
import { addSigns } from './signs.js';
import { makePeople } from './people.js';
import { addYard } from './yard.js';
import { addCity } from './city.js';
import { join } from './mesh.js';
import { makeVehicles } from './vehicles.js';
import { makeOwnCar } from './own-car.js';
import { makeGuide, makePoles } from './props.js';

export function makeWorld() {
  // The order matters: all parts share one seeded random list, so the city looks the same every time.
  const kit = makeKit(), { scene } = kit;
  const { sun, sky, sunAt, setTime } = addSky(kit), first = scene.children.length;
  addTerrain(kit); addGround(kit); addSigns(kit);
  const person = makePeople(kit);
  addYard(kit, person); addCity(kit);
  const yard = new T.Group(), yardParts = scene.children.slice(first); let roads = null; // shown one at a time
  const { carBody, moto, bus } = makeVehicles(kit, person);
  const { car, cabin, spin, lever, brake, pedals, needles, glasses, teacher, officer, driver, clip, strap } = makeOwnCar(kit, person);
  const pool = { moto: [moto(), moto()], car: [carBody(0x1f6fb5), carBody(0xb8322a)], bus: [bus()] };
  Object.values(pool).flat().forEach(g => { g.visible = false; scene.add(g); });
  const walker = person({ shirt: 0x7a3f8f, bun: true, pants: 0xe0a93b }); join(walker, walker.legs); walker.legs.forEach(l => join(l)); walker.visible = false; scene.add(walker);
  const poles = makePoles(kit); yard.add(...Object.values(poles).flat(), ...yardParts); scene.add(yard);
  const guide = makeGuide(scene);
  // Our own lights for the evening: one real beam that shines on everything ahead, and small glows at the lamps
  const beam = new T.SpotLight(0xffe9c4, 280, 65, 0.7, 0.85, 1.15); beam.position.set(3.35, 0.75, 0); beam.target.position.set(13, 0.1, 0.5); beam.userData.evening = true; beam.visible = false; car.add(beam, beam.target);
  const shine = glows(kit.pic); for (const z of [-0.6, 0.6]) { shine.lamp(3.34, 0.68, z, 0.8, WHITE, 1); shine.lamp(-0.79, 0.8, z, 0.5, RED, -1); } { const m = shine.mesh(); m.layers.set(1); car.add(m); }
  let time = 'day', level = LEVELS.medium;

  const v3 = new T.Vector3(), pitch = (x, y, th, l) => Math.atan2(groundAt(x + Math.cos(th) * l, y + Math.sin(th) * l) - groundAt(x, y), l);
  function placeCar(x, y, th, steer) { car.position.set(x, groundAt(x, y), -y); car.rotation.set(0, th, 0); car.rotateZ(pitch(x, y, th, CAR.L)); spin.rotation.z = -steer * 7.8 * -1; car.wheels.forEach(w => { if (w.front) w.h.rotation.y = steer * CAR.maxSteer; }); sun.target.position.copy(car.position); sun.position.copy(car.position).add(v3.copy(sunAt).multiplyScalar(level.reach > 30 ? 1.45 : 1)); }
  function sync(r, view, t, exam) {
    yard.visible = !r.st.road; if (roads) { roads.visible = !!r.st.road; if (roads.visible) roads.follow(r.car.x, r.car.y); }
    const s = r.car; placeCar(s.x, s.y, s.th, s.steer);
    car.wheels.forEach(w => { w.sp.rotation.z -= s.v / CAR.wheel / 60; w.h.visible = view !== 'drive'; }); // the driver cannot see the wheels
    lever.rotation.set({ R: 0.25, N: 0, 1: -0.2, 2: -0.2, 3: 0.05 }[s.gear] || 0, 0, { 1: -0.25, 3: -0.25, 2: 0.25, R: 0.25, D: 0.2, P: -0.3 }[s.gear] || 0);
    const on = t % 0.8 < 0.45; for (const k of [-1, 1]) car.blink[k].color.set(s.ind === -k && on ? 0xffb02e : 0x9a5a14); car.stop.forEach(m => m.color.set(s.brk > 0.05 ? 0xff3b2f : 0x7a1512));
    needles[0].rotation.z = (225 - 270 * Math.min(1, s.we * 9.55 / 8000)) * Math.PI / 180; needles[1].rotation.z = (225 - 270 * Math.min(1, Math.abs(s.v) * 3.6 / 160)) * Math.PI / 180; brake.rotation.z = s.hb ? 0.5 : 0.08; for (const id in pedals) pedals[id].rotation.z = 0.3 * s[id]; pedals.clu.visible = !r.auto;
    car.glass.material.opacity = view === 'drive' ? 0.05 : 0.3;
    clip.material.color.set(s.belt ? 0x2f8f5b : 0xc8201f); strap.visible = s.belt && view !== 'drive'; driver.visible = view !== 'drive'; teacher.visible = !exam; officer.visible = !!exam;
    for (const id in poles) poles[id].forEach((g, i) => { const d = id === r.id && r.down.has(i); g.rotation.z += ((d ? 1.5 : 0) - g.rotation.z) * 0.2; });
    const used = { moto: 0, car: 0, bus: 0 }; Object.values(pool).flat().forEach(g => { g.visible = false; });
    for (const n of r.npcs) { const g = pool[n.k][used[n.k]++]; if (!g || n.s <= 0 || n.x === undefined) continue; g.visible = true; const o = n.k === 'car' ? 1.3 : 0; const x = n.x - Math.cos(n.th) * o, y = n.y - Math.sin(n.th) * o; g.position.set(x, groundAt(x, y), -y); g.rotation.set(0, n.th, 0); g.rotateZ(pitch(x, y, n.th, 2.5)); }
    if (r.ped) { walker.visible = true; walker.position.set(r.ped.x, groundAt(r.ped.x, r.ped.y) + (Math.abs(r.ped.k) > 3.75 ? 0.12 : 0), -r.ped.y); walker.rotation.y = r.ped.th; walker.legs.forEach((l, i) => { l.rotation.z = r.ped.on ? Math.sin(t * 8 + i * Math.PI) * 0.45 : 0; }); } else walker.visible = false;
  }
  function setLevel(q) {
    level = q; const s = sun.shadow, c = s.camera; sun.castShadow = q.shadow > 0; Object.assign(c, { left: -q.reach, right: q.reach, top: q.reach, bottom: -q.reach }); c.updateProjectionMatrix();
    if (q.shadow) { s.mapSize.set(q.shadow, q.shadow); s.map?.dispose(); s.map = null; } roads?.reach(q); near();
  }
  // On Low we see less far, so the haze starts closer and hides the edge
  function near() { const [, a, b] = TIMES[time].fog; scene.fog.near = Math.min(a, level.far * 0.35); scene.fog.far = Math.min(b, level.far * 0.98); }
  function setLight(name) { time = name; setTime(name); near(); }
  return { scene, car, sun, sky, sync, guide, placeCar, cabin, glasses, setLight, setLevel, addArea() { roads = addArea(kit); roads.visible = false; roads.reach(level); setEvening(roads, time === 'dusk'); } };
}
