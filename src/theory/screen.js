// The practice screen for theory questions: one question at a time, the reason after each answer, then the score.
import { keep, save, setLang, w } from '../save.js';
import { $, S } from '../state.js';
import { beep, canRead, read, wake } from '../sound.js';
import { esc, hud } from '../hud.js';
import { card } from '../results.js';
import { LAWS } from './format.js';
import { picture } from './pictures.js';
import { known, pick, right } from './round.js';
import { LESSONS } from './study.js';
import { TOPICS } from './topics.js';

let round = [], at = 0, topic = 'signs';
export const progress = t => [known(TOPICS[t].list, save.signs), TOPICS[t].list.length];
export function openQuiz(t) { topic = t; S.mode = 'done'; document.body.className = 'cardon'; round = pick(TOPICS[t].list, save.signs); at = 0; draw(); }

const langs = () => `<div class="qlang">${[['rw', 'Kinyarwanda'], ['en', 'English']].map(([v, t]) => `<button data-ql="${v}" aria-pressed="${v === save.lang}">${t}</button>`).join('')}</div>`;
const source = q => `${LAWS[q.article.law][save.lang]}, ${w.quiz.article} ${q.article.n}`;
function draw() {
  if (at >= round.length) return score();
  const r = round[at], t = r.q[save.lang], z = w.quiz, open = r.chosen === null;
  card(`${langs()}<p class="qtop"><b>${esc(z.topics[topic][0])}</b> <span>${at + 1} / ${round.length}</span>${r.q.reviewedBy ? '' : `<em>${esc(z.unchecked)}</em>`}</p>
    <div class="quiz${r.q.picture ? '' : ' nopic'}">${r.q.picture ? `<div class="qpic">${picture(r.q.picture, save.lang)}</div>` : ''}<div><h2 tabindex="-1">${esc(t.q)}</h2>
    <div class="qans">${r.order.map(i => { const is = open ? '' : i === r.q.correct ? 'yes' : i === r.chosen ? 'no' : 'off'; return `<button data-qa="${i}" class="${is}" ${open ? '' : 'disabled'}>${is === 'yes' ? '✓ ' : is === 'no' ? '✕ ' : ''}${esc(t.answers[i])}</button>`; }).join('')}</div></div></div>
    <div class="qwhy" role="status">${open ? '' : `<h3>${esc(right(r) ? z.yes : z.no)}</h3><p>${esc(t.reason)}</p><p><small>${esc(source(r.q))}</small></p>`}</div>
    <div class="row">${canRead() ? `<button data-qh="1">${esc(w.study.hear)}</button>` : ''}${open ? '' : `<button class="main" data-qn="1">${esc(at + 1 < round.length ? z.next : z.end)}</button>`}<button data-a="home">${esc(w.home)}</button></div>`);
  if (open) $('#card h2').focus(); else { $('#card [data-qn]').focus({ preventScroll: true }); $('#card .row').scrollIntoView({ block: 'nearest' }); }
}
function score() {
  const z = w.quiz, missed = round.filter(r => !right(r)), [k, all] = progress(topic);
  card(`${langs()}<h2>${esc(z.topics[topic][0])}</h2><p class="score"><b>${round.length - missed.length}</b> / ${round.length}</p><p>${esc(z.known)}: ${k} / ${all}</p>
    ${missed.length ? `<h3>${esc(z.again)}</h3><ul class="qmiss">${missed.map(({ q }) => `<li>${q.picture ? picture(q.picture, save.lang) : '<i></i>'}<div>${esc(q[save.lang].q)}<b>${esc(q[save.lang].answers[q.correct])}</b></div></li>`).join('')}</ul>` : `<p>${esc(z.all)}</p>`}
    <p><small>${esc(z.note)}</small></p><div class="row"><button class="main" data-qm="1">${esc(z.more)}</button>${LESSONS[topic] ? `<button data-study="${topic}">${esc(w.study.open)}</button>` : ''}<button data-a="home">${esc(w.home)}</button></div>`);
}
$('#card').addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b) return; const d = b.dataset;
  if (d.ql) { setLang(d.ql); keep(); document.documentElement.lang = save.lang; hud(); draw(); $(`#card [data-ql="${d.ql}"]`).focus({ preventScroll: true }); }
  else if (d.qa) { const r = round[at]; if (r.chosen !== null) return; wake(); r.chosen = Number(d.qa); save.signs[r.q.id] = right(r); keep(); beep(right(r) ? 660 : 220, 0.2); draw(); }
  else if (d.qh) { const r = round[at], t = r.q[save.lang]; read(r.chosen === null ? [t.q, ...r.order.map(i => t.answers[i])].join('. ') : `${t.answers[r.q.correct]}. ${t.reason}`); }
  else if (d.qn) { at++; draw(); }
  else if (d.qm) openQuiz(topic);
});
