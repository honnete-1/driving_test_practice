// Chooses the questions of one practice round. No drawing, also runs in Node.
export const ROUND = 10;
export function mix(list, rnd = Math.random) { const a = [...list]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }
// Missed questions come back first, then new ones, then those the learner already knows. 'seen' is { id: true or false }
export function pick(list, seen, n = ROUND, rnd = Math.random) {
  const rank = q => seen[q.id] === false ? 0 : seen[q.id] === undefined ? 1 : 2;
  return mix(mix(list, rnd).sort((a, b) => rank(a) - rank(b)).slice(0, n), rnd).map(q => ({ q, order: mix([0, 1, 2, 3], rnd), chosen: null }));
}
export const right = r => r.chosen === r.q.correct;
export const known = (list, seen) => list.filter(q => seen[q.id] === true).length;
