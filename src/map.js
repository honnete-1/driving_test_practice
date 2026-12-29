// The small map of free drive: the real roads from above, north at the top. It is painted once, then only moved, so it costs nothing while driving.
import { AREA, ROUTE } from './sim/index.js';
import { w } from './save.js';
import { $ } from './state.js';

const q = $('#map'), pic = q.firstElementChild, me = q.lastElementChild; let painted = null, big = false, size = 0;
function draw() {
  const { d, head, x0, y0, buildings } = AREA, g = pic.getContext('2d'), H = pic.height, k = pic.width / AREA.size; painted = AREA;
  const shape = (V, I, colour) => { g.beginPath(); for (let i = 0; i < I.length; i += 3) { for (let j = 0; j < 3; j++) g[j ? 'lineTo' : 'moveTo'](V[I[i + j] * 2] / head.step * k, H - V[I[i + j] * 2 + 1] / head.step * k); g.closePath(); } g.fillStyle = g.strokeStyle = colour; g.lineWidth = 1; g.fill(); g.stroke(); };
  g.fillStyle = '#17405f'; g.fillRect(0, 0, pic.width, H);
  g.fillStyle = '#2d6187'; for (const b of buildings) if (b.near) { g.beginPath(); b.p.forEach(([x, y], i) => g[i ? 'lineTo' : 'moveTo']((x - x0) * k, H - (y - y0) * k)); g.fill(); }
  shape(d.dirtV, d.dirtI, '#dcae83'); shape(d.asphaltV, d.asphaltI, '#fff');
  g.fillStyle = '#1d7a46'; g.beginPath(); g.arc((ROUTE.p[0][0] - x0) * k, H - (ROUTE.p[0][1] - y0) * k, 9, 0, 7); g.fill(); // where the learner starts
}
function fit() { q.classList.toggle('big', big); q.setAttribute('aria-label', w.mapB[+big]); q.title = w.mapB[+big]; q.setAttribute('aria-expanded', big); size = q.clientWidth; }
export function openMap(on) { q.hidden = !on; if (!on) return; if (painted !== AREA) draw(); big = false; fit(); }
// Small: the 300 m around the car. Large: the whole square
export function moveMap(s) {
  const all = size / AREA.size, k = big ? all : Math.max(0.55, size / 330), x = (s.x - AREA.x0) * k, y = (AREA.size - s.y + AREA.y0) * k, dx = big ? 0 : size / 2 - x, dy = big ? 0 : size / 2 - y, one = k * AREA.size / pic.width;
  pic.style.transform = `translate(${dx.toFixed(1)}px,${dy.toFixed(1)}px) scale(${one})`; me.style.transform = `translate(${(x + dx).toFixed(1)}px,${(y + dy).toFixed(1)}px) rotate(${(-s.th * 57.2958).toFixed(1)}deg)`;
}
q.onclick = e => { big = !big; fit(); if (e.detail) q.blur(); };
addEventListener('resize', () => { if (!q.hidden) fit(); });
