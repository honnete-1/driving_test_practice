// The screen in the car of the automated test: points left, time, and nine pictures that turn green, one after the other.
import { KINDS, TIMED, TOTAL, scoreOf } from './sim/index.js';
import { w } from './save.js';
import { $ } from './state.js';
import { alarm, beep } from './sound.js';
import { icon } from './icons.js';
import { toast } from './hud.js';

const clock = t => Math.floor(t / 60) + ':' + String(Math.floor(t % 60)).padStart(2, '0'), box = $('#auto'); let was = '', points = 100;
export const kindOf = k => /^r\d$/.test(k) ? 'ring' : k; // the three roundabouts share one picture
export function openPanel(r) {
  box.hidden = !r.st.site; $('#info').hidden = !!r.st.site; document.body.classList.toggle('site', !!r.st.site); $('#alarm').className = ''; if (!r.st.site) return; was = ''; points = 100;
  box.innerHTML = `<b></b><p><span></span><small></small></p><ol aria-hidden="true">${KINDS.map(k => `<li data-k="${k}" title="${w.kinds[k][0]}">${icon('k-' + k)}</li>`).join('')}</ol>`; box.setAttribute('aria-label', w.panel);
}
export function panel(r) {
  if (!r.st.site) return;
  if (r.rang) { r.rang = false; alarm(); $('#alarm').className = 'on'; } if (r.halt || r.leftAt) $('#alarm').className = '';
  if (r.told) { r.told = false; beep(880, 0.18); toast(w.goOn); }
  const n = scoreOf(r.faults), kind = kindOf(r.kind), limit = TIMED[kind], key = [n, r.kind, Math.floor(r.t), Math.floor(r.kindT)].join(); if (key === was) return; was = key;
  if (n < points) beep(190, 0.25, 0.1); points = n;
  const [b, p, ol] = box.children; b.textContent = n; b.className = n < 80 ? 'low' : ''; p.children[0].textContent = w.kinds[kind][0] + (r.kind === kind ? '' : ' ' + r.kind[1]) + (limit ? ` ${clock(r.kindT)} / ${clock(limit)}` : ''); p.children[1].innerHTML = `<i>${w.total} </i>${clock(r.t)}${r.id === 'auto' ? ' / ' + clock(TOTAL) : ''}`;
  const seen = new Set(r.st.phases.slice(0, r.ph).map(q => q.kind)); for (const li of ol.children) { const k = li.dataset.k; li.className = k === kind ? 'now' : seen.has(k) ? 'past' : ''; }
}
