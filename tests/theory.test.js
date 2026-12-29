// Checks every theory question and the way a practice round is chosen. No graphics needed.
import { LAWS, problems } from '../src/theory/format.js';
import { PICTURES } from '../src/theory/pictures.js';
import { ROUND, known, mix, pick, right } from '../src/theory/round.js';
import { ALL, TOPICS } from '../src/theory/topics.js';
import { LESSONS, TREATY, cardProblems, cardsOf } from '../src/theory/study.js';
const { signs: { list: SIGNS } } = TOPICS;
import { WORDS } from '../src/strings.js';
import { MOCK, clock, draw, inRow, passed, points, ready, weak } from '../src/theory/mock.js';
import { journey, nextStep } from '../src/journey.js';

const bad = [], check = (ok, what) => { console.log((ok ? 'ok   ' : 'FAIL ') + what); if (!ok) bad.push(what); };
let seed = 7; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
for (const q of ALL) { const p = problems(q, PICTURES); check(!p.length, `${q.id}: complete in both languages, with a source${p.length ? ' (' + p.join('; ') + ')' : ''}`); }
const CARDS = Object.keys(LESSONS).flatMap(cardsOf);
const all = l => ALL.flatMap(q => [q[l].q, ...q[l].answers, q[l].reason]);
check(TOPICS.speed.list.every(q => !/^29\((2\)\([ab]|3\)\(a)\)$/.test(q.article.n)), 'no question asks for a speed limit that the two copies of the decree disagree on');
check(ALL.every(q => !/^33\((2\)\(g|3\)\(h)\)$|^32\((1\)\(a\)|7\))$/.test(q.article.n)), 'no question asks for a parking distance that the texts of the decree disagree on');
check(new Set(ALL.map(q => q.id)).size === ALL.length && ['en', 'rw'].every(l => new Set(ALL.map(q => q[l].q + q.picture)).size === ALL.length), 'no question is there twice');
// An answer such as "60 km/h" is the same in both languages
check(all('en').every((t, i) => t !== all('rw')[i] || /^\d+ km\/h$/.test(t)), 'no text was left in English on the Kinyarwanda side');
check(Object.values(TOPICS).every(({ list }) => ['en', 'rw'].every(l => list.filter(q => q[l].answers.every((a, i) => i === q.correct || a.length < q[l].answers[q.correct].length)).length <= list.length / 2)), 'the longest answer is not usually the right one');
check(Object.values(PICTURES).every(p => p.alt.en && p.alt.rw && !/undefined|NaN/.test(p.svg)) && Object.keys(PICTURES).every(k => ALL.some(q => q.picture === k) || CARDS.some(c => c.picture === k)), 'every picture is used and is described in both languages');
check(['en', 'rw'].every(l => Object.entries(TOPICS).every(([k, t]) => WORDS[l].quiz.topics[k][0] && WORDS[l].quiz.topics[k][1].includes(String(t.list.length)) && PICTURES[t.cover] && t.list.every(q => q.topic === k))), 'the home screen names the right number of questions');
check(['en', 'rw'].every(l => Object.keys(WORDS.en.quiz).every(k => WORDS[l].quiz[k]) && Object.values(LAWS).every(a => a[l])), 'every word on the practice screen exists in both languages');
// The study lesson
for (const c of CARDS) { const p = cardProblems(c); check(!p.length, `${c.id}: complete in both languages, with a source${p.length ? ' (' + p.join('; ') + ')' : ''}`); }
const PARTS = Object.values(LESSONS).flatMap(l => l.parts), bits = l => [...PARTS.flatMap(p => [...p[l], ...p.tips.map(t => t[l])]), ...CARDS.flatMap(c => [c[l].name, c[l].text])];
check(new Set(CARDS.map(c => c.id)).size === CARDS.length && ['en', 'rw'].every(l => new Set(CARDS.map(c => c[l].name)).size === CARDS.length), 'no card of the lesson is there twice');
check(bits('en').every((t, i) => t && bits('rw')[i] && (t !== bits('rw')[i])), 'the lesson is complete in Kinyarwanda and no English was left there');
check(PARTS.every(p => p.cards.length >= 3 && p.cards.length <= 9 && p.tips.length && p.tips.every(t => LAWS[t.article.law] && t.article.n)), 'every part of the lesson is short and its tips name an article');
check(['en', 'rw'].every(l => TREATY[l] && Object.keys(WORDS.en.study).every(k => WORDS[l].study[k]) && Object.entries(LESSONS).every(([k, s]) => PICTURES[s.cover] && WORDS[l].study.titles[k][1].includes(String(cardsOf(k).length)) && WORDS[l].study.titles[k][1].includes(String(s.parts.length)))), 'the home screen names the right number of signs and parts');
check(SIGNS.every(q => !q.picture || CARDS.some(c => c.picture === q.picture)), 'the lesson shows every sign that the questions ask about');
check([{ picture: 'nothing' }, { sign: 'A,1a' }, { article: undefined }, { article: undefined, sign: '12' }, { rw: { name: 'a' } }, { checkedOn: '' }, { reviewedBy: undefined }].every(x => cardProblems({ ...CARDS[0], ...x }).length > 0), 'the checker finds cards with a mistake in them');
// The checker must notice mistakes
const good = SIGNS[0], wrong = [{ picture: 'nothing' }, { correct: 4 }, { article: { law: 'x', n: '1' } }, { article: undefined }, { checkedOn: 'soon' }, { reviewedBy: undefined }, { rw: undefined }, { en: { ...good.en, answers: ['a', 'a', 'b', 'c'] } }, { en: { ...good.en, answers: ['a', 'b', 'c'] } }];
check(wrong.every(w => problems({ ...good, ...w }, PICTURES).length > 0), 'the checker finds questions with a mistake in them');
// Rounds
const r = pick(SIGNS, {}, ROUND, rnd); check(r.length === ROUND && new Set(r.map(x => x.q.id)).size === ROUND && r.every(x => [...x.order].sort().join() === '0,1,2,3'), `a round has ${ROUND} different questions with all 4 answers`);
const seen = Object.fromEntries(SIGNS.map((q, i) => [q.id, i >= 3])), next = pick(SIGNS, seen, ROUND, rnd).map(x => x.q.id); check(SIGNS.slice(0, 3).every(q => next.includes(q.id)), 'missed questions come back in the next round');
const fresh = pick(SIGNS, Object.fromEntries(SIGNS.slice(0, 10).map(q => [q.id, true])), ROUND, rnd).map(x => x.q.id); check(SIGNS.slice(10).every(q => fresh.includes(q.id)), 'new questions come before those already known');
const places = [0, 0, 0, 0]; for (let i = 0; i < 4000; i++) places[mix([0, 1, 2, 3], rnd).indexOf(0)]++; check(places.every(n => n > 850 && n < 1150), 'the right answer is in each place equally often');
check(right({ q: good, chosen: good.correct }) && !right({ q: good, chosen: 3 }) && known(SIGNS, seen) === SIGNS.length - 3, 'answers are marked and counted correctly');
// The mock theory exam
const ex = draw(ALL, rnd); check(MOCK.questions === 20 && MOCK.minutes === 20 && MOCK.pass === 12 && ex.length === 20 && new Set(ex.map(x => x.q.id)).size === 20 && ex.every(x => x.chosen === null && [...x.order].sort().join() === '0,1,2,3'), 'the mock exam has 20 different questions, 20 minutes, and 12 to pass');
const drawn = new Set(); for (let i = 0; i < 200; i++) for (const x of draw(ALL, rnd)) drawn.add(x.q.id); check(drawn.size === ALL.length, 'every question can come in the mock exam');
ex.forEach((x, i) => { x.chosen = i < 12 ? x.q.correct : i < 16 ? (x.q.correct + 1) % 4 : null; }); check(points(ex) === 12 && passed(12) && !passed(11) && weak(ex).reduce((n, [, c]) => n + c, 0) === 8, 'wrong and open answers count as mistakes');
check(inRow([15, 11, 12, 20]) === 2 && !ready([15, 11, 12, 20]) && ready([11, 12, 13, 14]) && !ready([]) && inRow([20, 3]) === 0, 'three passes in a row make the learner ready');
check(clock(1200) === '20:00' && clock(61.9) === '1:01' && clock(-3) === '0:00', 'the clock is written well');
check(['en', 'rw'].every(l => Object.keys(WORDS.en.mock).every(k => WORDS[l].mock[k]) && WORDS[l].mock.about.includes('12') && WORDS[l].mock.rules.length === WORDS.en.mock.rules.length), 'every word of the mock exam exists in both languages');
// The learner's road
const learner = x => ({ auto: false, best: {}, signs: {}, mock: [], ticks: {}, passed: false, ...x }), know = Object.fromEntries(ALL.map(q => [q.id, true]));
check(nextStep(learner({})).id === 'learn' && nextStep(learner({ signs: know })).id === 'mock' && nextStep(learner({ signs: know, mock: [12, 13, 14] })).id === 'prov' && nextStep(learner({ ticks: { prov: true } })).id === 'drive' && nextStep(learner({ ticks: { licence: true } })) === null, 'the road names the right next step');
check(['en', 'rw'].every(l => journey(learner({})).every(s => WORDS[l].road.steps[s.id]?.every(Boolean))), 'every step of the road has words in both languages');
if (bad.length) { console.error('\nFAILED:\n- ' + bad.join('\n- ')); process.exit(1); }
console.log(`\nThe theory questions pass. ${ALL.filter(q => !q.reviewedBy).length} of ${ALL.length} are not yet reviewed by an instructor.`);
console.log(`The lesson has ${CARDS.length} cards. ${CARDS.filter(c => !c.reviewedBy).length} are not yet reviewed, and ${CARDS.filter(c => c.sign).length} of them are not confirmed for Rwanda.`);
