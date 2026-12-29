// Keyboard, touch pedals, steering wheel and buttons.
import { clamp } from './sim/index.js';
import { keep, save, w } from './save.js';
import { $, S, el, input } from './state.js';
import { beep, wake } from './sound.js';
import { W3, chase, rings } from './view.js';
import { GEARS, soundName, toast, viewName } from './hud.js';
import { home } from './home.js';
import { start } from './lesson.js';
import { finish, finishAgain } from './results.js';
import { openTour } from './tour.js';

const live = () => S.mode === 'drive' && S.run && !S.run.demo;
export function act(k) {
  if (!live()) return; const s = S.run.car, a = save.auto;
  if (k === 'belt') { s.belt = !s.belt; beep(900, 0.05); }
  if (k === 'hand') { s.hb = !s.hb; beep(300, 0.06); }
  if (k === 'left' || k === 'right') { const v = k === 'left' ? 1 : -1; s.ind = s.ind === v ? 0 : v; }
  if (k === 'hazard') s.haz = !s.haz; if (k === 'lights') { s.lamp = !s.lamp; beep(700, 0.03); } if (k === 'wipe') s.wipe = !s.wipe; if (k === 'horn') { beep(420, 0.45, 0.07); beep(520, 0.45, 0.07); }
  if (k === 'engine') { if (s.on) { s.on = false; s.we = 0; return; } if (a) { if (s.gear !== 'P' && s.gear !== 'N') return toast(w.needP); if (s.brk < 0.15) return toast(w.needBrake); } else if (s.gear !== 'N' && s.clu < 0.6) return toast(w.lurch); s.on = true; s.we = 95; beep(120, 0.35, 0.09); }
}
export function shift(g) { if (!live() || !GEARS().includes(g)) return; const s = S.run.car; if (s.gear === g) return; if (save.auto) { if ((s.gear === 'P' || g === 'R' || g === 'P' || Math.abs(s.v) < 0.5 && g !== 'N') && s.brk < 0.12) return toast(w.needBrake); if (Math.abs(s.v) > 0.6 && g !== 'N') return toast(w.needBrake); } else if (g !== 'N' && s.clu < 0.55 && s.on) { beep(95, 0.35, 0.12); return toast(w.grind); } s.gear = g; beep(420, 0.04); }
const VIEWS = ['drive', 'chase', 'top'], nextView = () => { if (S.exam || S.mode !== 'drive') return; S.view = VIEWS[(VIEWS.indexOf(S.view) + 1) % 3]; chase.init = false; viewName(); };
const KEY = { ArrowUp: 'up', ArrowDown: 'down', ArrowLeft: 'l', ArrowRight: 'r', KeyC: 'c', KeyF: 'f', KeyZ: 'back' };
addEventListener('keydown', e => {
  if (S.mode !== 'drive' || S.tour || e.ctrlKey || e.metaKey || e.altKey) return; const c = e.code, onBtn = e.target.closest?.('button');
  if (KEY[c]) { input[KEY[c]] = 1; if (c === 'KeyC' || c === 'KeyF') input.cluP = null; e.preventDefault(); return; }
  if (e.repeat) return; if (c === 'Space') { e.preventDefault(); if (onBtn) onBtn.blur(); act('hand'); }
  if (c === 'KeyB') act('belt'); if (c === 'KeyE') act('engine'); if (c === 'KeyQ') act('left'); if (c === 'KeyW') act('right'); if (c === 'KeyV') nextView(); if (c === 'KeyL') act('lights'); if (c === 'KeyO') act('wipe'); if (c === 'KeyK') act('hazard'); if (c === 'KeyH') act('horn'); if (c === 'KeyX' && live()) input.mid = true;
  const g = { Digit1: '1', Digit2: '2', Digit3: '3', Digit4: '4', Digit5: '5', KeyN: 'N', KeyR: 'R', KeyP: 'P', KeyD: 'D' }[c]; if (g) shift(g);
});
addEventListener('keyup', e => { if (KEY[e.code]) input[KEY[e.code]] = 0; });
addEventListener('blur', () => { for (const k of Object.values(KEY)) input[k] = 0; input.gasP = input.brkP = null; });
$('#dock').addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; if (b.dataset.gear) shift(b.dataset.gear); else act(b.id); if (e.detail) b.blur(); });
$('#names').onclick = () => openTour(false); $('#quit').onclick = home; $('#view').onclick = nextView; $('#skip').onclick = () => { if (S.mode === 'replay') { S.mode = 'done'; S.replay = null; rings([]); W3.guide(null); finishAgain(); } else if (S.run?.st.free) start('free', S.run.help); else finish(); };
$('#sound').onclick = () => { save.sound = !save.sound; keep(); wake(); soundName(); if (!save.sound && window.speechSynthesis) speechSynthesis.cancel(); };
const pedal = (id, key, sticky) => { const p = $(id), set = e => { const b = p.getBoundingClientRect(); input[key] = clamp((e.clientY - b.top) / b.height * 1.25 - 0.08, 0, 1); }; p.addEventListener('pointerdown', e => { p.setPointerCapture(e.pointerId); set(e); e.preventDefault(); }); p.addEventListener('pointermove', e => { if (p.hasPointerCapture(e.pointerId)) set(e); }); const up = () => { if (!sticky) input[key] = null; }; p.addEventListener('pointerup', up); p.addEventListener('pointercancel', up); };
pedal('#gas', 'gasP'); pedal('#brake', 'brkP'); pedal('#clutch', 'cluP', true);
{ const b = $('#back'); b.addEventListener('pointerdown', () => { input.back = 1; }); for (const k of ['pointerup', 'pointerleave', 'pointercancel']) b.addEventListener(k, () => { input.back = 0; }); }
{ // steering wheel
  const p = $('#wheel'); let a0 = 0; const ang = e => { const b = p.getBoundingClientRect(); return Math.atan2(e.clientY - b.top - b.height / 2, e.clientX - b.left - b.width / 2); };
  p.addEventListener('pointerdown', e => { p.setPointerCapture(e.pointerId); a0 = ang(e); input.wheel = true; e.preventDefault(); });
  p.addEventListener('pointermove', e => { if (!p.hasPointerCapture(e.pointerId) || !live()) return; const a = ang(e); let d = a - a0; if (d > Math.PI) d -= 6.2832; if (d < -Math.PI) d += 6.2832; a0 = a; S.run.car.steer = clamp(S.run.car.steer - d / 2.9, -1, 1); });
  for (const k of ['pointerup', 'pointercancel']) p.addEventListener(k, () => { input.wheel = false; });
  let dx = null; el.addEventListener('pointerdown', e => { dx = [e.clientX, e.clientY]; el.setPointerCapture(e.pointerId); }); el.addEventListener('pointermove', e => { if (!dx) return; S.look.yaw = clamp(S.look.yaw + (e.clientX - dx[0]) * 0.005, -3.1, 3.1); S.look.pitch = clamp(S.look.pitch + (e.clientY - dx[1]) * 0.003, -0.5, 0.5); S.look.t = S.view === 'drive' ? 1.6 : 6; dx = [e.clientX, e.clientY]; }); for (const k of ['pointerup', 'pointercancel']) el.addEventListener(k, () => { dx = null; });
}
export function drive(dt) {
  const s = S.run.car, go = (v, t, r) => v + clamp(t - v, -r * dt, r * dt);
  s.thr = input.gasP !== null ? input.gasP : go(s.thr, input.up ? (S.run.st.road ? 0.75 : 0.45) : 0, input.up ? 1.3 : 5);
  s.brk = input.brkP !== null ? input.brkP : go(s.brk, input.down ? 0.55 : 0, input.down ? 2.2 : 5);
  if (!save.auto) { if (input.cluP !== null) s.clu = go(s.clu, input.cluP, 9); else if (input.c) s.clu = go(s.clu, 1, 8); else if (input.f) s.clu = go(s.clu, 0.58, 3); else s.clu = go(s.clu, 0, s.clu > 0.75 ? 2 : 0.42); }
  const st = input.l - input.r, sp = Math.abs(s.v);
  if (st) { input.mid = false; s.steer = clamp(s.steer + st * (sp > 4 ? 0.55 : 1.25) * dt, sp > 6 ? -0.55 : -1, sp > 6 ? 0.55 : 1); }
  else if (input.mid) { s.steer = go(s.steer, 0, 1.8); if (!s.steer) input.mid = false; }
  else if (!input.wheel && sp > 2.2) s.steer = go(s.steer, 0, Math.min(1, sp * 0.13));
}
