// The privacy page and the credits page, as cards. What they say must stay true: change them when the app starts to keep or send something else.
import { keep, save, setLang, w } from './save.js';
import { $, S } from './state.js';
import { esc, hud } from './hud.js';
import { card } from './results.js';

let page = 'privacy', sure = false;
const link = (url, text) => `<a href="${url}" target="_blank" rel="noopener">${esc(text)}</a>`;
const THANKS = () => { const z = w.about.thanks; return [
  [z.map, `${link('https://www.openstreetmap.org/copyright', '© OpenStreetMap contributors')}, ODbL. ${link('https://overturemaps.org', 'Overture Maps Foundation')}, ODbL. ${link('https://sites.research.google/gr/open-buildings/temporal/', 'Google Open Buildings 2.5D Temporal')}, ${link('https://creativecommons.org/licenses/by/4.0/', 'CC BY 4.0')}. Copernicus WorldDEM-30 © DLR e.V. 2010-2014, © Airbus Defence and Space GmbH 2014-2018`],
  [z.code, `${link('https://threejs.org', 'Three.js')}, ${link(import.meta.env.BASE_URL + 'licences/three.txt', 'MIT')}`],
  [z.font, `${link('https://fonts.google.com/specimen/Overpass', 'Overpass')}, SIL Open Font License`]]; };
export function openAbout(which) { page = which; sure = false; draw(); }
function draw() {
  const z = w.about; S.mode = 'done'; document.body.className = 'cardon';
  const body = page === 'privacy'
    ? `<h2>${esc(z.privacy)}</h2>${z.kept.map(([h, t]) => `<h3>${esc(h)}</h3><p>${esc(t)}</p>`).join('')}<p>${sure ? `<b>${esc(z.sure)}</b> ` : ''}<button data-ab="${sure ? 'wipe' : 'ask'}">${esc(sure ? z.yes : z.wipe)}</button></p>`
    : `<h2>${esc(z.credits)}</h2>${THANKS().map(([h, t]) => `<h3>${esc(h)}</h3><p>${t}</p>`).join('')}<h3>${esc(z.ours[0])}</h3><p>${esc(z.ours[1])}</p><h3>${esc(z.not[0])}</h3><p>${esc(z.not[1])}</p>`;
  card(`<div class="qlang">${[['rw', 'Kinyarwanda'], ['en', 'English']].map(([v, t]) => `<button data-al="${v}" aria-pressed="${v === save.lang}">${t}</button>`).join('')}</div>${body}<div class="row"><button class="main" data-a="home">${esc(w.home)}</button></div>`);
}
$('#card').addEventListener('click', e => {
  const d = e.target.closest('button')?.dataset; if (!d) return;
  if (d.al) { setLang(d.al); keep(); document.documentElement.lang = save.lang; hud(); draw(); }
  else if (d.ab === 'ask') { sure = true; draw(); $('#card [data-ab]').focus(); }
  else if (d.ab === 'wipe') { try { localStorage.removeItem('kigali-drive'); } catch { /* nothing was kept */ } location.reload(); }
});
