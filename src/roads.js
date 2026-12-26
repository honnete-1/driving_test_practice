// Fetches the real roads for the circulation lesson while the learner reads the home screen.
import { AREA, loadArea } from './sim/index.js';
import { w } from './save.js';
import { $ } from './state.js';
import { W3 } from './view.js';

let coming = null;
export const roadsReady = () => !!AREA;
export function fetchRoads() {
  return coming ||= fetch(`${import.meta.env.BASE_URL}areas/kcc.bin`).then(r => { if (!r.ok) throw new Error('roads ' + r.status); return r.arrayBuffer(); }).then(b => { loadArea(b); W3.addArea(); }).catch(e => { coming = null; throw e; });
}
// Shows a waiting message, then goes on. If the network fails, one press goes back.
export function waitForRoads(then, back) {
  const q = $('#load'); q.textContent = w.roadLoad; q.hidden = false; q.onclick = null;
  fetchRoads().then(() => { q.hidden = true; then(); }, () => { q.textContent = w.roadFail; q.onclick = () => { q.hidden = true; q.onclick = null; back(); }; });
}
