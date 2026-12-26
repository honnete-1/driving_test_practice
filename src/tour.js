// "Know the car": stops the lesson, looks at one part at a time, moves it, and says what it is for.
import { save, w } from './save.js';
import { $, S } from './state.js';
import { beep, quiet, say } from './sound.js';
import { W3, spotOnScreen } from './view.js';
import { start } from './lesson.js';
import { home } from './home.js';

export const PARTS = ['wheel', 'signal', 'wipe', 'horn', 'speedo', 'rev', 'lamps', 'start', 'hazard', 'gear', 'hand', 'clutch', 'brake', 'gas', 'belt', 'mC', 'mL', 'mR'];
const list = () => PARTS.filter(id => id !== 'clutch' || !save.auto);
function card() {
  const id = S.tour.id, all = list(), [name, text, autoText] = w.parts[id], words = save.auto && autoText ? autoText : text; $('#tour h2').textContent = name; $('#tour p').textContent = words; $('#tour small').textContent = `${all.indexOf(id) + 1} / ${all.length}`; say(`${name}. ${words}`);
}
export function openTour(fromHome) {
  if (S.exam) return; if (fromHome) start('parking', 'watch'); if (S.mode !== 'drive') return;
  quiet(); S.tour = { id: 'wheel', t: 0, fromHome, view: S.view }; S.view = 'drive'; document.body.classList.add('touring'); $('#tour').hidden = $('#pin').hidden = false; $('#t-prev').textContent = w.prev; $('#t-next').textContent = w.nextP; $('#t-end').textContent = w.close; card(); $('#t-next').focus();
}
export function closeTour() { const t = S.tour; if (!t) return; S.tour = null; document.body.classList.remove('touring'); $('#tour').hidden = $('#pin').hidden = true; if (window.speechSynthesis) speechSynthesis.cancel(); if (t.fromHome) home(); else S.view = t.view; }
export function turnTo(id) { if (!S.tour || !list().includes(id)) return; S.tour.id = id; S.tour.t = 0; if (id === 'horn') { beep(420, 0.5, 0.06); beep(520, 0.5, 0.06); } card(); }
const go = d => { const all = list(); turnTo(all[(all.indexOf(S.tour.id) + d + all.length) % all.length]); };
$('#t-prev').onclick = () => go(-1); $('#t-next').onclick = () => go(1); $('#t-end').onclick = closeTour;
addEventListener('keydown', e => { if (!S.tour) return; if (e.code === 'ArrowRight') go(1); else if (e.code === 'ArrowLeft') go(-1); else if (e.code === 'Escape') closeTour(); });

// A pretend car state that moves only the part on show. The lesson's own car does not change
export function showPart(dt) {
  const q = S.tour, t = q.t += dt, wave = 0.5 - 0.5 * Math.cos(t * 2.4), beat = Math.floor(t / 1.6) % 2 === 1, s = { ...S.run.car, v: 0, thr: 0, brk: 0, clu: 0, steer: 0, ind: 0, haz: false, wipe: false, on: true, we: 88, belt: true, hb: false, gear: save.auto ? 'P' : 'N' };
  const moves = { wheel: () => { s.steer = Math.sin(t * 0.9) * 0.55; }, signal: () => { s.ind = beat ? -1 : 1; }, wipe: () => { s.wipe = true; }, speedo: () => { s.v = wave * 14; }, rev: () => { s.we = 90 + wave * 330; }, lamps: () => { s.on = false; s.we = 0; s.belt = false; s.hb = true; }, start: () => { s.on = beat; s.we = beat ? 95 : 0; }, hazard: () => { s.haz = true; }, gear: () => { const g = save.auto ? ['P', 'R', 'N', 'D'] : ['N', '1', '2', '3', '4', '5', 'R']; s.gear = g[Math.floor(t / 1.3) % g.length]; }, hand: () => { s.hb = beat; }, clutch: () => { s.clu = wave; }, brake: () => { s.brk = wave; }, gas: () => { s.thr = wave; s.we = 90 + wave * 200; }, belt: () => { s.belt = beat; } };
  moves[q.id]?.(); W3.sync(Object.assign(Object.create(S.run), { car: s, bare: ['clutch', 'brake', 'gas'].includes(q.id) }), 'drive', S.clock, false);
}
export function movePin() { const p = spotOnScreen(W3.own.parts[S.tour.id].at); $('#pin').style.transform = `translate(${p.x}px,${p.y}px)`; }
