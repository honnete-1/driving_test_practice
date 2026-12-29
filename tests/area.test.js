// Checks one of the real parts of Kigali. Run it with a name: node tests/area.test.js remera
// Checks the real roads: every track stays on asphalt, slopes are drivable, traffic does not collide, and mistakes are noticed.
import fs from 'node:fs';
import * as S from '../src/sim/index.js';
import { AREAS, order, sentence } from '../src/areas.js';
import { WORDS } from '../src/strings.js';
import { standing } from '../src/world/crowd.js';
const name = process.argv[2] || 'kcc', area = S.loadArea(new Uint8Array(fs.readFileSync(`public/areas/${name}.bin`)).buffer), { head, d, x0, y0 } = area;
const bad = [], check = (ok, what) => { console.log(ok ? 'ok  ' : 'BAD ', what); if (!ok) bad.push(what); };

// Is a point on asphalt? Look in the triangles near it.
const V = d.asphaltV, I = d.asphaltI, Q = 8 * head.step, bins = new Map();
for (let i = 0; i < I.length; i += 3) { const x = [0, 1, 2].map(k => V[I[i + k] * 2]), y = [0, 1, 2].map(k => V[I[i + k] * 2 + 1]); for (let a = Math.floor(Math.min(...x) / Q); a <= Math.floor(Math.max(...x) / Q); a++) for (let b = Math.floor(Math.min(...y) / Q); b <= Math.floor(Math.max(...y) / Q); b++) { const k = a * 1000 + b; if (!bins.has(k)) bins.set(k, []); bins.get(k).push([x, y]); } }
const paved = (px, py) => { const X = (px - x0) * head.step, Y = (py - y0) * head.step; return (bins.get(Math.floor(X / Q) * 1000 + Math.floor(Y / Q)) || []).some(([x, y]) => X > Math.min(...x) - 60 && X < Math.max(...x) + 60 && Y > Math.min(...y) - 60 && Y < Math.max(...y) + 60 && [0, 1, 2].every(i => { const j = (i + 1) % 3; return (x[j] - x[i]) * (Y - y[i]) - (y[j] - y[i]) * (X - x[i]) >= -60; })); };
for (const k of ['ROUTE', 'ONCOMING', 'CROSSER']) {
  const t = S[k]; let off = 0, n = 0, steep = 0;
  for (let s = 0; s < t.len; s += 1) { const q = S.at(t, s); for (const o of [-0.85, 0, 0.85]) { n++; if (!paved(q.x - Math.sin(q.th) * o, q.y + Math.cos(q.th) * o)) off++; } steep = Math.max(steep, Math.abs(S.slopeOf(q))); }
  check(off === 0, `${k}: ${Math.round(t.len)} m, a car's width stays on asphalt (${off} of ${n} points off)`); check(steep < 0.15, `${k}: steepest ${(steep * 100).toFixed(1)}%`);
}
{ // Every number of the kerbs lies on the map. One just outside used to wrap round and drew a line across the whole area
  const top = head.cell * head.n * head.step; let out = 0; for (let i = 0; i < d.kerb.length; i += 10) for (let j = 0; j < 8; j++) if (d.kerb[i + j] > top) out++; check(out === 0, `${d.kerb.length / 10} pieces of kerb, all on the map`);
}
{ // People on the pavements
  const l = standing(), wrong = l.filter(p => paved(p.x, p.y) || S.inBuilding(p.x, p.y)); check(l.length > 100 && !wrong.length, `${l.length} people stand on the pavements, none on the road (${wrong.length})`);
}
{ // Buildings
  const near = area.buildings.filter(b => b.near), house = near.find(b => b.p.length === 4), mid = house.p.reduce((s, q) => [s[0] + q[0] / 4, s[1] + q[1] / 4], [0, 0]);
  check(near.length > 500 && area.buildings.every(b => b.p.length >= 3 && b.floors >= 1 && b.floors <= 25), `${near.length} real buildings in the square, ${area.buildings.length - near.length} around it`);
  check(S.inBuilding(...mid), 'a building is solid'); let hit = 0; for (const k of ['ROUTE', 'ONCOMING', 'CROSSER']) for (let s = 0; s < S[k].len; s += 1) { const q = S.at(S[k], s); if (S.corners(q).some(c => S.inBuilding(...c))) hit++; } check(hit === 0, 'no building stands in the way of a track');
  const WANT = { kcc: 'dome', downtown: 'citytower', nyamirambo: 'football', kimironko: 'market', remera: 'stadium', nyabugogo: 'buspark', busanza: 'testyard' }[name]; check(head.landmarks.some(l => l.kind === WANT), `the ${WANT} is there`);
  const B = head.landmarks.flatMap(l => l.buses || []); check(B.every(([x, y]) => ['ROUTE', 'ONCOMING', 'CROSSER'].every(k => S.near(S[k], x + S.AREA_X, y).d > 4)), `${B.length} waiting buses, none in the way`);
  const r = S.newRun('road', { auto: true }), a = house.p[0], b = house.p[1], l = Math.hypot(b[0] - a[0], b[1] - a[1]), out = [(b[1] - a[1]) / l, -(b[0] - a[0]) / l]; Object.assign(r.car, { x: (a[0] + b[0]) / 2 + out[0] * 7, y: (a[1] + b[1]) / 2 + out[1] * 7, th: Math.atan2(-out[1], -out[0]), v: 5, hb: false, on: true, belt: true, gear: 'D' });
  for (let i = 0; i < 200 && !r.failed; i++) S.tick(r, 1 / 60); check(r.failed && r.faults.some(f => f.k === 'wall'), 'driving into a building ends the lesson');
}
{ // Beside the road
  const T = area.trees, onRoad = T.filter(t => paved(t.x, t.y)), tight = T.filter(t => ['ROUTE', 'ONCOMING', 'CROSSER'].some(k => S.near(S[k], t.x, t.y).d < 1.8)), inHouse = T.filter(t => S.inBuilding(t.x, t.y));
  check(T.length > 400 && !onRoad.length && !tight.length && !inHouse.length, `${T.length} palms and trees, none on a road or in a building (${onRoad.length}, ${tight.length}, ${inHouse.length})`);
  // From the driver's seat, is a trunk in front of a sign, or of the crossing, on the last 30 metres?
  let hidden = 0; const spots = [[22, 3.1], [S.MARK.stop + 0.6, 3.4], [S.MARK.stop + 40, 3.1], [S.MARK.zebra + 1, 3.1], [S.MARK.give - 26, 3.1], [S.MARK.give, 3.4], [S.MARK.out + 45, 3.1], ...head.guides.map(g => [g.s, 4.7])];
  for (const [s, side] of spots) { const q = S.at(S.ROUTE, s), g = [q.x + Math.sin(q.th) * side, q.y - Math.cos(q.th) * side]; for (let b = 6; b <= 30 && s - b > 0; b += 2) { const e = S.at(S.ROUTE, s - b), L = Math.hypot(g[0] - e.x, g[1] - e.y); if (T.some(t => { const f = ((t.x - e.x) * (g[0] - e.x) + (t.y - e.y) * (g[1] - e.y)) / L; return f > 0 && f < L && Math.abs((t.x - e.x) * (g[1] - e.y) - (t.y - e.y) * (g[0] - e.x)) / L < 0.25; })) hidden++; } }
  check(hidden === 0, `no trunk stands in front of a sign on the last 30 m (${hidden} times)`);
  const L = area.lamps, badLamp = L.filter(t => paved(t.x, t.y) || S.inBuilding(t.x, t.y) || ['ROUTE', 'ONCOMING', 'CROSSER'].some(k => S.near(S[k], t.x, t.y).d < 1.8)); check(L.length > 30 && !badLamp.length, `${L.length} street lamps, none on a road or in a building (${badLamp.length})`);
  const P = head.plates.map(p => ({ ...p, x: p.x + S.AREA_X })); check(P.length > 7 && P.every(p => !paved(p.x, p.y) && !S.inBuilding(p.x, p.y) && p.n.length === 2 && p.n.every(([n]) => /^K[GNK] \d+ (St|Ave|Rd)$/.test(n))), `${P.length} street-name posts, off the road, with real street codes (${P.filter(p => paved(p.x, p.y) || S.inBuilding(p.x, p.y)).map(p => p.n[0][0] + (paved(p.x, p.y) ? ' on asphalt' : ' in a building'))})`);
  check(head.guides.every(g => { const q = S.at(S.ROUTE, g.s); return [3.9, 5.5].every(o => { const p = [q.x + Math.sin(q.th) * o, q.y - Math.cos(q.th) * o]; return !paved(...p) && !S.inBuilding(...p); }); }), 'green signs stand beside the road');
  const r = S.newRun('road', { auto: true }), t = T.find(t => t.kind === 0 && !T.some(o => o !== t && Math.hypot(o.x - t.x, o.y - t.y) < 9) && [2, 5, 8].every(k => !S.inBuilding(t.x - k, t.y))); Object.assign(r.car, { x: t.x - 7, y: t.y, th: 0, v: 5, hb: false, on: true, belt: true, gear: 'D' });
  for (let i = 0; i < 200 && !r.failed; i++) S.tick(r, 1 / 60); check(r.failed && r.faults.some(f => f.k === 'wall'), 'driving into a tree ends the lesson');
}
check(S.MARK.stop < S.MARK.zebra && S.MARK.zebra < S.MARK.give && S.MARK.give < S.MARK.out && S.MARK.out < S.MARK.end - 40 && S.MARK.merge > 0, 'stop, crossing, second junction and exit come in order');
check(head.name === name && S.MARK.ring === (AREAS[name].go !== 'right'), `the words fit the map: ${S.MARK.ring ? 'a roundabout' : 'a junction, no roundabout'}`);
check(S.MARK.stop > 60 && S.MARK.zebra - S.MARK.stop > 60 && S.MARK.give - S.MARK.zebra > 55, 'enough room between the exercises');
check(S.groundAt(-1, 18.5) > 0.5 && S.groundAt(0, 0) === 0, 'the yard keeps its own heights');

{ // Traffic, with the teacher driving
  const r = S.newRun('road', { auto: true, demo: true }); let min = 99, wait = 0, pair = '';
  while (!r.done && r.t < 400) {
    S.tick(r, 1 / 60); const all = [...r.npcs.filter(n => n.x !== undefined && n.s > 0), { ...r.car, x: r.car.x + 1.3 * Math.cos(r.car.th), y: r.car.y + 1.3 * Math.sin(r.car.th), k: 'learner' }];
    for (let i = 0; i < all.length; i++) for (let j = 0; j < i; j++) { const g = Math.hypot(all[i].x - all[j].x, all[i].y - all[j].y); if (g < min) { min = g; pair = `${all[i].k}/${all[j].k} at ${r.t.toFixed(0)} s`; } }
    if (r.s > S.MARK.give - 15 && r.s < S.MARK.give && S.inRing(r)) wait += 1 / 60;
  }
  check(min > 2.2, `nothing drives through anything else (closest ${min.toFixed(1)} m, ${pair})`); check(wait > 0.5, `someone must be given way to when the learner arrives (${wait.toFixed(1)} s)`); console.log('     teacher drives the lesson in', r.t.toFixed(0), 's');
}

// A careless learner: right speed and steering, but never stops or signals
function careless(o = {}) {
  const r = S.newRun('road', { auto: true }), s = r.car; Object.assign(s, { on: true, belt: true, hb: false, gear: 'D' });
  while (!r.done && !r.failed && r.t < 300 && r.s < S.MARK.end - 20) { const a = S.at(S.ROUTE, r.s + 3 + s.v * 0.5), [f, l] = S.local(s, a.x, a.y); s.steer = S.clamp(Math.atan2(5 * l, f * f + l * l) / S.CAR.maxSteer, -1, 1); const want = o.fast && r.s > S.MARK.stop + 40 && r.s < S.MARK.give - 20 ? 14 : 5; s.thr = s.v < want ? 0.5 : 0; s.brk = s.v > want + 0.4 ? 0.3 : 0; o.each?.(r); S.tick(r, 1 / 60); } return r;
}
const kinds = r => new Set(r.faults.map(f => f.k));
{ const r = careless(); check(kinds(r).has('stop'), 'driving through the STOP line is noticed'); check(kinds(r).has('signal'), 'missing signals are noticed'); }
{ const r = careless({ each: r => { if (r.s > S.MARK.zebra - 36) Object.assign(r.ped, { on: true, gone: false }); if (r.s > S.MARK.zebra - 12 && !r.set) { r.set = true; r.ped.k = 4; } } }); check(r.failed && kinds(r).has('ped'), 'driving at a pedestrian ends the lesson'); }
{ const r = careless({ fast: true, each: r => { r.ped.gone = true; r.ped.on = false; } }); check(kinds(r).has('speed'), 'going over 40 km/h is noticed'); }
{ const r = careless({ each: r => { r.ped.gone = true; r.ped.on = false; if (r.s > S.MARK.give - 6 && !r.put) { r.put = true; r.sent = true; r.npcs.push({ t: S.CROSSER, s: S.MARK.merge - 22, v: 4, k: 'moto', once: true }); } } }); check(kinds(r).has('give') || kinds(r).has('crash'), 'not giving way at the second junction is noticed'); }

// In busy traffic somebody crosses where there is no crossing. A learner who does not stop fails
{ const r = S.newRun('road', { auto: true, demo: true, busy: true }); let met = 99, wild = 0, pass = 99; while (!r.done && r.t < 400) { S.tick(r, 1 / 60); for (const n of r.npcs) if (n.lean > 0.9) { const [f, l] = S.local(r.car, n.x, n.y); wild = Math.max(wild, n.off); if (Math.abs(f - 1.3) < 3) pass = Math.min(pass, Math.abs(l)); } if (r.ped.from && r.ped.on) met = Math.min(met, Math.hypot(r.car.x + 1.3 * Math.cos(r.car.th) - r.ped.x, r.car.y + 1.3 * Math.sin(r.car.th) - r.ped.y)); } check(r.done && r.ped.from && r.ped.gone && met > 2.6 && met < 40, 'in busy traffic the teacher stops for somebody who crosses without a crossing'); check((wild > 1.5 || name === 'nyabugogo') && pass > 1.3, name === 'nyabugogo' ? 'here an island keeps the motos on their own side' : `a moto rides on the middle line, and who keeps right is safe (${pass.toFixed(1)} m)`); }

// Words: both languages have the same entries, and every step of every lesson has a sentence
const keys = (o, p = '') => Object.entries(o).flatMap(([k, v]) => v && typeof v === 'object' && !Array.isArray(v) ? keys(v, p + k + '.') : [p + k]).sort().join();
check(keys(WORDS.en) === keys(WORDS.rw), 'English and Kinyarwanda have the same entries');
check(Object.keys(AREAS).every(a => [WORDS.en, WORDS.rw].every(w => w.areas[a]?.length === 2 && order(w, 'road', a) && S.STAGES.road.phases.every(p => sentence(w, p.id, a)))), 'every area has its words in both languages');
check(S.ORDER.every(id => S.STAGES[id].phases.every(p => WORDS.en.ph[p.id] && WORDS.rw.ph[p.id])), 'every step has a sentence in both languages');
if (bad.length) { console.error('\nFAILED:\n- ' + bad.join('\n- ')); process.exit(1); }
console.log(`\nThe real roads of ${name} pass.`);
