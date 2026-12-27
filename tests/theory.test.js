// Checks every theory question and the way a practice round is chosen. No graphics needed.
import { LAWS, problems } from '../src/theory/format.js';
import { PICTURES } from '../src/theory/pictures.js';
import { ROUND, known, mix, pick, right } from '../src/theory/round.js';
import { SIGNS } from '../src/theory/signs.js';
import { WORDS } from '../src/strings.js';

const bad = [], check = (ok, what) => { console.log((ok ? 'ok   ' : 'FAIL ') + what); if (!ok) bad.push(what); };
let seed = 7; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
for (const q of SIGNS) { const p = problems(q, PICTURES); check(!p.length, `${q.id}: complete in both languages, with a source${p.length ? ' (' + p.join('; ') + ')' : ''}`); }
const all = l => SIGNS.flatMap(q => [q[l].q, ...q[l].answers, q[l].reason]);
check(new Set(SIGNS.map(q => q.id)).size === SIGNS.length && ['en', 'rw'].every(l => new Set(SIGNS.map(q => q[l].q + q.picture)).size === SIGNS.length), 'no question is there twice');
check(all('en').every((t, i) => t !== all('rw')[i]), 'no text was left in English on the Kinyarwanda side');
check(SIGNS.filter(q => q.en.answers.every((a, i) => i === q.correct || a.length < q.en.answers[q.correct].length)).length <= SIGNS.length / 2, 'the longest answer is not usually the right one');
check(Object.values(PICTURES).every(p => p.alt.en && p.alt.rw && !/undefined|NaN/.test(p.svg)) && Object.keys(PICTURES).every(k => SIGNS.some(q => q.picture === k)), 'every picture is used and is described in both languages');
check(['en', 'rw'].every(l => WORDS[l].quiz.sub.includes(String(SIGNS.length))), 'the home screen names the right number of questions');
check(['en', 'rw'].every(l => Object.keys(WORDS.en.quiz).every(k => WORDS[l].quiz[k]) && Object.values(LAWS).every(a => a[l])), 'every word on the practice screen exists in both languages');
// The checker must notice mistakes
const good = SIGNS[0], wrong = [{ picture: 'nothing' }, { correct: 4 }, { article: { law: 'x', n: '1' } }, { article: undefined }, { checkedOn: 'soon' }, { reviewedBy: undefined }, { rw: undefined }, { en: { ...good.en, answers: ['a', 'a', 'b', 'c'] } }, { en: { ...good.en, answers: ['a', 'b', 'c'] } }];
check(wrong.every(w => problems({ ...good, ...w }, PICTURES).length > 0), 'the checker finds questions with a mistake in them');
// Rounds
const r = pick(SIGNS, {}, ROUND, rnd); check(r.length === ROUND && new Set(r.map(x => x.q.id)).size === ROUND && r.every(x => [...x.order].sort().join() === '0,1,2,3'), `a round has ${ROUND} different questions with all 4 answers`);
const seen = Object.fromEntries(SIGNS.map((q, i) => [q.id, i >= 3])), next = pick(SIGNS, seen, ROUND, rnd).map(x => x.q.id); check(SIGNS.slice(0, 3).every(q => next.includes(q.id)), 'missed questions come back in the next round');
const fresh = pick(SIGNS, Object.fromEntries(SIGNS.slice(0, 10).map(q => [q.id, true])), ROUND, rnd).map(x => x.q.id); check(SIGNS.slice(10).every(q => fresh.includes(q.id)), 'new questions come before those already known');
const places = [0, 0, 0, 0]; for (let i = 0; i < 4000; i++) places[mix([0, 1, 2, 3], rnd).indexOf(0)]++; check(places.every(n => n > 850 && n < 1150), 'the right answer is in each place equally often');
check(right({ q: good, chosen: good.correct }) && !right({ q: good, chosen: 3 }) && known(SIGNS, seen) === SIGNS.length - 3, 'answers are marked and counted correctly');
if (bad.length) { console.error('\nFAILED:\n- ' + bad.join('\n- ')); process.exit(1); }
console.log(`\nThe theory questions pass. ${SIGNS.filter(q => !q.reviewedBy).length} of ${SIGNS.length} are not yet reviewed by an instructor.`);
