// Cards: lesson results, exam day papers, stages and the verdict.
import { COST, EXAM, KINDS, ORDER, TRAINING, scoreOf } from './sim/index.js';
import { keep, save, w } from './save.js';
import { $, S } from './state.js';
import { beep, quiet, say, wake } from './sound.js';
import { W3, rings } from './view.js';
import { esc } from './hud.js';
import { order } from './areas.js';
import { home } from './home.js';
import { start } from './lesson.js';
import { kindOf } from './panel.js';
import { openWaiting } from './waiting.js';

export function card(html) { $('#card').hidden = false; $('#card').innerHTML = `<div class="in">${html}</div>`; $('#card').querySelector('button,input')?.focus(); quiet(); }
const listF = f => { const c = new Map(); f.forEach(q => c.set(q.k, (c.get(q.k) || 0) + 1)); return `<ul class="faults">${[...c].map(([k, n]) => `<li><span>${esc(w.f[k])}${n > 1 ? ` × ${n}` : ''}</span><b>−${COST[k] * n}</b></li>`).join('')}</ul>`; };
// The whole automated course: mistakes under the stage where they were made
const listK = (f, learn) => KINDS.filter(k => f.some(q => kindOf(q.kind) === k)).map(k => `<section><h3>${esc(w.kinds[k][0])}</h3>${listF(f.filter(q => kindOf(q.kind) === k))}${learn ? `<button data-a="learn" data-n="a-${k}">${esc(w.learn)}</button>` : ''}</section>`).join('');
export function finish() {
  const r = S.run, sc = r.failed ? 0 : scoreOf(r.faults); S.mode = 'done'; if (window.speechSynthesis) speechSynthesis.cancel();
  if (S.exam) { S.exam.stages[S.exam.i] = { id: r.id, faults: r.faults, failed: r.failed }; if (r.failed || S.exam.i >= S.exam.list.length - 1 || S.exam.auto && sc < 80) return verdict(); S.exam.i++; return brief(); }
  if (r.help === 'show') return card(`<h2>${esc(w.st[r.id])}</h2><p>${esc(w.guideN)}</p><div class="row"><button class="main" data-a="guide">${esc(w.youTry)}</button><button data-a="show">${esc(w.again)}</button><button data-a="home">${esc(w.home)}</button></div>`);
  const k = (save.auto ? 'a' : 'm') + r.id; if (r.help === 'watch') { save.best[k] = Math.max(save.best[k] || 0, sc); keep(); }
  beep(sc >= 80 ? 660 : 220, 0.3); const nx = (r.st.site ? [...TRAINING, 'auto'] : ORDER).filter(i => !(save.auto && ['hill', 'a-slope', 'a-gear'].includes(i))), n = nx[nx.indexOf(r.id) + 1];
  card(`<h2>${esc(r.failed ? w.failT : w.done)}</h2><p class="score"><b>${sc}</b> ${esc(w.score)} · ${Math.round(r.t)} ${esc(w.secs)}</p>${r.faults.length ? `<h3>${esc(w.mistakes)}</h3>${r.id === 'auto' ? listK(r.faults) : listF(r.faults)}` : `<p>${esc(w.doneN)}</p>`}
    <div class="row">${n && sc >= 80 ? `<button class="main" data-a="next" data-n="${n}">${esc(w.next)}</button><button data-a="again">${esc(w.again)}</button>` : `<button class="main" data-a="again">${esc(w.again)}</button>`}${r.help === 'guide' ? `<button data-a="watch">${esc(w.watch)}</button>` : ''}<button data-a="replay">${esc(w.replay)}</button><button data-a="home">${esc(w.home)}</button></div>`);
}
export const finishAgain = () => { document.body.className = 'cardon'; finish(); };

// Exam day
let auto = false; // which exam the papers are for
export function papers(bad, sensors = auto) {
  auto = sensors;
  S.mode = 'done'; document.body.className = 'cardon';
  card(`<h2>${esc(w.papers)}</h2><p>${esc(bad ? w.noPapers : w.papersN)}</p><div class="papers">${['id', 'pass', 'prov', 'code'].map(k => `<label><input type="checkbox" id="p-${k}"> <span>${esc(w[k])}</span></label>`).join('')}</div><div class="row"><button class="main" data-a="papers">${esc(w.go)}</button><button data-a="home">${esc(w.home)}</button></div>`); say(bad ? w.noPapers : w.papers);
}
function brief() { document.body.className = 'cardon'; const id = S.exam.list[S.exam.i], first = S.exam.i === 0, off1 = S.exam.auto ? w.autoOff : w.off1; card(`<h2>${esc(w.stage)} ${S.exam.i + 1} / ${S.exam.list.length}: ${esc(w.st[id])}</h2>${first ? `<p>${esc(off1)}</p>` : ''}<p>${esc(order(w, id, save.area))}</p>${first ? `<p>${esc(w.off2)}</p>` : ''}<div class="row"><button class="main" data-a="stage">${esc(w.begin)}</button><button data-a="home">${esc(w.quit)}</button></div>`); say((first ? off1 + ' ' : '') + order(w, id, save.area) + (first ? ' ' + w.off2 : '')); }
function verdict() {
  const all = S.exam.stages.flatMap(s => s.faults), failed = S.exam.stages.some(s => s.failed), each = S.exam.stages.map(s => s.failed ? 0 : scoreOf(s.faults)), sc = failed ? 0 : S.exam.auto ? Math.min(...each) : scoreOf(all), ok = sc >= 80; // in the automated test, the course and the road each need 80
  if (ok) { save.passed = true; keep(); } beep(ok ? 660 : 220, 0.4); document.body.className = 'cardon';
  card(`<h2>${esc(ok ? w.pass1 : w.fail1)}</h2><p class="score"><b>${sc}</b> ${esc(w.score)}</p><p>${esc(w.passN)}</p>${S.exam.list.map((id, i) => { const s = S.exam.stages[i]; return `<section><h3>${s && !s.failed && !s.faults.length ? '✓ ' : ''}${esc(w.st[id])}${s && S.exam.auto ? `: ${each[i]}` : ''}${s ? '' : ` <small>${esc(w.notReached)}</small>`}</h3>${id === 'auto' && s ? listK(s.faults, true) : s && s.faults.length ? listF(s.faults) + `<button data-a="learn" data-n="${id}">${esc(w.learn)}</button>` : ''}</section>`; }).join('')}<div class="row"><button class="main" data-a="home">${esc(w.home)}</button></div>`); say(ok ? w.pass1 : w.fail1); S.exam.over = true;
}
$('#card').addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b) return; const a = b.dataset.a; wake();
  if (a === 'home') home(); else if (a === 'guide' || a === 'show' || a === 'watch') start(S.run.id, a); else if (a === 'again') start(S.run.id, S.run.help); else if (a === 'next') start(b.dataset.n, S.run.help);
  else if (a === 'learn') { S.exam = null; save.help = 'guide'; start(b.dataset.n, 'guide'); }
  else if (a === 'papers') { const c = k => $('#p-' + k).checked; if (!(c('id') && c('prov') && c('code'))) return papers(true); S.exam = { i: 0, auto, list: auto ? ['auto', 'road'] : EXAM.filter(i => !(i === 'hill' && save.auto)), stages: [] }; openWaiting(() => { S.mode = 'done'; brief(); }); }
  else if (a === 'stage') start(S.exam.list[S.exam.i], 'watch');
  else if (a === 'replay') { S.replay = { i: 0 }; S.mode = 'replay'; S.view = 'top'; $('#card').hidden = true; document.body.className = 'replay'; $('#skip').hidden = false; $('#skip').textContent = w.stopReplay; W3.guide(S.run.rec.map(q => [q[0], q[1]])); rings(S.run.faults); }
});
