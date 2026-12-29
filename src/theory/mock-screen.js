// The mock theory exam on screen: no hints, a clock, and the answers only at the end.
import { keep, save, setLang, w } from '../save.js';
import { $, S } from '../state.js';
import { beep, wake } from '../sound.js';
import { esc, hud } from '../hud.js';
import { card } from '../results.js';
import { picture } from './pictures.js';
import { right } from './round.js';
import { MOCK, clock, draw as choose, inRow, passed, points, ready, weak } from './mock.js';
import { ALL } from './topics.js';

let round = [], at = 0, ends = 0, timer = 0, state = '';
const langs = () => `<div class="qlang">${[['rw', 'Kinyarwanda'], ['en', 'English']].map(([v, t]) => `<button data-ml="${v}" aria-pressed="${v === save.lang}">${t}</button>`).join('')}</div>`;
const left = () => (ends - Date.now()) / 1000;
const stop = () => { clearInterval(timer); timer = 0; };
export function openMock() {
  stop(); state = 'intro'; S.mode = 'done'; document.body.className = 'cardon'; const z = w.mock, row = inRow(save.mock);
  card(`${langs()}<h2>${esc(z.title)}</h2><ul class="mrules">${z.rules.map(t => `<li>${esc(t)}</li>`).join('')}</ul><p>${esc(ready(save.mock) ? z.isReady : `${z.row}: ${row} / ${MOCK.ready}`)}</p><p><small>${esc(z.note)}</small></p>
    <div class="row"><button class="main" data-mb="1">${esc(z.begin)}</button><button data-a="home">${esc(w.home)}</button></div>`);
}
function begin() {
  round = choose(ALL); at = 0; state = 'run'; ends = Date.now() + MOCK.minutes * 60000; stop();
  timer = setInterval(() => { const t = $('#card .mtime'); if (state !== 'run' || !t) return stop(); if (left() <= 0) return finish(); t.textContent = clock(left()); t.classList.toggle('low', left() < 120); }, 500);
  show();
}
function show() {
  const r = round[at], t = r.q[save.lang], z = w.mock, open = round.filter(x => x.chosen === null).length;
  card(`${langs()}<p class="qtop"><b class="mtime" role="timer">${clock(left())}</b> <span>${at + 1} / ${round.length}</span></p>
    <div class="quiz mock${r.q.picture ? '' : ' nopic'}">${r.q.picture ? `<div class="qpic">${picture(r.q.picture, save.lang)}</div>` : ''}<div><h2 tabindex="-1">${esc(t.q)}</h2>
    <div class="qans">${r.order.map(i => `<button data-mc="${i}" aria-pressed="${i === r.chosen}">${esc(t.answers[i])}</button>`).join('')}</div></div></div>
    <div class="row">${at ? `<button data-mg="${at - 1}">${esc(w.prev)}</button>` : ''}${at < round.length - 1 ? `<button class="main" data-mg="${at + 1}">${esc(w.quiz.next)}</button>` : ''}<button data-me="1"${at === round.length - 1 ? ' class="main"' : ''}>${esc(open ? `${z.hand} (${z.open}: ${open})` : z.hand)}</button></div>
    <div class="mdots" role="group" aria-label="${esc(z.all)}">${round.map((x, i) => `<button data-mg="${i}" class="${x.chosen === null ? '' : 'on'}"${i === at ? ' aria-current="true"' : ''}>${i + 1}</button>`).join('')}</div>`);
  $('#card h2').focus({ preventScroll: true });
}
function sure() {
  const z = w.mock, open = round.filter(x => x.chosen === null).length; if (!open) return finish();
  state = 'sure'; card(`<h2>${esc(z.sure)}</h2><p>${esc(z.open)}: ${open}</p><div class="row"><button class="main" data-mg="${round.findIndex(x => x.chosen === null)}">${esc(z.go)}</button><button data-mf="1">${esc(z.hand)}</button></div>`);
}
function finish() {
  if (state === 'end') return; stop(); state = 'end'; const n = points(round);
  save.mock = [...save.mock, n].slice(-30); for (const r of round) if (r.chosen !== null) save.signs[r.q.id] = right(r); keep(); beep(passed(n) ? 660 : 220, 0.4); result();
}
function result() {
  const z = w.mock, n = points(round), ok = passed(n), bad = round.filter(r => !right(r));
  card(`${langs()}<h2>${esc(ok ? z.yes : z.no)}</h2><p class="score"><b>${n}</b> / ${round.length}</p><p>${esc(z.need)}</p><p>${esc(ready(save.mock) ? z.isReady : `${z.row}: ${inRow(save.mock)} / ${MOCK.ready}`)}</p>
    ${bad.length ? `<h3>${esc(z.weak)}</h3><div class="mweak">${weak(round).slice(0, 3).map(([k, c]) => `<button data-study="${k}">${esc(w.quiz.topics[k][0])}: ${c}</button>`).join('')}</div>
    <h3>${esc(z.right)}</h3><ul class="qmiss">${bad.map(({ q, chosen }) => `<li>${q.picture ? picture(q.picture, save.lang) : '<i></i>'}<div>${esc(q[save.lang].q)}${chosen === null ? '' : `<s>${esc(q[save.lang].answers[chosen])}</s>`}<b>${esc(q[save.lang].answers[q.correct])}</b><small>${esc(q[save.lang].reason)}</small></div></li>`).join('')}</ul>` : `<p>${esc(w.quiz.all)}</p>`}
    <p><small>${esc(z.note)}</small></p><div class="row"><button class="main" data-mb="1">${esc(z.again)}</button><button data-a="home">${esc(w.home)}</button></div>`);
}
$('#card').addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b) return; const d = b.dataset;
  if (d.mock) openMock();
  else if (d.ml) { setLang(d.ml); keep(); document.documentElement.lang = save.lang; hud(); if (state === 'intro') openMock(); else if (state === 'end') result(); else show(); }
  else if (d.mb) { wake(); begin(); }
  else if (d.mc) { round[at].chosen = Number(d.mc); show(); $(`#card [data-mc="${d.mc}"]`).focus({ preventScroll: true }); }
  else if (d.mg) { at = Number(d.mg); state = 'run'; show(); }
  else if (d.me) sure();
  else if (d.mf) finish();
});
