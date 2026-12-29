// The mock theory exam: which questions come, and when it is passed. No drawing, also runs in Node.
// Questions, minutes and pass mark are those of the real test, from docs/TEST-RULES.md, sources 1 and 2. Three passes in a row is our own advice.
import { mix, right } from './round.js';
export const MOCK = { questions: 20, minutes: 20, pass: 12, ready: 3 };
export const draw = (list, rnd = Math.random) => mix(list, rnd).slice(0, MOCK.questions).map(q => ({ q, order: mix([0, 1, 2, 3], rnd), chosen: null }));
export const points = round => round.filter(right).length;
export const passed = n => n >= MOCK.pass;
// past: the results of earlier mock exams, oldest first. How many of the last ones were passed in a row
export function inRow(past) { let n = 0; for (let i = past.length - 1; i >= 0 && passed(past[i]); i--) n++; return n; }
export const ready = past => inRow(past) >= MOCK.ready;
// The topics with mistakes, the weakest first: [topic, wrong answers]
export function weak(round) { const c = {}; for (const r of round) if (!right(r)) c[r.q.topic] = (c[r.q.topic] || 0) + 1; return Object.entries(c).sort((a, b) => b[1] - a[1]); }
export const clock = s => `${Math.floor(Math.max(0, s) / 60)}:${String(Math.floor(Math.max(0, s) % 60)).padStart(2, '0')}`;
