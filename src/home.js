// The home screen.
import { ORDER, TRAINING } from './sim/index.js';
import { keep, save, setLang, w } from './save.js';
import { $, S } from './state.js';
import { wake } from './sound.js';
import { W3, graphics, rings, setGraphics, setLight } from './view.js';
import { esc, hud } from './hud.js';
import { start } from './lesson.js';
import { AREAS } from './areas.js';
import { fetchRoads } from './roads.js';
import { papers } from './results.js';
import { openTour } from './tour.js';
import { openQuiz, progress } from './theory/screen.js';
import { openStudy, partsDone } from './theory/study-screen.js';
import { LESSONS } from './theory/study.js';
import { TOPICS } from './theory/topics.js';
import { picture } from './theory/pictures.js';
import { CARS } from './world/models.js';
import { icon } from './icons.js';

const seg = (name, opts, cur) => `<div class="seg" role="group" aria-label="${esc(w[name])}">${opts.map(([v, t]) => `<button data-${name}="${v}" aria-pressed="${v === cur}">${esc(t)}</button>`).join('')}</div>`;
export function home() {
  S.mode = 'home'; S.run = null; S.exam = null; S.replay = null; rings([]); W3.guide(null); document.body.className = 'home'; $('#card').hidden = true;
  document.documentElement.lang = save.lang; const k = save.auto ? 'a' : 'm';
  $('#home').innerHTML = `
    <div class="lang">${[['rw', 'Kinyarwanda'], ['en', 'English']].map(([v, t]) => `<button data-lang="${v}" aria-pressed="${v === save.lang}">${t}</button>`).join('')}</div>
    <h1>${esc(w.title)}</h1><p class="sub">${esc(w.sub)}</p>
    <h2>${esc(w.quiz.head)}</h2>${Object.entries(LESSONS).map(([k, t]) => `<button class="learn" data-study="${k}">${picture(t.cover, save.lang)}<span><b>${esc(w.study.titles[k][0])}</b>${esc(w.study.titles[k][1])}. ${esc(w.study.done)}: ${partsDone(k).join(' / ')}</span></button>`).join('')}${Object.entries(TOPICS).map(([k, t]) => `<button class="learn" data-quiz="${k}">${picture(t.cover, save.lang)}<span><b>${esc(w.quiz.topics[k][0])}</b>${esc(w.quiz.topics[k][1])}. ${esc(w.quiz.known)}: ${progress(k).join(' / ')}</span></button>`).join('')}<p class="note">${esc(w.quiz.unchecked)}</p>
    <div class="opts"><div><h2>${esc(w.car)}</h2>${seg('car', CARS.map(k => [k, w.cars[k]]), save.car)}<p class="note">${esc(w.carN)}</p><button class="know" data-know="1">${esc(w.know)}</button></div>
    <div><h2>${esc(w.gearbox)}</h2>${seg('gearbox', [['m', w.manual], ['a', w.auto]], k)}</div>
    <div><h2>${esc(w.help)}</h2>${seg('help', [['show', w.show], ['guide', w.guide], ['watch', w.watch]], save.help)}<p class="note">${esc(w[save.help + 'N'])}</p></div>
    <div><h2>${esc(w.time)}</h2>${seg('time', [['day', w.day], ['dusk', w.dusk]], save.time)}${save.time === 'dusk' ? `<p class="note">${esc(w.duskN)}</p>` : ''}</div>
    <div><h2>${esc(w.gfx)}</h2>${seg('gfx', [['low', w.low], ['medium', w.medium], ['high', w.high]], graphics())}<p class="note">${esc(w.gfxN)}</p></div></div>
    <h2>${esc(w.areaH)}</h2><div class="areas" role="group" aria-label="${esc(w.areaH)}">${Object.keys(AREAS).map(k => `<button data-area="${k}" aria-pressed="${k === save.area}"><b>${esc(w.areas[k][0])}</b><span>${esc(w.areas[k][1])}</span></button>`).join('')}</div><p class="note">${esc(w.areaN)}</p>
    <h2>${esc(w.lessons)}</h2><ol class="less">${ORDER.map(id => { const b = save.best[k + id], off = id === 'hill' && save.auto; return `<li><button data-go="${id}"><b>${esc(w.st[id])}</b><span>${esc(off ? w.notAuto : id === 'road' ? `${w.sd[id]}: ${w.areas[save.area][0]}` : w.sd[id])}</span>${b !== undefined ? `<em class="${b >= 80 ? 'ok' : ''}">${b >= 80 ? '✓ ' : ''}${b}</em>` : ''}</button></li>`; }).join('')}</ol>
    <button class="exam" data-exam="1"><b>${esc(w.exam)}</b><span>${esc(w.examN)}</span></button>
    <h2>${esc(w.autoH)}</h2><p class="note">${esc(w.autoN)}</p><ol class="auto">${TRAINING.map(id => { const b = save.best[k + id], off = save.auto && (id === 'a-slope' || id === 'a-gear'); return `<li><button data-go="${id}"${off ? ' disabled' : ''}>${icon('k-' + id.slice(2))}<b>${esc(w.st[id])}</b><span>${esc(off ? w.autoSkip : w.sd[id])}</span>${b !== undefined ? `<em class="${b >= 80 ? 'ok' : ''}">${b}</em>` : ''}</button></li>`; }).join('')}</ol>
    <button class="exam plain" data-go="auto"><b>${esc(w.st.auto)}</b><span>${esc(w.sd.auto)}</span></button><button class="exam" data-exam="auto"><b>${esc(w.autoExam)}</b><span>${esc(w.autoExamN)}</span></button>
    <h2>${esc(w.sites)}</h2><table><thead><tr><th>${esc(w.site)}</th><th>${esc(w.carq)}</th><th>${esc(w.price)}</th></tr></thead><tbody>${[['Busanza', '55,000'], ['Gahanga', '10,000'], ['Nyarugenge', '10,000'], ['Musanze', '10,000']].map(([a, b]) => `<tr><td>${a}</td><td>${esc(w.bothT)}</td><td>Rwf ${b}</td></tr>`).join('')}</tbody></table>
    <p class="note">${esc(w.busN)}</p><p class="note">${esc(w.sitesN)} <a href="https://support.irembo.gov.rw/en/support/solutions/articles/47001234811-how-to-register-for-the-definitive-driving-test" target="_blank" rel="noopener">Irembo</a></p>
    <details><summary>${esc(w.keys)}</summary><dl>${w.keyList.map(([a, b]) => `<div><dt>${esc(a)}</dt><dd>${esc(b)}</dd></div>`).join('')}</dl></details>
    <p class="note">${esc(w.sample)}</p><p class="note">${esc(w.roadN)}</p>
    <details><summary>${esc(w.mapN)}: © OpenStreetMap contributors, Overture, Copernicus</summary><p class="note"><a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">© OpenStreetMap contributors</a>, ODbL. Buildings: <a href="https://overturemaps.org" target="_blank" rel="noopener">Overture Maps Foundation</a>, with data from OpenStreetMap contributors, Microsoft and Google Open Buildings, ODbL. Building heights: <a href="https://sites.research.google/gr/open-buildings/temporal/" target="_blank" rel="noopener">Google Open Buildings 2.5D Temporal</a>, <a href="https://creativecommons.org/licenses/by/4.0/" target="_blank" rel="noopener">CC BY 4.0</a>, changed by us into floors. Hills: produced using Copernicus WorldDEM-30 © DLR e.V. 2010-2014 and © Airbus Defence and Space GmbH 2014-2018 provided under COPERNICUS by the European Union and ESA; all rights reserved. The organisations in charge of the Copernicus programme by law or by delegation do not incur any liability for any use of the Copernicus WorldDEM-30.</p></details>`;
  if (window.speechSynthesis) speechSynthesis.cancel();
}
$('#home').addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b) return; const d = b.dataset; wake();
  if (d.lang) { setLang(d.lang); hud(); } else if (d.gearbox) save.auto = d.gearbox === 'a'; else if (d.help) save.help = d.help; else if (d.car) { save.car = d.car; W3.setCar(d.car); } else if (d.area) { save.area = d.area; fetchRoads().catch(() => { /* asked again when the lesson starts */ }); } else if (d.know) return openTour(true); else if (d.time) { save.time = d.time; setLight(d.time); } else if (d.gfx) { save.gfx = d.gfx; setGraphics(d.gfx); }
  else if (d.go) return start(d.go, save.help); else if (d.exam) return papers(false, d.exam === 'auto'); else if (d.quiz) return openQuiz(d.quiz); else if (d.study) return openStudy(d.study);
  keep(); const y = $('#home').scrollTop, sel = d.lang ? `[data-lang="${d.lang}"]` : d.gearbox ? `[data-gearbox="${d.gearbox}"]` : d.help ? `[data-help="${d.help}"]` : d.car ? `[data-car="${d.car}"]` : d.area ? `[data-area="${d.area}"]` : d.time ? `[data-time="${d.time}"]` : `[data-gfx="${d.gfx}"]`; home(); $('#home').scrollTop = y; $('#home').querySelector(sel)?.focus();
});
