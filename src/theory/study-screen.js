// The study lesson on screen: one short part at a time. The learner can hide the words and guess each sign first.
import { keep, save, setLang, w } from '../save.js';
import { $, S } from '../state.js';
import { canRead, read, wake } from '../sound.js';
import { esc, hud } from '../hud.js';
import { card } from '../results.js';
import { LAWS } from './format.js';
import { picture } from './pictures.js';
import { openQuiz } from './screen.js';
import { LESSONS, TREATY } from './study.js';

let topic = 'signs', at = 0, hidden = false;
export const partsDone = t => [Math.min(save.study[t] || 0, LESSONS[t].parts.length), LESSONS[t].parts.length];
// Opens at the first part the learner has not finished, or at the start when all are done
export function openStudy(t) { topic = t; const [done, all] = partsDone(t); at = done < all ? done : 0; hidden = false; S.mode = 'done'; document.body.className = 'cardon'; draw(); }

const source = c => c.article ? `${w.quiz.article} ${c.article.n}` : `${w.study.sign} ${c.sign}`;
const words = c => { const t = c[save.lang]; return `<h3>${esc(t.name)}</h3><p>${esc(t.text)}</p><small>${esc(source(c))}</small>${c.sign && !c.reviewedBy ? `<em>${esc(w.study.abroad)}</em>` : ''}`; };
function draw() {
  const z = w.study, { parts } = LESSONS[topic], part = parts[at], [title, intro] = part[save.lang], last = at === parts.length - 1;
  const used = [...new Set([...part.cards, ...part.tips].filter(c => c.article).map(c => c.article.law))];
  card(`<div class="qlang">${[['rw', 'Kinyarwanda'], ['en', 'English']].map(([v, t]) => `<button data-sl="${v}" aria-pressed="${v === save.lang}">${t}</button>`).join('')}</div>
    <p class="qtop"><b>${esc(z.titles[topic][0])}</b> <span>${at + 1} / ${parts.length}</span>${part.cards.every(c => c.reviewedBy) ? '' : `<em>${esc(z.unchecked)}</em>`}</p>
    <label class="spart">${esc(z.part)} <select data-sp="1">${parts.map((p, i) => `<option value="${i}"${i === at ? ' selected' : ''}>${i + 1}. ${esc(p[save.lang][0])}</option>`).join('')}</select></label>
    <div class="study"><h2 tabindex="-1">${esc(title)}</h2><p>${esc(intro)}</p><button data-sh="1" aria-pressed="${hidden}">${esc(hidden ? z.show : z.hide)}</button>${canRead() ? ` <button data-sr="1">${esc(z.hear)}</button>` : ''}</div>
    <ul class="scards">${part.cards.map((c, i) => `<li>${picture(c.picture, save.lang)}<div>${hidden ? `<button data-sg="${i}">${esc(topic === 'signs' ? z.guess : z.think)}</button>` : words(c)}</div></li>`).join('')}</ul>
    <div class="stip"><h3>${esc(z.remember)}</h3>${part.tips.map(t => `<p>${esc(t[save.lang])} <small>${esc(source(t))}</small></p>`).join('')}</div>
    <p class="ssource"><small>${esc([...used.map(l => LAWS[l][save.lang]), ...(part.cards.some(c => c.sign) ? [TREATY[save.lang]] : [])].join('. '))}. ${esc(topic === 'signs' ? z.note : z.note2)}</small></p>
    <div class="row">${at ? `<button data-sn="-1">${esc(w.prev)}</button>` : ''}<button class="main" data-sn="1">${esc(last ? z.ask : z.next)}</button><button data-a="home">${esc(w.home)}</button></div>`);
  $('#card h2').focus({ preventScroll: true });
}
$('#card').addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b) return; const d = b.dataset;
  if (d.study) openStudy(d.study);
  else if (d.sl) { setLang(d.sl); keep(); document.documentElement.lang = save.lang; hud(); draw(); $(`#card [data-sl="${d.sl}"]`).focus({ preventScroll: true }); }
  else if (d.sh) { hidden = !hidden; draw(); $('#card [data-sh]').focus({ preventScroll: true }); }
  else if (d.sg) { const c = LESSONS[topic].parts[at].cards[Number(d.sg)], box = b.parentElement; box.innerHTML = words(c); const h = box.querySelector('h3'); h.tabIndex = -1; h.focus({ preventScroll: true }); }
  else if (d.sr) { const part = LESSONS[topic].parts[at], l = save.lang; read([...part[l], ...part.cards.flatMap(c => [c[l].name, c[l].text]), ...part.tips.map(t => t[l])].join('. ')); }
  else if (d.sn) {
    wake(); const { parts } = LESSONS[topic];
    if (d.sn === '-1') { at--; return draw(); }
    save.study[topic] = Math.max(save.study[topic] || 0, at + 1); keep();
    if (++at < parts.length) draw(); else openQuiz(topic);
  }
});
$('#card').addEventListener('change', e => { if (e.target.dataset.sp) { at = Number(e.target.value); draw(); } });
