// The dashboard, the teacher's box and short messages.
import { COURSE, ROUTE, at, clamp, coach } from './sim/index.js';
import { save, w } from './save.js';
import { $, S } from './state.js';
import { beep, say } from './sound.js';
import { order, sentence } from './areas.js';
import { icon } from './icons.js';
import { W3, wheelSpot } from './view.js';
import { pathOf } from './lesson.js';
import { panel } from './panel.js';
import { moveMap } from './map.js';

export const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
export const GEARS = () => (save.auto ? ['P', 'R', 'N', 'D'] : ['1', '3', '5', 'N', '2', '4', 'R']);
const BUTTONS = ['belt', 'engine', 'hand', 'left', 'right', 'lights', 'wipe', 'hazard', 'horn', 'back'];
export function hud() {
  $('#gears').className = save.auto ? 'aut' : 'man'; $('#gears').innerHTML = GEARS().map(g => `<button data-gear="${g}" id="g${g}">${g}</button>`).join('');
  for (const id of BUTTONS) { const b = $('#' + id); b.innerHTML = `${icon(id)}<span>${esc(w.btn[id])}</span>`; b.title = w[id] || w.btn[id]; b.setAttribute('aria-label', b.title); }
  $('#names').innerHTML = `${icon('names')}<span>${esc(w.names)}</span>`; $('#names').setAttribute('aria-label', w.names); $('#quit span').textContent = w.quit;
  for (const k of ['gas', 'brake', 'clutch']) $('#' + k + ' span').textContent = w[k];
  $('#clutch').hidden = save.auto; $('#rot').textContent = w.rotate; $('#kmh').textContent = w.kmh; viewName(); soundName();
}
const EYE = '<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"><path d="M3 16v-3l2.500-1.500L8 7h8l3 4.500 2 1.500v3zM7 11.500h10"/><circle cx="7.500" cy="16.500" r="2"/><circle cx="16.500" cy="16.500" r="2"/></svg>', NOTE = on => `<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 9.500v5h4l5 4v-13l-5 4z"/><path d="${on ? 'M16 9c1.500 2 1.500 4 0 6M19 6.500c3 3.500 3 7.500 0 11' : 'M16 9.500l5 5M21 9.500l-5 5'}"/></svg>`;
export const viewName = () => { document.body.dataset.v = S.view; const b = $('#view'), t = `${w.view}: ${w.v[S.view]}`; b.innerHTML = `${EYE}<span>${esc(t)}</span>`; b.title = t; b.setAttribute('aria-label', t); }, soundName = () => { const b = $('#sound'), t = `${w.sound}: ${save.sound ? w.on : w.offw}`; b.innerHTML = `${NOTE(save.sound)}<span>${esc(t)}</span>`; b.setAttribute('aria-label', t); b.setAttribute('aria-pressed', save.sound); };
// Puts the touch area for steering on the real wheel in the picture, and the signal buttons beside it
let put = ''; export function followWheel() { const [x, y, r] = wheelSpot(), key = [x, y, r].map(Math.round).join(); if (key === put) return; put = key; const d = $('#dock').style; d.setProperty('--wx', x + 'px'); d.setProperty('--wy', y + 'px'); d.setProperty('--wr', r + 'px'); $('#speed').style.setProperty('--sy', y - 84 + 'px'); }
export function toast(t, bad) { const q = $('#toast'); q.textContent = t; q.className = 'on' + (bad ? ' bad' : ''); S.toastT = 3.2; if (bad) beep(190, 0.25, 0.1); }

const CTL = { belt: '#belt', engine: '#engine', hand: '#hand', left: '#left', right: '#right', brake: '#brake', gas: '#gas', clutch: '#clutch', wheel: '#wheel' };
const HINT = { belt: 'B', engine: 'E', hand: 'Space', left: 'Q', right: 'W', brake: '↓', gas: '↑', clutch: 'C', gP: 'P', gD: 'D', gR: 'R', g1: '1', g2: '2', hazard: 'K', lights: 'L', wipe: 'O' };
let tick = false;
export function show() {
  const s = S.run.car, r = S.run; $('#kph').textContent = Math.round(Math.abs(s.v) * 3.6); $('#rpm i').style.width = clamp(s.we / 450 * 100, 0, 100) + '%'; $('#rpm').classList.toggle('low', s.on && s.we < 62);
  $('#clock').textContent = Math.floor(r.t / 60) + ':' + String(Math.floor(r.t % 60)).padStart(2, '0'); $('#wheel svg').style.transform = `rotate(${-s.steer * 166}deg)`;
  for (const [k, v] of [['gas', s.thr], ['brake', s.brk], ['clutch', s.clu]]) { const q = $('#' + k); q.style.setProperty('--p', v.toFixed(2)); q.firstElementChild.style.height = v * 100 + '%'; }
  for (const [k, v] of [['belt', s.belt], ['engine', s.on], ['hand', s.hb], ['left', s.ind === 1], ['right', s.ind === -1], ['lights', s.lamp], ['wipe', s.wipe], ['hazard', s.haz]]) { const q = $('#' + k); q.setAttribute('aria-pressed', !!v); }
  document.querySelectorAll('#gears button').forEach(q => q.setAttribute('aria-pressed', q.dataset.gear === s.gear));
  // On a big screen the car's own mirrors are large enough. When reversing, and on small screens, larger pictures help
  $('#mir').hidden = innerWidth > 1000 && innerHeight > 560 && s.gear !== 'R'; { const on = (s.ind !== 0 || s.haz) && S.clock % 0.8 < 0.45; if (on !== tick) { tick = on; beep(on ? 1500 : 1150, 0.018, 0.035); } }
  panel(r); const p = r.st.phases[r.ph], told = r.help !== 'watch';
  if (r.ph !== S.shownPh) { S.shownPh = r.ph; if (told) { const now = sentence(w, p.id, save.area), old = $('#say').textContent; if (now !== old || !r.ph) { $('#say').textContent = now; say(now); } if (r.st.site && p.steer === undefined) S.trailS = -99; else if (r.help === 'guide' && !r.st.road) W3.guide(r.st.site ? pathOf('a-' + p.kind, p.id) : pathOf(r.id)[r.ph]); } else $('#say').textContent = r.ph === 0 ? (S.exam ? order(w, r.id, save.area) : w.sd[r.id]) : ''; }
  if (r.st.free) { moveMap(s); if (r.went > 30 && $('#say').textContent) $('#say').textContent = ''; }
  const trail = r.st.free ? null : r.st.road ? ROUTE : r.st.site && p.steer === undefined ? COURSE : null; if (told && trail && Math.abs(r.s - S.trailS) > (r.st.site ? 1 : 2)) { S.trailS = r.s; W3.guide(Array.from({ length: 22 }, (_, i) => { const q = at(trail, Math.min(trail.len, r.s + 5 + i * 1.3)); return [q.x, q.y]; })); }
  let key = '', ctl = ''; if (r.help === 'guide' || r.st.free) [key, ctl] = coach(r); else if (r.help === 'show') { ctl = r.pause > 0 && p.steer ? 'wheel' : s.brk > 0.1 ? 'brake' : s.thr > 0.1 ? 'gas' : ''; key = ctl === 'wheel' ? (p.steer > 0 ? 'fullLeft' : 'fullRight') : ''; }
  const id = key + ctl; if (id !== S.coachKey) { S.coachKey = id; document.querySelectorAll('.lit').forEach(q => q.classList.remove('lit')); const sel = CTL[ctl] || (ctl ? '#' + ctl : ''); if (sel) $(sel)?.classList.add('lit'); const ks = ctl === 'wheel' ? (key === 'fullLeft' ? '←' : key === 'fullRight' ? '→' : 'X') : HINT[ctl]; $('#do').innerHTML = key ? `<b>${esc(w.co[key])}</b>${ks && !r.demo ? `<kbd>${ks}</kbd>` : ''}` : ''; $('#do').hidden = !key; }
  $('#tell').hidden = !$('#say').textContent && !key;
}
