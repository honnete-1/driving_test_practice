// Everything you see. Builds the world once, then sync() moves it to match the simulation.
import * as T from 'three';
import { AREA, CAR, SITE_X, groundAt } from '../sim/index.js';
import { makeKit } from './kit.js';
import { addSky } from './sky.js';
import { RED, WHITE, glows, lightOf, setEvening } from './light.js';
import { LEVELS } from '../quality.js';
import { addArea } from './area.js';
import { addTerrain } from './terrain.js';
import { addGround, addLawns } from './ground.js';
import { addSigns } from './signs.js';
import { makePeople } from './people.js';
import { addYard } from './yard.js';
import { addCity } from './city.js';
import { addSite } from './site.js';
import { join } from './mesh.js';
import { makeVehicles } from './vehicles.js';
import { makeOwnCar } from './own-car.js';
import { makeGuide, makePoles } from './props.js';
import { makeHorizon } from './horizon.js';
import { WIND } from './grass.js';
import { makeRain } from './rain.js';

export function makeWorld() {
  // The order matters: all parts share one seeded random list, so the city looks the same every time.
  const kit = makeKit(), { scene } = kit;
  const { sun, sky, sunAt, setTime } = addSky(kit), first = scene.children.length;
  addTerrain(kit); const country = scene.children.slice(first); addGround(kit); addSigns(kit);
  const person = makePeople(kit);
  addYard(kit, person); const town = scene.children.length, wood = addCity(kit), lawns = addLawns(kit); country.push(...scene.children.slice(town));
  const yard = new T.Group(), yardParts = scene.children.slice(first).filter(o => !country.includes(o) && o !== wood.inner && o !== lawns.group), still = new T.Group(), round = new T.Group(); let roads = null, hills = null, site = null; // yard, automated yard and streets are shown one at a time. round: the hills and houses that stand around both yards
  // Walls, people, rails and posts of the yard never move, so they become one shape. Flat paint stays apart: it is drawn in layers
  { const keep = []; still.add(...yardParts); still.traverse(o => { if (o.isMesh && (!o.material.depthWrite || o.material.side !== T.FrontSide || o.renderOrder)) keep.push(o); }); join(still, keep); }
  round.add(...country); { const keep = []; round.traverse(o => { if (o.isMesh && (o.isInstancedMesh || !o.material.depthWrite || o.material.side !== T.FrontSide || o.renderOrder)) keep.push(o); }); join(round, keep); } scene.add(round);
  const { carBody, moto, bus } = makeVehicles(kit, person);
  // The learner's car. Another one is built the first time it is chosen
  const built = {}; let own = null, car = null;
  const SPARE = { moto: () => moto(), car: () => carBody([0xd8dadb, 0x2f6b4f, 0x3a3d42][pool.car.length % 3], pool.car.length % 2 ? 'suv' : 'hatch'), bus: () => bus() }; // more of them, made when there is much traffic
  const pool = { moto: [moto(), moto()], car: [carBody(0x1f6fb5, 'saloon'), carBody(0xb8322a, 'suv')], bus: [bus()] };
  Object.values(pool).flat().forEach(g => { g.visible = false; scene.add(g); });
  const walker = person({ shirt: 0x7a3f8f, bun: true, pants: 0xe0a93b }); join(walker, walker.legs); walker.legs.forEach(l => join(l)); walker.visible = false; scene.add(walker);
  const poles = makePoles(kit); yard.add(...Object.values(poles).flat(), still, wood.inner, lawns.group); scene.add(yard);
  const guide = makeGuide(scene);
  // Our own lights for the evening: one real beam that shines on everything ahead, and small glows at the lamps
  const beam = new T.SpotLight(0xffe9c4, 280, 65, 0.7, 0.85, 1.15); beam.position.set(3.35, 0.75, 0); beam.target.position.set(13, 0.1, 0.5); beam.userData.evening = true; beam.visible = false;
  const shine = glows(kit.pic); for (const z of [-0.6, 0.6]) { shine.lamp(3.34, 0.68, z, 0.8, WHITE, 1); shine.lamp(-0.79, 0.8, z, 0.5, RED, -1); } const lit = shine.mesh(); lit.layers.set(1); lit.userData.evening = false;
  let time = 'day', wet = false, level = LEVELS.medium; const weather = makeRain(); scene.add(weather.rain); const dark = () => !!lightOf(time, wet).dark;

  const v3 = new T.Vector3(), pitch = (x, y, th, l) => Math.atan2(groundAt(x + Math.cos(th) * l, y + Math.sin(th) * l) - groundAt(x, y), l);
  function placeCar(x, y, th, steer) { car.position.set(x, groundAt(x, y), -y); car.rotation.set(0, th, 0); car.rotateZ(pitch(x, y, th, CAR.L)); car.wheels.forEach(w => { if (w.front) w.h.rotation.y = steer * CAR.maxSteer; }); sun.target.position.copy(car.position); sun.position.copy(car.position).add(v3.copy(sunAt).multiplyScalar(level.reach > 30 ? 1.45 : 1)); }
  function sync(r, view, t, exam) {
    WIND.value = t % 6283;
    const auto = !!r.st.site, plain = !auto && !r.st.road; if (auto && !site) { site = addSite(kit, person); site.reach(level); scene.add(site); setEvening(site, dark()); }
    yard.visible = plain; round.visible = auto || plain; round.position.x = auto ? SITE_X : 0; if (round.visible) wood.follow(r.car.x - round.position.x, r.car.y, plain); if (plain) lawns.follow(r.car.x, r.car.y); if (site) { site.visible = auto; if (auto) site.follow(r.car.x, r.car.y); } if (roads) { roads.visible = !!r.st.road; if (roads.visible) roads.follow(r.car.x, r.car.y); }
    const s = r.car; placeCar(s.x, s.y, s.th, s.steer);
    car.wheels.forEach(w => { w.sp.rotation.z -= s.v / CAR.wheel / 60; }); own.pose(s, { manual: !r.auto, inside: view === 'drive', t, exam, legs: !r.bare }); lit.visible = !!s.lamp; beam.intensity = s.lamp ? 280 : 0;
    for (const id in poles) poles[id].forEach((g, i) => { const d = id === r.id && r.down.has(i); g.rotation.z += ((d ? 1.5 : 0) - g.rotation.z) * 0.2; });
    const used = { moto: 0, car: 0, bus: 0 }; Object.values(pool).flat().forEach(g => { g.visible = false; });
    for (const n of r.npcs) { if (n.s <= 0 || n.x === undefined) continue; const k = used[n.k]++; if (!pool[n.k][k]) { const more = SPARE[n.k](); scene.add(more); setEvening(more, dark()); pool[n.k].push(more); } const g = pool[n.k][k]; g.visible = true; const o = n.k === 'car' ? 1.3 : 0; const x = n.x - Math.cos(n.th) * o, y = n.y - Math.sin(n.th) * o; g.position.set(x, groundAt(x, y), -y); g.rotation.set(0, n.th, 0); g.rotateZ(pitch(x, y, n.th, 2.5)); }
    if (r.ped) { walker.visible = true; walker.position.set(r.ped.x, groundAt(r.ped.x, r.ped.y) + (Math.abs(r.ped.k) > 3.75 ? 0.12 : 0), -r.ped.y); walker.rotation.y = r.ped.th; walker.legs.forEach((l, i) => { l.rotation.z = r.ped.on ? Math.sin(t * 8 + i * Math.PI) * 0.45 : 0; }); } else walker.visible = false;
  }
  function setLevel(q) {
    level = q; weather.amount(q); const s = sun.shadow, c = s.camera; sun.castShadow = q.shadow > 0; Object.assign(c, { left: -q.reach, right: q.reach, top: q.reach, bottom: -q.reach }); c.updateProjectionMatrix();
    if (q.shadow) { s.mapSize.set(q.shadow, q.shadow); s.map?.dispose(); s.map = null; } roads?.reach(q); wood.reach(q); lawns.reach(q); site?.reach(q); own.setFine(q.fine); near();
  }
  // On Low we see less far, so the haze starts closer. The mountains on the horizon stand behind the edge
  function near() { const [, a, b] = lightOf(time, wet).fog; scene.fog.near = Math.min(a, level.far * 0.35); scene.fog.far = Math.min(b, level.far * 2); }
  function setLight(name, rainy) { time = name; wet = !!rainy; setTime(name, wet); weather.rain.visible = wet; weather.dark(dark()); near(); }
  // Puts the learner in another car
  function setCar(kind) { if (car) scene.remove(car); own = built[kind] ||= makeOwnCar(kit, person, kind); car = own.car; scene.add(car); car.add(beam, beam.target, lit); lit.position.y = own.lift * 0.7; own.setFine(level.fine); setEvening(car, dark()); }
  setCar('hatch');
  return { scene, get car() { return car; }, get own() { return own; }, get cabin() { return own.cabin; }, get glasses() { return own.glasses; }, sun, sky, sync, guide, weather, placeCar, setCar, setLight, setLevel, addArea() { for (const old of [hills, roads]) if (old) { old.removeFromParent(); old.traverse(o => { o.geometry?.dispose(); if (o.isInstancedMesh) o.dispose(); if (o.material && !o.material.userData.keep) { o.material.map?.dispose(); o.material.emissiveMap?.dispose(); o.material.dispose(); } }); } hills = makeHorizon(AREA); sky.add(hills); roads = addArea(kit); roads.visible = false; roads.reach(level); setEvening(roads, dark()); } };
}
