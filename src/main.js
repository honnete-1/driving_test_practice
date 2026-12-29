// Start here: the main loop. Each file named below does one job.
import './styles.css';
import { newRun, tick } from './sim/index.js';
import { w } from './save.js';
import { $, S, input } from './state.js';
import { engine, rainSound } from './sound.js';
import { W3, camera, lighter, paint } from './view.js';
import { followWheel, hud, show, toast, viewName } from './hud.js';
import { home } from './home.js';
import { start } from './lesson.js';
import { fetchRoads } from './roads.js';
import { offline } from './offline.js';
import { finish } from './results.js';
import { act, drive, shift } from './controls.js';
import { movePin, openTour, showPart, turnTo } from './tour.js';

let last = performance.now(), acc = 0, slow = 0, frames = 0;
const idle = newRun('parking', { auto: false }); idle.car.x = 2.2; idle.car.y = -15.2; idle.car.th = 0.32;
function step(dt, draw = true) {
  S.clock += dt;
  if (S.tour) showPart(dt); else if (S.mode === 'drive' && S.run) {
    if (!S.run.demo) drive(dt); acc = Math.min(acc + dt, 0.12);
    const had = S.run.faults.length; while (acc >= 1 / 60) { acc -= 1 / 60; tick(S.run, 1 / 60); }
    if (S.run.faults.length > had) { const f = S.run.faults.at(-1); if (!S.exam || f.k === 'crash' || f.k === 'ped') toast(w.f[f.k], true); if (S.exam && f.k === 'time') S.run.done = true; }
    show(); if (S.toastT > 0 && (S.toastT -= dt) <= 0) $('#toast').className = '';
    engine(S.run.car); rainSound(S.run.wet);
    W3.sync(S.run, S.view, S.clock, !!S.exam); if (S.run.done || S.run.failed) { const r = S.run; S.mode = 'ending'; setTimeout(() => { if (S.mode === 'ending' && S.run === r) finish(); }, r.failed ? 1100 : 900); }
  } else if (S.mode === 'replay') { S.replay.i = S.replay.i + dt * 22; const q = S.run.rec[Math.floor(S.replay.i)]; if (!q) S.replay.i = 0; else W3.placeCar(q[0], q[1], q[2], q[3]); }
  else if (S.mode === 'wait' || S.mode === 'home' || (S.mode === 'done' && !S.run)) { W3.sync(idle, 'chase', S.clock, false); S.view = 'drive'; }
  camera(dt); if (S.tour) movePin(); else if (S.run) followWheel(); if (draw) paint();
}
function loop(now) {
  const dt = Math.min(0.1, (now - last) / 1000); last = now; if (!app.hold) step(dt);
  if (S.mode === 'drive' && !S.tour && !document.hidden) { slow += dt; if (++frames === 90) { if (slow / 90 > 0.03) { const l = lighter(); if (l) toast(`${w.slow} ${w[l]}`); } slow = frames = 0; } }
  requestAnimationFrame(loop);
}
// For browser tests, see CLAUDE.md
const app = window.app = { hold: false, step, start, act, openTour, turnTo, shift, input, get run() { return S.run; }, get mode() { return S.mode; }, get view() { return S.view; }, set view(v) { S.view = v; viewName(); }, get exam() { return S.exam; } };
hud(); home(); $('#load').hidden = true; requestAnimationFrame(loop);
fetchRoads().catch(() => { /* asked again when the circulation lesson starts */ });
offline();
