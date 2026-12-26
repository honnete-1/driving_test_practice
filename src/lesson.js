// Starting a lesson or an exam stage.
import { newRun, tick } from './sim/index.js';
import { save, w } from './save.js';
import { $, S, el, input } from './state.js';
import { wake } from './sound.js';
import { W3, chase, rings } from './view.js';
import { home } from './home.js';
import { roadsReady, waitForRoads } from './roads.js';
import { hud } from './hud.js';

export function pathOf(id) {
  const key = id + save.auto; if (S.paths[key]) return S.paths[key];
  const r = newRun(id, { auto: save.auto, demo: true }), out = r.st.phases.map(() => []); let n = 0;
  while (!r.done && n++ < 20000) { tick(r, 1 / 30); if (n % 3 === 0 && Math.abs(r.car.v) > 0.02) out[r.ph].push([r.car.x, r.car.y]); } return (S.paths[key] = out);
}
export function start(id, help) {
  wake(); if (id === 'road' && !roadsReady()) return waitForRoads(() => start(id, help), home);
  S.mode = 'drive'; S.replay = null; rings([]); S.run = newRun(id, { auto: save.auto, demo: help === 'show', belt: !!(S.exam && S.exam.i > 0) }); S.run.help = help;
  S.shownPh = -1; S.coachKey = null; S.trailS = -99; S.look = { yaw: 0, pitch: 0, t: 0 }; S.view = S.exam || id === 'road' || id === 'hill' ? 'drive' : help === 'show' ? 'chase' : 'drive'; chase.init = false;
  Object.assign(input, { up: 0, down: 0, l: 0, r: 0, c: 0, f: 0, back: 0, gasP: null, brkP: null, cluP: null });
  document.body.className = 'drive' + (S.exam ? ' examining' : '') + (help === 'show' ? ' demo' : '') + (save.auto ? ' auto' : ''); $('#card').hidden = true; $('#toast').className = ''; hud();
  $('#name').textContent = w.st[id]; $('#who').textContent = S.exam ? w.officer : w.teacher; $('#skip').hidden = help !== 'show'; $('#skip').textContent = w.skip; $('#view').hidden = !!S.exam;
  if (help === 'guide' && id !== 'road') pathOf(id); W3.guide(null); el.focus?.();
}
