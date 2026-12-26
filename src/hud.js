// The dashboard, the teacher's box and short messages.
import { ROUTE, at, clamp, coach } from './sim/index.js';
import { save, w } from './save.js';
import { $, S } from './state.js';
import { beep, say } from './sound.js';
import { W3 } from './view.js';
import { pathOf } from './lesson.js';

export const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
export const GEARS = () => (save.auto ? ['P', 'R', 'N', 'D'] : ['R', 'N', '1', '2', '3']);
export function hud() {
  $('#gears').innerHTML = GEARS().map(g => `<button data-gear="${g}" id="g${g}">${g}</button>`).join('');
  for (const [id, k] of [['belt', 'belt'], ['engine', 'engine'], ['hand', 'hand'], ['left', 'left'], ['right', 'right'], ['back', 'back'], ['quit', 'quit']]) $('#' + id + ' span').textContent = w[k];
  for (const k of ['gas', 'brake', 'clutch']) $('#' + k + ' span').textContent = w[k];
  $('#clutch').hidden = save.auto; $('#rot').textContent = w.rotate; $('#kmh').textContent = w.kmh; viewName(); soundName();
}
export const viewName = () => { document.body.dataset.v = S.view; $('#view span').textContent = `${w.view}: ${w.v[S.view]}`; }, soundName = () => { $('#sound span').textContent = `${w.sound}: ${save.sound ? w.on : w.offw}`; $('#sound').setAttribute('aria-pressed', save.sound); };
export function toast(t, bad) { const q = $('#toast'); q.textContent = t; q.className = 'on' + (bad ? ' bad' : ''); S.toastT = 3.2; if (bad) beep(190, 0.25, 0.1); }

const CTL = { belt: '#belt', engine: '#engine', hand: '#hand', left: '#left', right: '#right', brake: '#brake', gas: '#gas', clutch: '#clutch', wheel: '#wheel' };
const HINT = { belt: 'B', engine: 'E', hand: 'Space', left: 'Q', right: 'W', brake: '↓', gas: '↑', clutch: 'C', gP: 'P', gD: 'D', gR: 'R', g1: '1', g2: '2' };
export function show() {
  const s = S.run.car, r = S.run; $('#kph').textContent = Math.round(Math.abs(s.v) * 3.6); $('#rpm i').style.width = clamp(s.we / 450 * 100, 0, 100) + '%'; $('#rpm').classList.toggle('low', s.on && s.we < 62);
  $('#clock').textContent = Math.floor(r.t / 60) + ':' + String(Math.floor(r.t % 60)).padStart(2, '0'); $('#wheel svg').style.transform = `rotate(${-s.steer * 166}deg)`;
  for (const [k, v] of [['gas', s.thr], ['brake', s.brk], ['clutch', s.clu]]) $('#' + k + ' i').style.height = v * 100 + '%';
  for (const [k, v] of [['belt', s.belt], ['engine', s.on], ['hand', s.hb], ['left', s.ind === 1], ['right', s.ind === -1]]) { const q = $('#' + k); q.setAttribute('aria-pressed', !!v); }
  document.querySelectorAll('#gears button').forEach(q => q.setAttribute('aria-pressed', q.dataset.gear === s.gear));
  const p = r.st.phases[r.ph], told = r.help !== 'watch';
  if (r.ph !== S.shownPh) { S.shownPh = r.ph; if (told) { $('#say').textContent = w.ph[p.id]; say(w.ph[p.id]); if (r.help === 'guide' && !r.st.road) W3.guide(pathOf(r.id)[r.ph]); } else $('#say').textContent = r.ph === 0 ? (S.exam ? w.offS[r.id] : w.sd[r.id]) : ''; }
  if (told && r.st.road && Math.abs(r.s - S.trailS) > 2) { S.trailS = r.s; W3.guide(Array.from({ length: 22 }, (_, i) => { const q = at(ROUTE, Math.min(ROUTE.len, r.s + 5 + i * 1.3)); return [q.x, q.y]; })); }
  let key = '', ctl = ''; if (r.help === 'guide') [key, ctl] = coach(r); else if (r.help === 'show') { ctl = r.pause > 0 && p.steer ? 'wheel' : s.brk > 0.1 ? 'brake' : s.thr > 0.1 ? 'gas' : ''; key = ctl === 'wheel' ? (p.steer > 0 ? 'fullLeft' : 'fullRight') : ''; }
  const id = key + ctl; if (id !== S.coachKey) { S.coachKey = id; document.querySelectorAll('.lit').forEach(q => q.classList.remove('lit')); const sel = CTL[ctl] || (ctl ? '#' + ctl : ''); if (sel) $(sel)?.classList.add('lit'); const ks = ctl === 'wheel' ? (key === 'fullLeft' ? '←' : key === 'fullRight' ? '→' : 'X') : HINT[ctl]; $('#do').innerHTML = key ? `<b>${esc(w.co[key])}</b>${ks && !r.demo ? `<kbd>${ks}</kbd>` : ''}` : ''; $('#do').hidden = !key; }
  $('#tell').hidden = !$('#say').textContent && !key;
}
