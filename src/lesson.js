// Starting a lesson or an exam stage.
import { STAGES, newRun, tick } from './sim/index.js';
import { save, w } from './save.js';
import { $, S, el, input } from './state.js';
import { wake } from './sound.js';
import { W3, chase, rings } from './view.js';
import { home } from './home.js';
import { roadsReady, waitForRoads } from './roads.js';
import { hud } from './hud.js';
import { openPanel } from './panel.js';
import { openMap } from './map.js';

// The path of every step of a lesson, from the teacher's own driving. With a step's name: only the path of that step
export function pathOf(id, step) {
  if (step) return pathOf(id)[S.paths[id + save.auto].steps.indexOf(step)];
  const key = id + save.auto; if (S.paths[key]) return S.paths[key];
  const r = newRun(id, { auto: save.auto, demo: true }), out = r.st.phases.map(() => []); let n = 0;
  while (!r.done && n++ < 20000) { tick(r, 1 / 30); if (n % 3 === 0 && Math.abs(r.car.v) > 0.02) out[r.ph].push([r.car.x, r.car.y]); } out.steps = r.st.phases.map(p => p.id); return (S.paths[key] = out);
}
export function start(id, help) {
  wake(); if (STAGES[id].road && !roadsReady()) return waitForRoads(() => start(id, help), home);
  S.mode = 'drive'; S.replay = null; rings([]); S.run = newRun(id, { auto: save.auto, demo: help === 'show', belt: !!(S.exam && S.exam.i > 0), dark: save.time !== 'day', wet: save.rain, busy: save.busy }); S.run.help = help;
  S.shownPh = -1; S.coachKey = null; S.trailS = -99; S.look = { yaw: 0, pitch: 0, t: 0 }; S.view = 'drive'; chase.init = false;
  Object.assign(input, { up: 0, down: 0, l: 0, r: 0, c: 0, f: 0, back: 0, gasP: null, brkP: null, cluP: null });
  document.body.className = 'drive' + (S.exam ? ' examining' : '') + (help === 'show' ? ' demo' : '') + (save.auto ? ' auto' : '') + (id === 'free' ? ' free' : ''); $('#card').hidden = true; $('#toast').className = ''; hud();
  $('#name').textContent = w.st[id]; $('#who').textContent = S.exam ? (id === 'auto' ? w.system : w.officer) : w.teacher; $('#skip').hidden = help !== 'show' && id !== 'free'; $('#skip').textContent = id === 'free' ? w.toStart : w.skip; $('#view').hidden = $('#names').hidden = !!S.exam;
  openPanel(S.run); openMap(id === 'free'); if (help === 'guide' && !S.run.st.road && !S.run.st.site) pathOf(id); W3.guide(null); el.focus?.();
}
