// The home screen.
import { ORDER, TRAINING } from './sim/index.js';
import { keep, save, setLang, w } from './save.js';
import { $, S } from './state.js';
import { quiet, wake } from './sound.js';
import { W3, graphics, rings, setGraphics, setLight } from './view.js';
import { esc, hud } from './hud.js';
import { start } from './lesson.js';
import { AREAS } from './areas.js';
import { fetchRoads } from './roads.js';
import { papers } from './results.js';
import { openAbout } from './about.js';
import { openTour } from './tour.js';
import { openQuiz, progress } from './theory/screen.js';
import { openMock } from './theory/mock-screen.js';
import { MOCK } from './theory/mock.js';
import { journey, nextStep, TICKS } from './journey.js';
import { openStudy, partsDone } from './theory/study-screen.js';
import { TOPICS } from './theory/topics.js';
import { picture } from './theory/pictures.js';
import { CARS } from './world/models.js';
import { icon } from './icons.js';

const seg = (name, opts, cur) => `<div class="seg" role="group" aria-label="${esc(w[name])}">${opts.map(([v, t]) => `<button data-${name}="${v}" aria-pressed="${v === cur}">${esc(t)}</button>`).join('')}</div>`;
// The learner's road: what is done, and the next step as one big button
const STEP_N = s => s.of ? `${s.n} / ${s.of} ${w.road.steps[s.id][1]}` : w.road.steps[s.id][1];
function road() {
  const z = w.road, all = journey(save), next = nextStep(save);
  return `<h2>${esc(z.head)}</h2>${next ? `<button class="exam" data-step="${next.id}"><b>${esc(z.next)}: ${esc(z.steps[next.id][0])}</b><span>${esc(TICKS.includes(next.id) ? `${STEP_N(next)}. ${z.tick}` : STEP_N(next))}</span></button>` : `<p>${esc(z.all)}</p>`}
    <ol class="way">${all.map(s => `<li class="${s.done ? 'ok' : s === next || s.id === next?.id ? 'now' : ''}"><button data-step="${s.id}"${TICKS.includes(s.id) ? ` aria-pressed="${s.done}"` : ''}><i>${s.done ? '✓' : ''}</i><span><b>${esc(z.steps[s.id][0])}</b>${esc(STEP_N(s))}</span></button></li>`).join('')}</ol>`;
}
// Where a step of the road leads. Steps outside the app are only ticked
function step(id) {
  if (id === 'learn') { const t = Object.keys(TOPICS).find(k => progress(k)[0] < progress(k)[1]) || 'signs', [done, all] = partsDone(t); return done < all ? openStudy(t) : openQuiz(t); }
  if (id === 'mock') return openMock(); if (id === 'day') return papers(false, false);
  const k = save.auto ? 'a' : 'm'; return start(ORDER.find(i => !(save.auto && i === 'hill') && !(save.best[k + i] >= 80)) || 'road', save.help);
}
export function home() {
  S.mode = 'home'; S.run = null; S.exam = null; S.replay = null; rings([]); W3.guide(null); document.body.className = 'home'; $('#card').hidden = true;
  document.documentElement.lang = save.lang; const k = save.auto ? 'a' : 'm';
  $('#home').innerHTML = `
    <div class="lang">${[['rw', 'Kinyarwanda'], ['en', 'English']].map(([v, t]) => `<button data-lang="${v}" aria-pressed="${v === save.lang}">${t}</button>`).join('')}</div>
    <h1>${esc(w.title)}</h1><p class="sub">${esc(w.sub)}</p>
    ${road()}
    <h2>${esc(w.quiz.head)}</h2><ul class="topics">${Object.entries(TOPICS).map(([k, t]) => `<li>${picture(t.cover, save.lang)}<div><b>${esc(w.quiz.topics[k][0])}</b><button data-study="${k}" aria-label="${esc(w.study.titles[k][0])}">${esc(w.study.short)}<small>${partsDone(k).join(' / ')}</small></button><button data-quiz="${k}" aria-label="${esc(w.quiz.topics[k].join('. '))}">${esc(w.quiz.short)}<small>${progress(k).join(' / ')}</small></button></div></li>`).join('')}</ul>
    <button class="exam" data-mock="1"><b>${esc(w.mock.title)}</b><span>${esc(w.mock.about)}${save.mock.length ? `. ${esc(w.mock.last)}: ${save.mock.at(-1)} / ${MOCK.questions}` : ''}</span></button>
    <p class="note">${esc(w.quiz.unchecked)}</p>
    <div class="opts"><div><h2>${esc(w.car)}</h2>${seg('car', CARS.map(k => [k, w.cars[k]]), save.car)}<p class="note">${esc(w.carN)}</p><button class="know" data-know="1">${esc(w.know)}</button></div>
    <div><h2>${esc(w.gearbox)}</h2>${seg('gearbox', [['m', w.manual], ['a', w.auto]], k)}</div>
    <div><h2>${esc(w.help)}</h2>${seg('help', [['show', w.show], ['guide', w.guide], ['watch', w.watch]], save.help)}<p class="note">${esc(w[save.help + 'N'])}</p></div>
    <div><h2>${esc(w.time)}</h2>${seg('time', [['day', w.day], ['dusk', w.dusk], ['night', w.night]], save.time)}${save.time !== 'day' ? `<p class="note">${esc(w.duskN)}</p>` : ''}</div>
    <div><h2>${esc(w.weather)}</h2>${seg('weather', [['dry', w.dry], ['rain', w.rain]], save.rain ? 'rain' : 'dry')}${save.rain ? `<p class="note">${esc(w.rainN)}</p>` : ''}</div>
    <div><h2>${esc(w.traffic)}</h2>${seg('traffic', [['calm', w.calm], ['busy', w.busy]], save.busy ? 'busy' : 'calm')}</div>
    <div><h2>${esc(w.gfx)}</h2>${seg('gfx', [['low', w.low], ['medium', w.medium], ['high', w.high]], graphics())}<p class="note">${esc(w.gfxN)}</p></div></div>
    <h2>${esc(w.areaH)}</h2><div class="areas" role="group" aria-label="${esc(w.areaH)}">${Object.keys(AREAS).map(k => `<button data-area="${k}" aria-pressed="${k === save.area}"><b>${esc(w.areas[k][0])}</b><span>${esc(w.areas[k][1])}</span></button>`).join('')}</div><button class="exam" data-go="free"><b>${esc(w.here)}: ${esc(w.areas[save.area][0])}</b><span>${esc(w.hereN)}</span></button><p class="note">${esc(w.areaN)}</p>
    <h2>${esc(w.lessons)}</h2><ol class="less">${ORDER.map(id => { const b = save.best[k + id], off = id === 'hill' && save.auto; return `<li><button data-go="${id}"><b>${esc(w.st[id])}</b><span>${esc(off ? w.notAuto : id === 'road' ? `${w.sd[id]}: ${w.areas[save.area][0]}` : w.sd[id])}</span>${b !== undefined ? `<em class="${b >= 80 ? 'ok' : ''}">${b >= 80 ? '✓ ' : ''}${b}</em>` : ''}</button></li>`; }).join('')}</ol>
    <button class="exam" data-exam="1"><b>${esc(w.exam)}</b><span>${esc(w.examN)}</span></button>
    <h2>${esc(w.autoH)}</h2><p class="note">${esc(w.autoN)}</p><ol class="auto">${TRAINING.map(id => { const b = save.best[k + id], off = save.auto && (id === 'a-slope' || id === 'a-gear'); return `<li><button data-go="${id}"${off ? ' disabled' : ''}>${icon('k-' + id.slice(2))}<b>${esc(w.st[id])}</b><span>${esc(off ? w.autoSkip : w.sd[id])}</span>${b !== undefined ? `<em class="${b >= 80 ? 'ok' : ''}">${b}</em>` : ''}</button></li>`; }).join('')}</ol>
    <button class="exam plain" data-go="auto"><b>${esc(w.st.auto)}</b><span>${esc(w.sd.auto)}</span></button><button class="exam" data-exam="auto"><b>${esc(w.autoExam)}</b><span>${esc(w.autoExamN)}</span></button>
    <h2>${esc(w.sites)}</h2><table><thead><tr><th>${esc(w.site)}</th><th>${esc(w.carq)}</th><th>${esc(w.price)}</th></tr></thead><tbody>${[['Busanza', '55,000'], ['Gahanga', '10,000'], ['Nyarugenge', '10,000'], ['Musanze', '10,000']].map(([a, b]) => `<tr><td>${a}</td><td>${esc(w.bothT)}</td><td>Rwf ${b}</td></tr>`).join('')}</tbody></table>
    <p class="note">${esc(w.busN)}</p><p class="note">${esc(w.sitesN)} <a href="https://support.irembo.gov.rw/en/support/solutions/articles/47001234811-how-to-register-for-the-definitive-driving-test" target="_blank" rel="noopener">Irembo</a></p>
    <details><summary>${esc(w.keys)}</summary><dl>${w.keyList.map(([a, b]) => `<div><dt>${esc(a)}</dt><dd>${esc(b)}</dd></div>`).join('')}</dl></details>
    <p class="note">${esc(w.sample)}</p><p class="note">${esc(w.roadN)}</p>
    <details><summary>${esc(w.mapN)}: © OpenStreetMap contributors, Overture, Copernicus</summary><p class="note"><a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">© OpenStreetMap contributors</a>, ODbL. Buildings: <a href="https://overturemaps.org" target="_blank" rel="noopener">Overture Maps Foundation</a>, with data from OpenStreetMap contributors, Microsoft and Google Open Buildings, ODbL. Building heights: <a href="https://sites.research.google/gr/open-buildings/temporal/" target="_blank" rel="noopener">Google Open Buildings 2.5D Temporal</a>, <a href="https://creativecommons.org/licenses/by/4.0/" target="_blank" rel="noopener">CC BY 4.0</a>, changed by us into floors. Hills: produced using Copernicus WorldDEM-30 © DLR e.V. 2010-2014 and © Airbus Defence and Space GmbH 2014-2018 provided under COPERNICUS by the European Union and ESA; all rights reserved. The organisations in charge of the Copernicus programme by law or by delegation do not incur any liability for any use of the Copernicus WorldDEM-30.</p></details>
    <p class="foot"><button data-about="privacy">${esc(w.about.privacy)}</button><button data-about="credits">${esc(w.about.credits)}</button></p>`;
  quiet(); if (window.speechSynthesis) speechSynthesis.cancel();
}
$('#home').addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b) return; const d = b.dataset; wake();
  if (d.lang) { setLang(d.lang); hud(); } else if (d.gearbox) save.auto = d.gearbox === 'a'; else if (d.help) save.help = d.help; else if (d.car) { save.car = d.car; W3.setCar(d.car); } else if (d.area) { save.area = d.area; fetchRoads().catch(() => { /* asked again when the lesson starts */ }); } else if (d.know) return openTour(true); else if (d.time) { save.time = d.time; setLight(d.time, save.rain); } else if (d.weather) { save.rain = d.weather === 'rain'; setLight(save.time, save.rain); } else if (d.traffic) save.busy = d.traffic === 'busy'; else if (d.gfx) { save.gfx = d.gfx; setGraphics(d.gfx); }
  else if (d.go) return start(d.go, d.go === 'free' && save.help === 'show' ? 'guide' : save.help); else if (d.exam) return papers(false, d.exam === 'auto'); else if (d.quiz) return openQuiz(d.quiz); else if (d.study) return openStudy(d.study); else if (d.mock) return openMock(); else if (d.about) return openAbout(d.about); else if (d.step && !TICKS.includes(d.step)) return step(d.step); else if (d.step) save.ticks[d.step] = !save.ticks[d.step];
  keep(); const y = $('#home').scrollTop, sel = d.step ? `.way [data-step="${d.step}"]` : d.lang ? `[data-lang="${d.lang}"]` : d.gearbox ? `[data-gearbox="${d.gearbox}"]` : d.help ? `[data-help="${d.help}"]` : d.car ? `[data-car="${d.car}"]` : d.area ? `[data-area="${d.area}"]` : d.weather ? `[data-weather="${d.weather}"]` : d.traffic ? `[data-traffic="${d.traffic}"]` : d.time ? `[data-time="${d.time}"]` : `[data-gfx="${d.gfx}"]`; home(); $('#home').scrollTop = y; $('#home').querySelector(sel)?.focus();
});
