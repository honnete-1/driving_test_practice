// Makes review sheets on A4 paper: every theory question in both languages, with its picture, answers, reason and law article,
// and room for a driving instructor to mark it.
//   npm run print-questions      writes print/questions.html and print/questions.pdf
// The PDF needs Edge or Chrome on this computer. Without them, open the html file and print it.
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { pathToFileURL } from 'node:url';
import { WORDS } from '../src/strings.js';
import { LAWS } from '../src/theory/format.js';
import { picture } from '../src/theory/pictures.js';
import { ALL, TOPICS } from '../src/theory/topics.js';
import { LESSONS, TREATY, cardsOf } from '../src/theory/study.js';

const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const today = new Date(), day = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, '0')}-${String(today.getDate()).padStart(2, '0')}`;
const box = (rw, en) => `<span class="box"><i></i>${rw} <small>${en}</small></span>`;
const both = (rw, en) => `<p lang="rw">${rw}</p><p lang="en">${en}</p>`;

// REVIEW: all Kinyarwanda in this file
const open = [
  ['Umuvuduko ntarengwa w’imodoka bwite na moto, hanze y’insisiro', 'Highest speed for private cars and motorcycles outside built-up areas', '29(2)(a)', '80 km/h', '100 km/h'],
  ['Umuvuduko ntarengwa wa tagisi, hanze y’insisiro', 'Highest speed for taxis outside built-up areas', '29(2)(b)', '70 km/h', '75 km/h'],
  ['Umuvuduko ntarengwa w’imodoka bwite mu nsisiro', 'Highest speed for private cars in built-up areas', '29(3)(a)', '50 km/h', '60 km/h'],
  ['Intera yo guhagarara hino y’icyapa cyangwa y’amatara yo mu muhanda', 'Distance to keep from a road sign or traffic light when you stop', '33(2)(g)', '2 m', '20 m'],
  ['Intera yo guparika uvuye ku cyapa cy’ahagenewe imodoka zitwara abantu ku mafaranga', 'Distance to park from the sign of a place kept for paid transport of people', '33(3)(h)', '10 m', '50 m'],
  ['Umwanya hagati y’imodoka ebyiri ziparitse', 'Space between two parked cars', '33(3)(f), 32(7)', '1 m', '5 m mu nsisiro<br>20 m hanze yazo<br><small>5 m in built-up areas,<br>20 m outside</small>'],
  ['Isaha ibimenyetso by’amatara bitangira gusimbura ihoni nimugoroba', 'Hour in the evening from which light signals replace the horn', '47(3)', '18:00', '18:30']
];
const asks = [
  ['Iteka rya Perezida n° 85/01 ryo mu 2002 riracyakurikizwa nyuma y’itegeko ryo mu 2026?', 'Does Presidential Decree n° 85/01 of 2002 still apply after the 2026 law?'],
  ['Ukatira ibumoso agomba kureka imodoka ziturutse imbere ye zigatambuka (ingingo ya 25(3))?', 'Must a driver who turns left let cars coming towards them pass (article 25(3))?'],
  ['Baparika iburyo gusa, uretse mu muhanda w’icyerekezo kimwe (ingingo ya 32(1))?', 'Do you park only on the right, except on a one-way road (article 32(1))?'],
  ['Amatara kamenabihu y’imbere yemewe no mu muhanda ufunganye urimo amakoni menshi, nta gihu gihari (ingingo ya 43(5))?', 'Are front fog lights also allowed on a narrow road with many bends when there is no fog (article 43(5))?'],
  ['Ninde ugomba kwambara umukandara: umushoferi n’uwicaye imbere iburyo gusa, cyangwa n’abandi bicaye ku ntebe zifite imikandara (ingingo ya 47 bis)?', 'Who must wear a belt: only the driver and the front right passenger, or also others on seats with belts (article 47 bis)?']
];

const side = (q, l) => `<div lang="${l}"><h3>${esc(q[l].q)}</h3><ol>${q[l].answers.map((a, i) => `<li${i === q.correct ? ' class="right"' : ''}>${i === q.correct ? '<b>✓</b>' : ''}${esc(a)}</li>`).join('')}</ol><p class="why">${esc(q[l].reason)}</p></div>`;
const article = q => `${esc(LAWS[q.article.law].rw)}, ${WORDS.rw.quiz.article} <b>${q.article.n}</b> <small>${WORDS.en.quiz.article} ${q.article.n}</small>`;
const block = (q, n) => `<section class="q"><header><b class="n">${n}</b><span>${article(q)}</span><code>${q.id}</code></header>
  <div class="body${q.picture ? '' : ' nopic'}">${q.picture ? `<div class="pic">${picture(q.picture, 'rw')}</div>` : ''}${side(q, 'rw')}${side(q, 'en')}</div>
  <footer>${q.reviewedBy ? `<span class="done">✓ ${esc(q.reviewedBy)}</span>` : ''}${box('Ni byo', 'Correct')}${box('Hindura', 'Change')}${box('Kuramo', 'Remove')}${q.picture ? box('Ishusho si yo', 'Picture is wrong') : ''}</footer><div class="line"></div></section>`;

let n = 0;
const topics = Object.entries(TOPICS).map(([k, t]) => {
  const from = n + 1, blocks = t.list.map(q => block(q, ++n)).join('\n');
  return `<article><h2>${esc(WORDS.rw.quiz.topics[k][0])} <small>${esc(WORDS.en.quiz.topics[k][0])}</small><span>${from}–${n}</span></h2>${blocks}</article>`;
}).join('\n');
// The study lesson, two cards beside each other
let m = 0; const cards = Object.keys(LESSONS).reduce((s, t) => s + cardsOf(t).length, 0);
const cardFrom = c => c.article ? `${WORDS.rw.quiz.article} <b>${c.article.n}</b>` : `<b>${c.sign}</b> · ${WORDS.rw.study.abroad} <small>${WORDS.en.study.abroad}</small>`;
const signCard = c => `<section class="q"><header><b class="n">${++m}</b><span>${cardFrom(c)}</span></header><div class="body card"><div class="pic">${picture(c.picture, 'rw')}</div><div>${['rw', 'en'].map(l => `<div lang="${l}"><h3>${esc(c[l].name)}</h3><p>${esc(c[l].text)}</p></div>`).join('')}</div></div>
  <footer>${c.reviewedBy ? `<span class="done">✓ ${esc(c.reviewedBy)}</span>` : ''}${box('Ni byo', 'Correct')}${box('Hindura', 'Change')}${box('Ishusho si yo', 'Picture is wrong')}</footer><div class="line"></div></section>`;
const lessons = Object.entries(LESSONS).map(([k, { parts }]) => `<article><h2>${esc(WORDS.rw.study.titles[k][0])} <small>${esc(WORDS.en.study.titles[k][0])}</small><span>${cardsOf(k).length}</span></h2><p class="why">${WORDS.rw.study.abroad} <small>${WORDS.en.study.abroad}</small>: ${esc(TREATY.rw)} <small>${esc(TREATY.en)}</small></p>${parts.map(p => `<h4>${esc(p.rw[0])} <small>${esc(p.en[0])}</small></h4><div class="two">${p.cards.map(signCard).join('')}</div>${p.tips.map(t => `<p class="tip"><b>${esc(t.rw)}</b> <small>${esc(t.en)} (${esc(LAWS[t.article.law].en)}, ${t.article.n})</small></p>`).join('')}`).join('')}</article>`).join('\n');
const field = (rw, en) => `<div class="field"><span>${rw} <small>${en}</small></span><i></i></div>`;

const html = `<!doctype html><html lang="rw"><head><meta charset="utf-8"><title>Ibibazo ${ALL.length} byo gusuzuma</title>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Overpass:wght@400;600;800&display=swap">
<style>
@page{size:A4;margin:9mm 12mm 12mm;@bottom-left{content:"Kigali driving practice · ${day}";font:8pt Overpass,Arial,sans-serif;color:#444}@bottom-right{content:counter(page) " / " counter(pages);font:8pt Overpass,Arial,sans-serif;color:#444}}
*{box-sizing:border-box;margin:0;padding:0}
body{font:9.2pt/1.32 Overpass,"Segoe UI",Arial,sans-serif;color:#111;-webkit-print-color-adjust:exact;print-color-adjust:exact}
small{color:#444;font-weight:400;font-size:.88em}
.page{break-after:page}
h1{font-size:23pt;line-height:1.1;margin-bottom:1mm}.sub{font-size:13pt;color:#444;margin-bottom:5mm}
.page h2{font-size:13pt;margin:5mm 0 1mm}
[lang=en]{color:#333}
.how{display:grid;grid-template-columns:1fr 1fr;gap:3mm 8mm;font-size:10.5pt}.how ol{padding-left:5mm}.how li{margin-bottom:1.6mm}
.warn{border:1.5pt solid #111;padding:3mm 4mm;margin:5mm 0;display:grid;grid-template-columns:1fr 1fr;gap:8mm;font-size:10.5pt}
.field{display:flex;align-items:flex-end;gap:3mm;margin-top:7mm;font-size:10.5pt}.field i{flex:1;border-bottom:.8pt solid #111}
table{width:100%;border-collapse:collapse}th,td{border:.6pt solid #777;padding:1.1mm 2mm;text-align:start;vertical-align:top}th{background:#eee;font-size:8.6pt}td.w{width:36mm}td.c{text-align:center;white-space:nowrap}
.ask{display:grid;grid-template-columns:1fr 50mm;gap:6mm;align-items:end;border-bottom:.6pt solid #777;padding:1.6mm 0}.ask i{border-bottom:.8pt solid #111;height:7mm}
.tight .sub{margin-bottom:2.5mm}.tight h2{margin:4mm 0 0}.tight td,.tight th{padding:.5mm 2mm}.tight td.w{width:32mm}.tight .ask i{height:4mm}.tight .ask{padding:1mm 0}
.lines i{display:block;border-bottom:.8pt solid #111;height:7mm}
article{break-before:page}article>h2{font-size:15pt;border-bottom:2pt solid #111;padding-bottom:1mm;margin-bottom:2.5mm;display:flex;gap:3mm;align-items:baseline}article>h2 span{margin-left:auto;font-size:11pt}
.q{break-inside:avoid;border:.8pt solid #555;border-radius:2mm;margin-bottom:2mm;overflow:hidden}
.q header{display:flex;gap:3mm;align-items:baseline;background:#eee;padding:1mm 2.5mm;font-size:8.2pt}.q header .n{font-size:12.5pt}.q header code{margin-left:auto;font:7.4pt Consolas,monospace;color:#444;white-space:nowrap}
.body{display:grid;grid-template-columns:27mm 1fr 1fr;gap:4mm;padding:1.4mm 2.5mm .6mm}.body.nopic{grid-template-columns:1fr 1fr}.pic svg{width:27mm;height:27mm;display:block}svg.above{border-radius:8%}
h3{font-size:9.6pt;line-height:1.22;margin-bottom:.6mm}ol{padding-left:5mm}.q ol{list-style:upper-alpha}li.right{font-weight:800}.q li b{margin-right:1mm}.q li{padding-left:.5mm}
.why{margin-top:.6mm;font-size:8.5pt;line-height:1.24}
.q footer{display:flex;gap:4mm;align-items:center;padding:.6mm 2.5mm 0;font-weight:600}.box{white-space:nowrap}.box i{display:inline-block;width:3.6mm;height:3.6mm;border:1pt solid #111;margin-right:1.3mm;vertical-align:-.5mm}.line{border-bottom:.6pt solid #111;height:5.5mm;margin:0 2.5mm 1.8mm}.done{font-weight:800}
.two{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:0 3mm}.body.card{grid-template-columns:20mm 1fr;gap:3mm}.card .pic svg{width:20mm;height:20mm}.card [lang=en]{margin-top:.8mm}h4{font-size:11.5pt;margin:3mm 0 1.5mm;break-after:avoid}.tip{font-size:9pt;margin:0 0 1.2mm}.two .q footer{justify-content:space-between;gap:1mm;font-size:7.6pt}
</style></head><body>
<div class="page"><h1>Ibibazo ${ALL.length} bya provisoire byo gusuzuma, n’amakarita ${cards} y’amasomo</h1><p class="sub">${ALL.length} provisoire questions to review, and ${cards} cards of the study lessons at the end</p>
<div class="how"><ol lang="rw"><li>Soma ikibazo, ibisubizo n’igisobanuro. Igisubizo cy’ukuri gifite <b>✓</b> kandi buri gihe ni A hano. Muri porogaramu ibisubizo birahindurirwa imyanya.</li><li>Shyira akamenyetso muri kamwe: <b>Ni byo</b>, <b>Hindura</b> cyangwa <b>Kuramo</b>.</li><li>Iyo uhisemo Hindura, andika ku murongo icyo guhindura.</li><li>Reba niba ishusho isa n’iyo mu muhanda nyakuri.</li><li>Reba n’Ikinyarwanda: niba ari ko mubivuga mu ishuri.</li></ol>
<ol lang="en"><li>Read the question, the answers and the reason. The right answer has a <b>✓</b> and is always A here. The app mixes the order.</li><li>Tick one box: <b>Correct</b>, <b>Change</b> or <b>Remove</b>.</li><li>If you tick Change, write on the line what to change.</li><li>Check that the picture looks like the real road.</li><li>Check the Kinyarwanda too: is it how you say it in class?</li></ol></div>
<div class="warn">${both('<b>Ibi ni ibibazo by’imyitozo twanditse ubwacu, si ibibazo by’ikizamini cya polisi.</b> Imodoka y’umunyeshuri ni iy’ubururu mu mashusho. Byiza ni ukubicapa mu mabara.', '<b>We wrote these practice questions ourselves. They are not the questions of the police test.</b> In the pictures the learner drives the blue car, so it is best to print in colour.')}</div>
<h2>Amategeko twakoresheje <small>The laws we used</small></h2>${Object.values(LAWS).map(l => `<p style="font-size:10.5pt">${esc(l.rw)} <small>${esc(l.en)}</small></p>`).join('')}
<h2>Uwasuzumye <small>Reviewed by</small></h2>
${field('Amazina', 'Name')}${field('Ishuri ryigisha gutwara', 'Driving school')}${field('Nimero y’uruhushya rwo kwigisha', 'Instructor licence number')}${field('Itariki', 'Date')}${field('Umukono', 'Signature')}
<p style="margin-top:9mm;font-size:10.5pt">Twemerewe kwandika izina ryawe nk’uwasuzumye ibibazo? <small>May we record your name as the reviewer of these questions?</small> &nbsp; ${box('Yego', 'Yes')} &nbsp; ${box('Oya', 'No')}</p></div>
<div class="page tight"><h1>Ibyo tutaremeza</h1><p class="sub">What we are not sure about</p>
${both('Inyandiko z’iteka n° 85/01 twabonye ntizihuza kuri iyi mibare. Nta kibazo na kimwe kiyibaza. Andika umubare ukurikizwa ubu.', 'The texts of Decree n° 85/01 that we found do not agree on these numbers. No question asks for them. Please write the number that applies today.')}
<table style="margin-top:3mm"><tr><th>Icyo bireba <small>Subject</small></th><th>Ingingo ya <small>Article</small></th><th>Inyandiko imwe <small>One text</small></th><th>Indi <small>Another</small></th><th>Ubu ni <small>Today it is</small></th></tr>
${open.map(([rw, en, a, x, y]) => `<tr><td>${rw}<br><small>${en}</small></td><td class="c">${a}</td><td class="c">${x}</td><td class="c">${y}</td><td class="w"></td></tr>`).join('')}</table>
<h2>Ibindi tubaza <small>Other things we ask</small></h2>${asks.map(([rw, en]) => `<div class="ask"><div>${rw}<br><small>${en}</small></div><i></i></div>`).join('')}
<h2>Ni iki kibura muri ibi bibazo? <small>Which subjects are missing?</small></h2><div class="lines"><i></i></div></div>
${topics}
${lessons}
</body></html>`;

fs.mkdirSync('print', { recursive: true });
const page = path.resolve('print/questions.html'), pdf = path.resolve('print/questions.pdf'); fs.writeFileSync(page, html);
const browser = [process.env.BROWSER_PATH, 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe', 'C:/Program Files/Microsoft/Edge/Application/msedge.exe', 'C:/Program Files/Google/Chrome/Application/chrome.exe',
  '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', '/usr/bin/google-chrome', '/usr/bin/chromium'].find(p => p && fs.existsSync(p));
if (!browser) { console.log(`Wrote print/questions.html with ${ALL.length} questions. No Edge or Chrome found: open that file and print it.`); process.exit(0); }
const own = fs.mkdtempSync(path.join(os.tmpdir(), 'print-questions-')); // its own profile, so an open browser is left alone
try { fs.rmSync(pdf, { force: true }); execFileSync(browser, ['--headless', '--disable-gpu', '--no-first-run', `--user-data-dir=${own}`, '--no-pdf-header-footer', `--print-to-pdf=${pdf}`, pathToFileURL(page).href], { stdio: 'ignore', timeout: 90000 }); }
finally { try { fs.rmSync(own, { recursive: true, force: true, maxRetries: 5, retryDelay: 300 }); } catch { /* the browser may still hold a file, the system clears it later */ } }
if (!fs.existsSync(pdf)) throw new Error('The browser did not write the PDF. Open print/questions.html and print it.');
const pages = (fs.readFileSync(pdf, 'latin1').match(/\/Type\s*\/Page\b/g) || []).length;
console.log(`Wrote print/questions.pdf: ${ALL.length} questions and ${cards} lesson cards on ${pages} pages, ${(fs.statSync(pdf).size / 1024).toFixed(0)} KB.`);
