// The automated test: the teacher drives it, a pretend learner follows every cue, and bad drivers must be caught.
// One kind of car alone: node tests/site.test.js manual (or automatic, or mistakes)
import * as S from '../src/sim/index.js';
const bad = [], check = (ok, what) => { console.log((ok ? 'ok   ' : 'FAIL ') + what); if (!ok) bad.push(what); }, only = process.argv[2], dt = 1 / 60, say = r => JSON.stringify(r.faults.map(f => `${f.k}@${f.t.toFixed(0)}:${(f.x - S.SITE_X).toFixed(0)},${f.y.toFixed(0)}`));
// Does exactly what the teacher says. spoil(r, key): change something to make a mistake
function learner(id, auto, spoil = () => {}) {
  const r = S.newRun(id, { auto, sure: true }), s = r.car; let log = [], last = '';
  while (!r.done && !r.failed && r.t < 700) {
    const [k] = S.coach(r), p = r.st.phases[r.ph]; if (k !== last) { log.push(k || '-'); last = k; }
    let thr = 0, brk = 0, clu = s.clu; const top = p.steer !== undefined ? 1.1 : p.kind === 'zigzag' ? 2.4 : p.id === 'aUp' ? 2 : p.id === 'aPark1' || p.id === 'aTee1' ? 1.8 : p.id === 'aBrake1' ? 4.4 : p.ring ? 3.4 : 4;
    if (p.steer === undefined) { const a = S.at(S.COURSE, r.s + 2.2 + s.v * 0.3), [f, l] = S.local(s, a.x, a.y); s.steer = S.clamp(Math.atan2(5 * l, f * f + l * l) / S.CAR.maxSteer, -1, 1); }
    if (k === 'belt') s.belt = true; if (k === 'footBrake') brk = 0.6; if (k === 'start') { s.on = true; s.we = 85; brk = auto ? 0.6 : 0; }
    if (['clutchIn', 'clutchBrake', 'wait', 'brakeNow', 'hazOn'].includes(k)) clu = 1; if (['clutchBrake', 'brake', 'wait', 'slow', 'handOn', 'holdOn', 'waitGo'].includes(k)) brk = 0.45; if (k === 'brakeNow') brk = 0.9;
    if (k === 'handOn') s.hb = true; if (k === 'handOff') s.hb = false; if (k === 'gearR') s.gear = 'R'; if (k === 'gearD') s.gear = 'D'; if (k === 'gear1' || k === 'backTo1') s.gear = '1'; if (k === 'gear2') s.gear = '2';
    if (k === 'sigLeft') s.ind = 1; if (k === 'sigRight') s.ind = -1; if (k === 'sigOff') s.ind = 0; if (k === 'hazOn') s.haz = true; if (k === 'hazOff') s.haz = false;
    if (k === 'fullLeft' || k === 'fullRight' || k === 'centre') { s.steer += Math.sign(p.steer - s.steer) * Math.min(Math.abs(p.steer - s.steer), 1.6 * dt); brk = 0.5; if (!auto) clu = 1; }
    if (k === 'bite') clu = 0.6; if (k === 'gas') thr = 0.35; if (k === 'faster') { thr = 0.7; clu = Math.max(0, clu - dt); } if (k === 'ease') clu -= 0.6 * dt;
    if (k === '') { if (Math.abs(s.v) < top) thr = p.steer !== undefined ? 0.08 : 0.35; clu = Math.max(0, clu - 0.6 * dt); if (Math.abs(s.v) > top + 0.5) brk = 0.15; }
    if (p.id === 'aOver' && !auto && r.s < S.SPOT.line) thr = Math.max(thr, s.v < 1.5 ? 0.4 : 0);
    Object.assign(s, { thr, brk, clu: Math.max(0, clu) }); spoil(r, k, p); S.tick(r, dt);
  }
  return { r, log };
}
if (!only || only !== 'mistakes') for (const auto of [false, true]) {
  const car = auto ? 'automatic' : 'manual'; if (only && only !== car) continue;
  for (const id of ['auto', ...S.TRAINING]) {
    const d = S.newRun(id, { auto, demo: true }); let wide = 0, touched = null; while (!d.done && d.t < 700) { S.tick(d, dt); if (d.st.phases[d.ph].steer === undefined) wide = Math.max(wide, d.off); if (!touched && Math.abs(d.car.v) > 0.1 && S.onLine(d.car)) touched = `${d.st.phases[d.ph].id} ${(d.car.x - S.SITE_X).toFixed(1)},${d.car.y.toFixed(1)}`; }
    check(d.done && !touched, `teacher, ${id}, ${car}: ${d.t.toFixed(0)} s, at most ${wide.toFixed(2)} m from the route${touched ? ', touched a line at ' + touched : ''}${d.done ? '' : ', stuck at ' + d.st.phases[d.ph].id}`);
    const { r, log } = learner(id, auto); check(r.done && !r.faults.length, `learner, ${id}, ${car}: ${r.t.toFixed(0)} s ${say(r)}${r.done ? '' : ` stuck at ${r.st.phases[r.ph].id} s ${r.s.toFixed(0)} v ${r.car.v.toFixed(2)} ` + log.slice(-10).join('>')}`);
  }
  if (auto) { const r = S.newRun('auto', { auto }); check(!r.st.phases.some(p => ['aUp', 'aHold', 'aGear2'].includes(p.id)), 'an automatic car has no slope stop and no gear change'); }
}
if (!only || only === 'mistakes') {
  const caught = (what, id, kinds, spoil, auto = false) => { const { r } = learner(id, auto, spoil), got = [...new Set(r.faults.map(f => f.k))]; check(kinds.every(k => got.includes(k)), `${what}: ${say(r)}`); };
  caught('no signal at the start', 'a-start', ['signal'], r => { Object.assign(r.car, { on: true, hb: false, clu: 1, gear: '1', v: 1.5, ind: 0 }); });
  caught('signal left on', 'a-start', ['sigLong'], r => { r.car.ind = 1; });
  caught('stop on the slope too short', 'a-slope', ['short'], r => { if (r.hold > 1) r.hold = 1; if (r.t > 20) { r.car.v = 1.5; r.car.hb = false; } });
  caught('no stop on the slope', 'a-slope', ['noStop'], (r, k, p) => { if (p.id !== 'aOver' && r.s > 14) { r.car.v = 2; } });
  caught('waiting too long on the slope', 'a-slope', ['hold'], (r, k, p) => { if (p.id === 'aOver' && r.hold < 10) Object.assign(r.car, { hb: true, v: 0, thr: 0, clu: 1 }); });
  caught('straight through the zigzag', 'a-zigzag', ['line'], r => { r.car.steer = 0; if (r.s > 160) r.done = true; });
  caught('into a full roundabout', 'a-ring', ['give'], r => { const n = r.npcs[0]; if (r.s > S.SPOT.r1Give - 9 && r.s < S.SPOT.r1Give) { r.car.v = Math.max(r.car.v, 3); n.s = S.ORBIT.len * (180 / 360); } });
  caught('leaving the bay before the signal', 'a-park', ['early'], (r, k, p) => { if (p.bay) Object.assign(r.car, { v: 1.2, hb: false, steer: 1 }); });
  caught('stopping late and no hazard lights', 'a-brake', ['late', 'hazard'], r => { r.car.haz = false; if (r.alarm && r.t - r.alarm < 2.5) r.car.brk = 0; });
  caught('no gear change', 'a-gear', ['gearUp'], r => { r.car.gear = '1'; r.car.v = Math.min(r.car.v, 4.5); });
  caught('never back to first gear', 'a-gear', ['gearDown'], (r, k) => { if (k === 'backTo1') r.car.gear = '2'; });
  caught('no signal at the finish', 'a-finish', ['signal'], r => { r.car.ind = 0; });
  caught('too fast', 'a-finish', ['fast'], r => { if (r.car.on && r.t > 5) r.car.v = 7; });
  caught('no belt', 'a-start', ['belt'], r => { r.car.belt = false; Object.assign(r.car, { on: true, hb: false, clu: 1, we: 85, v: 1 }); });
  caught('leaving the course', 'auto', ['skip'], r => { r.car.steer = 0; r.car.v = 5; if (r.t > 60) r.done = true; });
  // Learners are never told to hit another car, and the other candidate stops behind them
  { const r = S.newRun('auto', { auto: true, sure: true }); check(S.siteTraffic(r, dt) === null && r.npcs.length === 1, 'one other candidate is on the roundabout'); }
}
if (!only || only === 'mistakes') { // every sentence, instruction and mistake has words in both languages
  const { WORDS } = await import('../src/strings.js'), words = (await import('node:fs')).readFileSync(new URL('../src/sim/auto.js', import.meta.url), 'utf8'), cues = [...words.matchAll(/\['(\w+)', /g)].map(m => m[1]).filter(k => !/^a[A-Z]/.test(k));
  for (const [lang, w] of Object.entries(WORDS)) {
    const lost = [...S.SITE_STAGES.auto.phases.filter(p => !w.ph[p.id]).map(p => p.id), ...Object.keys(S.SITE_COST).filter(k => !w.f[k]), ...cues.filter(k => !w.co[k]), ...Object.keys(S.SITE_STAGES).filter(k => !w.st[k] || !w.sd[k]), ...S.KINDS.filter(k => !w.kinds[k])];
    check(cues.length > 10 && !lost.length, `every part of the automated test has words (${lang}) ${lost.join(' ')}`);
  }
  check(JSON.stringify(Object.keys(WORDS.en).sort()) === JSON.stringify(Object.keys(WORDS.rw).sort()), 'both languages have the same list of texts');
}
if (bad.length) { console.error('\nFAILED:\n- ' + bad.join('\n- ')); process.exit(1); }
console.log('\nThe automated test passes.');
