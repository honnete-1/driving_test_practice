// The learner's road from the first lesson to the licence, and the next step on it. No drawing, also runs in Node.
// The learner ticks what happens outside the app: we cannot see it. The order follows docs/PRODUCT.md
import { ORDER } from './sim/stages.js';
import { MOCK, inRow } from './theory/mock.js';
import { ALL } from './theory/topics.js';
import { known } from './theory/round.js';

export const TICKS = ['prov', 'school', 'licence'];
export function journey(save) {
  const k = save.auto ? 'a' : 'm', drives = ORDER.filter(id => !(save.auto && id === 'hill')), good = drives.filter(id => save.best[k + id] >= 80).length, know = known(ALL, save.signs), row = Math.min(inRow(save.mock), MOCK.ready);
  return [
    { id: 'learn', done: know >= ALL.length * 0.8, n: know, of: ALL.length },
    { id: 'mock', done: row >= MOCK.ready, n: row, of: MOCK.ready },
    { id: 'prov', done: !!save.ticks.prov },
    { id: 'drive', done: good === drives.length, n: good, of: drives.length },
    { id: 'school', done: !!save.ticks.school },
    { id: 'day', done: !!save.passed },
    { id: 'licence', done: !!save.ticks.licence }];
}
// Somebody who has the provisional licence does not need the theory any more
export function nextStep(save) { const all = journey(save), from = save.ticks.licence ? all.length : save.ticks.prov ? 3 : 0; return all.slice(from).find(s => !s.done) || null; }
