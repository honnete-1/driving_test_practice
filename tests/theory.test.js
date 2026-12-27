// Checks every theory question and the way a practice round is chosen. No graphics needed.
import { LAWS, problems } from '../src/theory/format.js';
import { PICTURES } from '../src/theory/pictures.js';
import { ROUND, known, mix, pick, right } from '../src/theory/round.js';
import { ALL, TOPICS } from '../src/theory/topics.js';
const { signs: { list: SIGNS } } = TOPICS;
import { WORDS } from '../src/strings.js';

const bad = [], check = (ok, what) => { console.log((ok ? 'ok   ' : 'FAIL ') + what); if (!ok) bad.push(what); };
let seed = 7; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
for (const q of ALL) { const p = problems(q, PICTURES); check(!p.length, `${q.id}: complete in both languages, with a source${p.length ? ' (' + p.join('; ') + ')' : ''}`); }
const all = l => ALL.flatMap(q => [q[l].q, ...q[l].answers, q[l].reason]);
check(TOPICS.speed.list.every(q => !/^29\((2\)\([ab]|3\)\(a)\)$/.test(q.article.n)), 'no question asks for a speed limit that the two copies of the decree disagree on');
check(ALL.every(q => !/^33\((2\)\(g|3\)\(h)\)$|^32\((1\)\(a\)|7\))$/.test(q.article.n)), 'no question asks for a parking distance that the texts of the decree disagree on');
check(new Set(ALL.map(q => q.id)).size === ALL.length && ['en', 'rw'].every(l => new Set(ALL.map(q => q[l].q + q.picture)).size === ALL.length), 'no question is there twice');
// An answer such as "60 km/h" is the same in both languages
check(all('en').every((t, i) => t !== all('rw')[i] || /^\d+ km\/h$/.test(t)), 'no text was left in English on the Kinyarwanda side');
check(Object.values(TOPICS).every(({ list }) => ['en', 'rw'].every(l => list.filter(q => q[l].answers.every((a, i) => i === q.correct || a.length < q[l].answers[q.correct].length)).length <= list.length / 2)), 'the longest answer is not usually the right one');
check(Object.values(PICTURES).every(p => p.alt.en && p.alt.rw && !/undefined|NaN/.test(p.svg)) && Object.keys(PICTURES).every(k => ALL.some(q => q.picture === k)), 'every picture is used and is described in both languages');
check(['en', 'rw'].every(l => Object.entries(TOPICS).every(([k, t]) => WORDS[l].quiz.topics[k][0] && WORDS[l].quiz.topics[k][1].includes(String(t.list.length)) && PICTURES[t.cover] && t.list.every(q => q.topic === k))), 'the home screen names the right number of questions');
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
console.log(`\nThe theory questions pass. ${ALL.filter(q => !q.reviewedBy).length} of ${ALL.length} are not yet reviewed by an instructor.`);
