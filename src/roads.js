// Fetches the real roads of the chosen part of Kigali while the learner reads the home screen. Only that one part is downloaded.
import { AREA, loadArea } from './sim/index.js';
import { save, w } from './save.js';
import { $ } from './state.js';
import { W3 } from './view.js';

let coming = null, name = '';
export const roadsReady = () => AREA?.head.name === save.area;
export function fetchRoads() {
  if (coming && name === save.area) return coming;
  const mine = name = save.area; // a later choice wins over an earlier one that is still on its way
  return coming = fetch(`${import.meta.env.BASE_URL}areas/${mine}.bin`).then(r => { if (!r.ok) throw new Error('roads ' + r.status); return r.arrayBuffer(); }).then(b => { if (mine !== name) return fetchRoads(); loadArea(b); W3.addArea(); }).catch(e => { if (mine === name) coming = null; throw e; });
}
// Shows a waiting message, then goes on. If the network fails, one press goes back.
export function waitForRoads(then, back) {
  const q = $('#load'); q.textContent = w.roadLoad; q.hidden = false; q.onclick = null;
  fetchRoads().then(() => { q.hidden = true; then(); }, () => { q.textContent = w.roadFail; q.onclick = () => { q.hidden = true; q.onclick = null; back(); }; });
}
