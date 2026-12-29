import fs from 'node:fs';
import * as S from '../src/sim/index.js';
import { AREAS } from '../src/areas.js';
const load = a => S.loadArea(new Uint8Array(fs.readFileSync(`public/areas/${a}.bin`)).buffer);
// Every lesson, and the circulation lesson once in each part of Kigali
const BAD = { dark: true, wet: true, busy: true }; // at night, in the rain, with much traffic
const JOBS = [...S.ORDER.filter(id => id !== 'road').map(id => [id, 'kcc']), ...Object.keys(AREAS).map(a => ['road', a]), ['move', 'kcc', BAD], ['parking', 'kcc', BAD], ['road', 'kcc', BAD], ['road', 'nyabugogo', BAD]]; load('kcc');
// Runs every lesson twice: once driven by the teacher, once by a pretend learner who follows each cue.
const bad = []; const check = (ok, what) => { if (!ok) bad.push(what); };
for (const [id, place, opt] of JOBS) for (const auto of [false, true]) {
  if (S.STAGES[id].road && S.AREA.head.name !== place) load(place); const r = S.newRun(id, { auto, demo: true, ...opt }); r.demoCheck = 1; let hit = 0;
  while (!r.done && r.t < 400) { S.tick(r, 1 / 60); }
  check(r.done && r.down.size === 0, `teacher demo${opt ? ' in bad weather' : ''}: ${id} ${place} ${auto ? 'automatic' : 'manual'}`);
  console.log('demo', id, place, auto, r.done, r.t.toFixed(1), 'poles', [...r.down], 'ph', r.ph, r.car.x.toFixed(2), r.car.y.toFixed(2), r.car.th.toFixed(2), 's', r.s.toFixed(0));
}
// a "learner" that does exactly what the coach says
for (const [id, place, opt] of JOBS) for (const auto of [false, true]) {
  if (S.STAGES[id].road && S.AREA.head.name !== place) load(place); const r = S.newRun(id, { auto, ...opt }), s = r.car; let last = '', log = [];
  while (!r.done && !r.failed && r.t < 400) {
    const [k] = S.coach(r), dt = 1 / 60, p = r.st.phases[r.ph];
    if (k !== last) { log.push(k || '-'); last = k; }
    let thr = 0, brk = 0, clu = s.clu, lim = r.st.road ? 7 : p.speed || (r.id === 'move' ? 2 : 1.1);
    if (r.st.road) { const a = S.ROUTE, q = r.s + 4 + s.v * .4; let i = a.s.findIndex(v => v >= q); if (i < 0) i = a.p.length - 1; const dx = a.p[i][0] - s.x, dy = a.p[i][1] - s.y, l = -dx * Math.sin(s.th) + dy * Math.cos(s.th), d2 = dx * dx + dy * dy; s.steer = Math.max(-1, Math.min(1, Math.atan2(5 * l, d2) / .61)); }
    if (k === 'belt') s.belt = true; if (k === 'lampOn') s.lamp = true; if (k === 'wipeOn') s.wipe = true; if (k === 'footBrake') brk = .6;
    if (k === 'start') { s.on = true; s.we = 85; brk = auto ? .6 : 0; }
    if (['clutchIn', 'clutchBrake', 'wait'].includes(k)) clu = 1; if (['clutchBrake', 'brake', 'distance', 'wait', 'slow', 'handOn', 'holdOn'].includes(k)) brk = .45;
    if (k === 'handOn') s.hb = true; if (k === 'handOff') s.hb = false;
    if (k === 'gearR') s.gear = 'R'; if (k === 'gearD') s.gear = 'D'; if (k === 'gear1') s.gear = '1'; if (k === 'gear2') s.gear = '2';
    if (k === 'sigLeft') s.ind = 1; if (k === 'sigRight') s.ind = -1; if (k === 'sigOff') s.ind = 0;
    if (k === 'fullLeft' || k === 'fullRight' || k === 'centre') { s.steer += Math.sign(p.steer - s.steer) * Math.min(Math.abs(p.steer - s.steer), 1.6 * dt); brk = .5; if (!auto) clu = 1; }
    if (k === 'bite') clu = .6; if (k === 'gas') thr = .35; if (k === 'ease') { clu -= .6 * dt; }
    if (k === '' ) { if (Math.abs(s.v) < lim) thr = r.st.road ? .4 : (r.id === 'hill' ? .4 : .08); clu = Math.max(0, clu - .6 * dt); if (Math.abs(s.v) > lim + .6) brk = .15; }
    if (r.id === 'hill' && r.ph === 2 && !auto) thr = Math.max(thr, s.v < 1.5 ? .4 : 0);
    s.thr = thr; s.brk = brk; s.clu = Math.max(0, clu);
    S.tick(r, dt);
  }
  check(r.done && !r.failed && !r.faults.some(f => f.k === 'lamp'), `learner following cues${opt ? ' in bad weather' : ''}: ${id} ${place} ${auto ? 'automatic' : 'manual'}`);
  console.log('learner', id, place, auto ? 'auto' : 'man', 'done', r.done, 'fail', r.failed, r.t.toFixed(0) + 's', JSON.stringify(r.faults.map(f => f.k + '@' + f.t.toFixed(0) + ':' + f.x.toFixed(0) + ',' + f.y.toFixed(0))), 'ph', r.st.phases[r.ph].id, 'steps', log.length, r.done ? '' : log.slice(-12).join('>') + ` x${s.x.toFixed(1)} y${s.y.toFixed(1)} th${s.th.toFixed(2)} v${s.v.toFixed(2)} s${r.s}`);
}
console.log('hill', [-14, -13, -10, 0, 3, 4, 6, 10, 12, 25].map(x => S.hillAt(x).toFixed(2)).join(' '));
// dumping the clutch should stall; easing it should not
for (const rate of [20, .5]) { const s = S.newCar({ x: 0, y: 0 }); s.on = true; s.we = 85; s.clu = 1; s.gear = '1'; s.hb = false; for (let t = 0; t < 4; t += 1 / 60) { s.clu = Math.max(0, s.clu - rate / 60); S.physics(s, 1 / 60, false); } check(s.on === (rate < 1), `clutch rate ${rate}`); console.log('clutch rate', rate, 'engine on', s.on, 'km/h', (s.v * 3.6).toFixed(1)); }

// Driving in the dark without lights is noticed, and a wet road needs a longer way to stop
{ const r = S.newRun('move', { auto: true, dark: true }), s = r.car; Object.assign(s, { belt: true, on: true, gear: 'D', hb: false }); for (let i = 0; i < 240; i++) S.tick(r, 1 / 60); check(r.faults.some(f => f.k === 'lamp'), 'driving in the dark without lights is noticed'); }
{ const far = wet => { const s = S.newCar({ x: 0, y: 0 }); Object.assign(s, { v: 10, hb: false, brk: 1, wet }); while (s.v > 0) S.physics(s, 1 / 60, false); return s.x; }; const [a, b] = [far(false), far(true)]; console.log('stops from 36 km/h in', a.toFixed(1), 'm, in the rain', b.toFixed(1), 'm'); check(b > a * 1.2 && b < a * 1.8, 'braking takes longer in the rain'); }

if (bad.length) { console.error('\nFAILED:\n- ' + bad.join('\n- ')); process.exit(1); }
console.log('\nAll lessons pass.');
