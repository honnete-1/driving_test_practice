// Screens, controls, cameras and the main loop.
{
  const $ = q => document.querySelector(q), T = window.THREE, el = $('#gl');
  let save = { lang: 'en', auto: false, help: 'show', best: {}, sound: true };
  try { Object.assign(save, JSON.parse(localStorage.getItem('kigali-drive') || '{}')); } catch { /* storage can be off */ }
  const keep = () => { try { localStorage.setItem('kigali-drive', JSON.stringify(save)); } catch { /* fine */ } };
  let w = WORDS[save.lang];
  let ren = null;
  try { ren = new T.WebGLRenderer({ canvas: el, antialias: true, powerPreference: 'high-performance' }); } catch { /* shown below */ }
  if (!ren) { $('#load').textContent = w.noGl; throw new Error('no webgl'); }
  ren.shadowMap.enabled = true; ren.shadowMap.type = T.PCFSoftShadowMap; ren.toneMapping = T.ACESFilmicToneMapping; ren.toneMappingExposure = 0.92; ren.autoClear = false;
  const W3 = makeWorld(T), cam = new T.PerspectiveCamera(60, 1, 0.06, 1700), calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
  let ratio = Math.min(devicePixelRatio || 1, 1.75), VW = 1, VH = 1;
  let small = false; const fit = () => { VW = innerWidth; small = document.body.classList.contains('home') && VW <= 900; VH = small ? Math.floor(innerHeight * 0.36) : innerHeight; el.style.height = small ? VH + 'px' : ''; ren.setPixelRatio(ratio); ren.setSize(VW, VH, false); cam.aspect = VW / VH; };
  addEventListener('resize', fit); fit();

  // Mirrors: each is a small backwards camera, flipped like real glass
  const flipScene = new T.Scene(), flipCam = new T.OrthographicCamera(-1, 1, 1, -1, 0, 2), flipG = new T.PlaneGeometry(2, 2);
  { const u = flipG.attributes.uv; for (let i = 0; i < u.count; i++) u.setX(i, 1 - u.getX(i)); }
  const flipM = new T.MeshBasicMaterial({ toneMapped: false, depthTest: false, fog: false }), flipQ = new T.Mesh(flipG, flipM); flipQ.position.z = -1; flipScene.add(flipQ);
  const mirrors = [['#mL', 1.98, 1.05, -1.02, 0.2, 34], ['#mC', 1.3, 1.36, 0, 0, 24], ['#mR', 1.98, 1.05, 1.02, -0.2, 34]].map(([id, x, y, z, yaw, fov]) => ({ el: $(id), x, y, z, yaw, cam: new T.PerspectiveCamera(fov, 2, 0.1, 500), rt: new T.WebGLRenderTarget(384, 192, { type: T.HalfFloatType, samples: 2 }) }));
  let mi = 0;

  // State
  let run = null, exam = null, replay = null, mode = 'home', view = 'drive', paths = {}, clock = 0, look = { yaw: 0, pitch: 0, t: 0 }, shownPh = -1, coachKey = null, toastT = 0, trailS = -99;
  const input = { up: 0, down: 0, l: 0, r: 0, c: 0, f: 0, back: 0, gasP: null, brkP: null, cluP: null };

  // Sound
  let ac, eng, engG, lp;
  function wake() { if (ac || !save.sound) return; try { ac = new (window.AudioContext || window.webkitAudioContext)(); eng = ac.createOscillator(); const e2 = ac.createOscillator(); eng.type = 'sawtooth'; e2.type = 'triangle'; lp = ac.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 260; engG = ac.createGain(); engG.gain.value = 0; eng.connect(lp); e2.connect(lp); lp.connect(engG); engG.connect(ac.destination); eng.start(); e2.start(); eng.pair = e2; } catch { ac = null; } }
  function beep(f, d = 0.12, v = 0.07) { if (!ac || !save.sound) return; const o = ac.createOscillator(), g = ac.createGain(); o.frequency.value = f; g.gain.setValueAtTime(v, ac.currentTime); g.gain.exponentialRampToValueAtTime(0.0001, ac.currentTime + d); o.connect(g); g.connect(ac.destination); o.start(); o.stop(ac.currentTime + d); }
  function say(t) { const sy = window.speechSynthesis; if (!sy) return; try { sy.cancel(); if (!save.sound) return; const u = new SpeechSynthesisUtterance(t), v = sy.getVoices().find(q => q.lang.toLowerCase().startsWith(save.lang)); if (save.lang === 'rw' && !v) return; if (v) u.voice = v; u.lang = save.lang === 'rw' ? 'rw-RW' : 'en-GB'; u.rate = 0.98; sy.speak(u); } catch { /* captions still show */ } }

  // Text and home screen
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const seg = (name, opts, cur) => `<div class="seg" role="group" aria-label="${esc(w[name])}">${opts.map(([v, t]) => `<button data-${name}="${v}" aria-pressed="${v === cur}">${esc(t)}</button>`).join('')}</div>`;
  function home() {
    mode = 'home'; run = null; exam = null; replay = null; rings([]); W3.guide(null); document.body.className = 'home'; $('#card').hidden = true;
    document.documentElement.lang = save.lang; const k = save.auto ? 'a' : 'm';
    $('#home').innerHTML = `
      <div class="lang">${[['rw', 'Kinyarwanda'], ['en', 'English']].map(([v, t]) => `<button data-lang="${v}" aria-pressed="${v === save.lang}">${t}</button>`).join('')}</div>
      <h1>${esc(w.title)}</h1><p class="sub">${esc(w.sub)}</p>
      <div class="opts"><div><h2>${esc(w.gearbox)}</h2>${seg('gearbox', [['m', w.manual], ['a', w.auto]], k)}</div>
      <div><h2>${esc(w.help)}</h2>${seg('help', [['show', w.show], ['guide', w.guide], ['watch', w.watch]], save.help)}<p class="note">${esc(w[save.help + 'N'])}</p></div></div>
      <h2>${esc(w.lessons)}</h2><ol class="less">${ORDER.map(id => { const b = save.best[k + id], off = id === 'hill' && save.auto; return `<li><button data-go="${id}"><b>${esc(w.st[id])}</b><span>${esc(off ? w.notAuto : w.sd[id])}</span>${b !== undefined ? `<em class="${b >= 80 ? 'ok' : ''}">${b >= 80 ? '✓ ' : ''}${b}</em>` : ''}</button></li>`; }).join('')}</ol>
      <button class="exam" data-exam="1"><b>${esc(w.exam)}</b><span>${esc(w.examN)}</span></button>
      <h2>${esc(w.sites)}</h2><table><thead><tr><th>${esc(w.site)}</th><th>${esc(w.carq)}</th><th>${esc(w.price)}</th></tr></thead><tbody>${[['Busanza', '55,000'], ['Gahanga', '10,000'], ['Nyarugenge', '10,000'], ['Musanze', '10,000']].map(([a, b]) => `<tr><td>${a}</td><td>${esc(w.bothT)}</td><td>Rwf ${b}</td></tr>`).join('')}</tbody></table>
      <p class="note">${esc(w.busN)}</p><p class="note">${esc(w.sitesN)} <a href="https://support.irembo.gov.rw/en/support/solutions/articles/47001234811-how-to-register-for-the-definitive-driving-test" target="_blank" rel="noopener">Irembo</a></p>
      <details><summary>${esc(w.keys)}</summary><dl>${w.keyList.map(([a, b]) => `<div><dt>${esc(a)}</dt><dd>${esc(b)}</dd></div>`).join('')}</dl></details>
      <p class="note">${esc(w.sample)}</p>`;
    if (window.speechSynthesis) speechSynthesis.cancel();
  }
  $('#home').addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b) return; const d = b.dataset; wake();
    if (d.lang) { save.lang = d.lang; w = WORDS[save.lang]; hud(); } else if (d.gearbox) save.auto = d.gearbox === 'a'; else if (d.help) save.help = d.help;
    else if (d.go) return start(d.go, save.help); else if (d.exam) return papers();
    keep(); const y = $('#home').scrollTop, sel = d.lang ? `[data-lang="${d.lang}"]` : d.gearbox ? `[data-gearbox="${d.gearbox}"]` : `[data-help="${d.help}"]`; home(); $('#home').scrollTop = y; $('#home').querySelector(sel)?.focus();
  });

  // Dashboard text
  const GEARS = () => (save.auto ? ['P', 'R', 'N', 'D'] : ['R', 'N', '1', '2', '3']);
  function hud() {
    $('#gears').innerHTML = GEARS().map(g => `<button data-gear="${g}" id="g${g}">${g}</button>`).join('');
    for (const [id, k] of [['belt', 'belt'], ['engine', 'engine'], ['hand', 'hand'], ['left', 'left'], ['right', 'right'], ['back', 'back'], ['quit', 'quit']]) $('#' + id + ' span').textContent = w[k];
    for (const k of ['gas', 'brake', 'clutch']) $('#' + k + ' span').textContent = w[k];
    $('#clutch').hidden = save.auto; $('#rot').textContent = w.rotate; $('#kmh').textContent = w.kmh; viewName(); soundName();
  }
  const viewName = () => { document.body.dataset.v = view; $('#view span').textContent = `${w.view}: ${w.v[view]}`; }, soundName = () => { $('#sound span').textContent = `${w.sound}: ${save.sound ? w.on : w.offw}`; $('#sound').setAttribute('aria-pressed', save.sound); };

  // Start a lesson or an exam stage
  function pathOf(id) {
    const key = id + save.auto; if (paths[key]) return paths[key];
    const r = newRun(id, { auto: save.auto, demo: true }), out = r.st.phases.map(() => []); let n = 0;
    while (!r.done && n++ < 20000) { tick(r, 1 / 30); if (n % 3 === 0 && Math.abs(r.car.v) > 0.02) out[r.ph].push([r.car.x, r.car.y]); } return (paths[key] = out);
  }
  function start(id, help) {
    wake(); mode = 'drive'; replay = null; rings([]); run = newRun(id, { auto: save.auto, demo: help === 'show', belt: !!(exam && exam.i > 0) }); run.help = help;
    shownPh = -1; coachKey = null; trailS = -99; look = { yaw: 0, pitch: 0, t: 0 }; view = exam || id === 'road' || id === 'hill' ? 'drive' : help === 'show' ? 'chase' : 'drive'; chase.init = false;
    Object.assign(input, { up: 0, down: 0, l: 0, r: 0, c: 0, f: 0, back: 0, gasP: null, brkP: null, cluP: null });
    document.body.className = 'drive' + (exam ? ' examining' : '') + (help === 'show' ? ' demo' : '') + (save.auto ? ' auto' : ''); $('#card').hidden = true; $('#toast').className = ''; hud();
    $('#name').textContent = w.st[id]; $('#who').textContent = exam ? w.officer : w.teacher; $('#skip').hidden = help !== 'show'; $('#skip').textContent = w.skip; $('#view').hidden = !!exam;
    if (help === 'guide' && id !== 'road') pathOf(id); W3.guide(null); el.focus?.();
  }
  function card(html) { $('#card').hidden = false; $('#card').innerHTML = `<div class="in">${html}</div>`; $('#card').querySelector('button,input')?.focus(); if (engG) engG.gain.value = 0; }
  const listF = f => { const c = new Map(); f.forEach(q => c.set(q.k, (c.get(q.k) || 0) + 1)); return `<ul class="faults">${[...c].map(([k, n]) => `<li><span>${esc(w.f[k])}${n > 1 ? ` × ${n}` : ''}</span><b>−${COST[k] * n}</b></li>`).join('')}</ul>`; };
  function finish() {
    const r = run, sc = r.failed ? 0 : scoreOf(r.faults); mode = 'done'; if (window.speechSynthesis) speechSynthesis.cancel();
    if (exam) { exam.stages[exam.i] = { id: r.id, faults: r.faults, failed: r.failed }; if (r.failed || exam.i >= exam.list.length - 1) return verdict(); exam.i++; return brief(); }
    if (r.help === 'show') return card(`<h2>${esc(w.st[r.id])}</h2><p>${esc(w.guideN)}</p><div class="row"><button class="main" data-a="guide">${esc(w.youTry)}</button><button data-a="show">${esc(w.again)}</button><button data-a="home">${esc(w.home)}</button></div>`);
    const k = (save.auto ? 'a' : 'm') + r.id; if (r.help === 'watch') { save.best[k] = Math.max(save.best[k] || 0, sc); keep(); }
    beep(sc >= 80 ? 660 : 220, 0.3); const nx = ORDER.filter(i => !(i === 'hill' && save.auto)), n = nx[nx.indexOf(r.id) + 1];
    card(`<h2>${esc(r.failed ? w.failT : w.done)}</h2><p class="score"><b>${sc}</b> ${esc(w.score)} · ${Math.round(r.t)} ${esc(w.secs)}</p>${r.faults.length ? `<h3>${esc(w.mistakes)}</h3>${listF(r.faults)}` : `<p>${esc(w.doneN)}</p>`}
      <div class="row">${n && sc >= 80 ? `<button class="main" data-a="next" data-n="${n}">${esc(w.next)}</button><button data-a="again">${esc(w.again)}</button>` : `<button class="main" data-a="again">${esc(w.again)}</button>`}${r.help === 'guide' ? `<button data-a="watch">${esc(w.watch)}</button>` : ''}<button data-a="replay">${esc(w.replay)}</button><button data-a="home">${esc(w.home)}</button></div>`);
  }
  // Exam day
  function papers(bad) {
    mode = 'done'; document.body.className = 'cardon';
    card(`<h2>${esc(w.papers)}</h2><p>${esc(bad ? w.noPapers : w.papersN)}</p><div class="papers">${['id', 'pass', 'prov', 'code'].map(k => `<label><input type="checkbox" id="p-${k}"> <span>${esc(w[k])}</span></label>`).join('')}</div><div class="row"><button class="main" data-a="papers">${esc(w.go)}</button><button data-a="home">${esc(w.home)}</button></div>`); say(bad ? w.noPapers : w.papers);
  }
  function brief() { document.body.className = 'cardon'; const id = exam.list[exam.i], first = exam.i === 0; card(`<h2>${esc(w.stage)} ${exam.i + 1} / ${exam.list.length}: ${esc(w.st[id])}</h2>${first ? `<p>${esc(w.off1)}</p>` : ''}<p>${esc(w.offS[id])}</p>${first ? `<p>${esc(w.off2)}</p>` : ''}<div class="row"><button class="main" data-a="stage">${esc(w.begin)}</button><button data-a="home">${esc(w.quit)}</button></div>`); say((first ? w.off1 + ' ' : '') + w.offS[id] + (first ? ' ' + w.off2 : '')); }
  function verdict() {
    const all = exam.stages.flatMap(s => s.faults), failed = exam.stages.some(s => s.failed), sc = failed ? 0 : scoreOf(all), ok = sc >= 80; beep(ok ? 660 : 220, 0.4); document.body.className = 'cardon';
    card(`<h2>${esc(ok ? w.pass1 : w.fail1)}</h2><p class="score"><b>${sc}</b> ${esc(w.score)}</p><p>${esc(w.passN)}</p>${exam.list.map((id, i) => { const s = exam.stages[i]; return `<section><h3>${s && !s.failed && !s.faults.length ? '✓ ' : ''}${esc(w.st[id])}${s ? '' : ` <small>${esc(w.notReached)}</small>`}</h3>${s && s.faults.length ? listF(s.faults) + `<button data-a="learn" data-n="${id}">${esc(w.learn)}</button>` : ''}</section>`; }).join('')}<div class="row"><button class="main" data-a="home">${esc(w.home)}</button></div>`); say(ok ? w.pass1 : w.fail1); exam.over = true;
  }
  $('#card').addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b) return; const a = b.dataset.a; wake();
    if (a === 'home') home(); else if (a === 'guide' || a === 'show' || a === 'watch') start(run.id, a); else if (a === 'again') start(run.id, run.help); else if (a === 'next') start(b.dataset.n, run.help);
    else if (a === 'learn') { exam = null; save.help = 'guide'; start(b.dataset.n, 'guide'); }
    else if (a === 'papers') { const c = k => $('#p-' + k).checked; if (!(c('id') && c('prov') && c('code'))) return papers(true); exam = { i: 0, list: ORDER.filter(i => !(i === 'hill' && save.auto)), stages: [] }; brief(); }
    else if (a === 'stage') start(exam.list[exam.i], 'watch');
    else if (a === 'replay') { replay = { i: 0 }; mode = 'replay'; view = 'top'; $('#card').hidden = true; document.body.className = 'replay'; $('#skip').hidden = false; $('#skip').textContent = w.stopReplay; W3.guide(run.rec.map(q => [q[0], q[1]])); rings(run.faults); }
  });
  const ringG = new T.Group(); W3.scene.add(ringG);
  function rings(f) { ringG.clear(); f.forEach(q => { const m = new T.Mesh(new T.TorusGeometry(1.1, 0.13, 8, 28), new T.MeshBasicMaterial({ color: 0xe02b20 })); m.rotation.x = Math.PI / 2; m.position.set(q.x + 1.2, 1.9, -q.y); ringG.add(m); }); }
  function toast(t, bad) { const q = $('#toast'); q.textContent = t; q.className = 'on' + (bad ? ' bad' : ''); toastT = 3.2; if (bad) beep(190, 0.25, 0.1); }

  // Controls
  const live = () => mode === 'drive' && run && !run.demo;
  function act(k) {
    if (!live()) return; const s = run.car, a = save.auto;
    if (k === 'belt') { s.belt = !s.belt; beep(900, 0.05); }
    if (k === 'hand') { s.hb = !s.hb; beep(300, 0.06); }
    if (k === 'left' || k === 'right') { const v = k === 'left' ? 1 : -1; s.ind = s.ind === v ? 0 : v; }
    if (k === 'engine') { if (s.on) { s.on = false; s.we = 0; return; } if (a) { if (s.gear !== 'P' && s.gear !== 'N') return toast(w.needP); if (s.brk < 0.15) return toast(w.needBrake); } else if (s.gear !== 'N' && s.clu < 0.6) return toast(w.lurch); s.on = true; s.we = 95; beep(120, 0.35, 0.09); }
  }
  function shift(g) { if (!live() || !GEARS().includes(g)) return; const s = run.car; if (s.gear === g) return; if (save.auto) { if ((s.gear === 'P' || g === 'R' || g === 'P' || Math.abs(s.v) < 0.5 && g !== 'N') && s.brk < 0.12) return toast(w.needBrake); if (Math.abs(s.v) > 0.6 && g !== 'N') return toast(w.needBrake); } else if (g !== 'N' && s.clu < 0.55 && s.on) { beep(95, 0.35, 0.12); return toast(w.grind); } s.gear = g; beep(420, 0.04); }
  const VIEWS = ['drive', 'chase', 'top'], nextView = () => { if (exam || mode !== 'drive') return; view = VIEWS[(VIEWS.indexOf(view) + 1) % 3]; chase.init = false; viewName(); };
  const KEY = { ArrowUp: 'up', ArrowDown: 'down', ArrowLeft: 'l', ArrowRight: 'r', KeyC: 'c', KeyF: 'f', KeyZ: 'back' };
  addEventListener('keydown', e => {
    if (mode !== 'drive' || e.ctrlKey || e.metaKey || e.altKey) return; const c = e.code, onBtn = e.target.closest?.('button');
    if (KEY[c]) { input[KEY[c]] = 1; if (c === 'KeyC' || c === 'KeyF') input.cluP = null; e.preventDefault(); return; }
    if (e.repeat) return; if (c === 'Space') { e.preventDefault(); if (onBtn) onBtn.blur(); act('hand'); }
    if (c === 'KeyB') act('belt'); if (c === 'KeyE') act('engine'); if (c === 'KeyQ') act('left'); if (c === 'KeyW') act('right'); if (c === 'KeyV') nextView(); if (c === 'KeyX' && live()) input.mid = true;
    const g = { Digit1: '1', Digit2: '2', Digit3: '3', KeyN: 'N', KeyR: 'R', KeyP: 'P', KeyD: 'D' }[c]; if (g) shift(g);
  });
  addEventListener('keyup', e => { if (KEY[e.code]) input[KEY[e.code]] = 0; });
  addEventListener('blur', () => { for (const k of Object.values(KEY)) input[k] = 0; input.gasP = input.brkP = null; });
  $('#dock').addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; if (b.dataset.gear) shift(b.dataset.gear); else act(b.id); if (e.detail) b.blur(); });
  $('#quit').onclick = home; $('#view').onclick = nextView; $('#skip').onclick = () => { if (mode === 'replay') { mode = 'done'; replay = null; rings([]); W3.guide(null); finishAgain(); } else finish(); };
  const finishAgain = () => { document.body.className = 'cardon'; finish(); };
  $('#sound').onclick = () => { save.sound = !save.sound; keep(); wake(); soundName(); if (!save.sound && window.speechSynthesis) speechSynthesis.cancel(); };
  const pedal = (id, key, sticky) => { const p = $(id), set = e => { const b = p.getBoundingClientRect(); input[key] = clamp((e.clientY - b.top) / b.height * 1.25 - 0.08, 0, 1); }; p.addEventListener('pointerdown', e => { p.setPointerCapture(e.pointerId); set(e); e.preventDefault(); }); p.addEventListener('pointermove', e => { if (p.hasPointerCapture(e.pointerId)) set(e); }); const up = () => { if (!sticky) input[key] = null; }; p.addEventListener('pointerup', up); p.addEventListener('pointercancel', up); };
  pedal('#gas', 'gasP'); pedal('#brake', 'brkP'); pedal('#clutch', 'cluP', true);
  { const b = $('#back'); b.addEventListener('pointerdown', () => { input.back = 1; }); for (const k of ['pointerup', 'pointerleave', 'pointercancel']) b.addEventListener(k, () => { input.back = 0; }); }
  { // steering wheel
    const p = $('#wheel'); let a0 = 0; const ang = e => { const b = p.getBoundingClientRect(); return Math.atan2(e.clientY - b.top - b.height / 2, e.clientX - b.left - b.width / 2); };
    p.addEventListener('pointerdown', e => { p.setPointerCapture(e.pointerId); a0 = ang(e); input.wheel = true; e.preventDefault(); });
    p.addEventListener('pointermove', e => { if (!p.hasPointerCapture(e.pointerId) || !live()) return; const a = ang(e); let d = a - a0; if (d > Math.PI) d -= 6.2832; if (d < -Math.PI) d += 6.2832; a0 = a; run.car.steer = clamp(run.car.steer - d / 2.9, -1, 1); });
    for (const k of ['pointerup', 'pointercancel']) p.addEventListener(k, () => { input.wheel = false; });
    let dx = null; el.addEventListener('pointerdown', e => { dx = [e.clientX, e.clientY]; el.setPointerCapture(e.pointerId); }); el.addEventListener('pointermove', e => { if (!dx) return; look.yaw = clamp(look.yaw + (e.clientX - dx[0]) * 0.005, -2.7, 2.7); look.pitch = clamp(look.pitch + (e.clientY - dx[1]) * 0.003, -0.5, 0.5); look.t = 1.6; dx = [e.clientX, e.clientY]; }); for (const k of ['pointerup', 'pointercancel']) el.addEventListener(k, () => { dx = null; });
  }
  function drive(dt) {
    const s = run.car, go = (v, t, r) => v + clamp(t - v, -r * dt, r * dt);
    s.thr = input.gasP !== null ? input.gasP : go(s.thr, input.up ? (run.st.road ? 0.75 : 0.45) : 0, input.up ? 1.3 : 5);
    s.brk = input.brkP !== null ? input.brkP : go(s.brk, input.down ? 0.55 : 0, input.down ? 2.2 : 5);
    if (!save.auto) { if (input.cluP !== null) s.clu = go(s.clu, input.cluP, 9); else if (input.c) s.clu = go(s.clu, 1, 8); else if (input.f) s.clu = go(s.clu, 0.58, 3); else s.clu = go(s.clu, 0, s.clu > 0.75 ? 2 : 0.42); }
    const st = input.l - input.r, sp = Math.abs(s.v);
    if (st) { input.mid = false; s.steer = clamp(s.steer + st * (sp > 4 ? 0.55 : 1.25) * dt, sp > 6 ? -0.55 : -1, sp > 6 ? 0.55 : 1); }
    else if (input.mid) { s.steer = go(s.steer, 0, 1.8); if (!s.steer) input.mid = false; }
    else if (!input.wheel && sp > 2.2) s.steer = go(s.steer, 0, Math.min(1, sp * 0.13));
  }

  // Cameras
  const chase = { p: new T.Vector3(), init: false }, a = new T.Vector3(), b = new T.Vector3();
  function camera(dt) {
    if (small !== (document.body.classList.contains('home') && VW <= 900)) fit();
    const c = W3.car; cam.up.set(0, 1, 0); cam.near = 0.06;
    if (mode === 'home' || mode === 'done' && !run) {
      const t = calm ? 0.6 : 0.6 + Math.sin(clock * 0.05) * 0.35, wide = VW > 900; cam.fov = 46; a.set(6 + Math.cos(t) * -30, 9.5, 12 + Math.sin(t) * 26); cam.position.copy(a); b.set(-3, 3.5, -8); cam.lookAt(b); el.style.visibility = 'visible'; if (wide) cam.setViewOffset(VW, VH, -VW * 0.23, 0, VW, VH); else cam.clearViewOffset();
    } else {
      cam.clearViewOffset(); c.updateMatrixWorld();
      if (view === 'drive') { const bk = input.back; if ((look.t -= dt) < 0) { look.yaw *= 0.92; look.pitch *= 0.92; } const y = bk ? Math.PI - 0.12 : look.yaw; cam.fov = VW > VH ? 66 : 82; a.set(bk ? 0.95 : 0.86, 1.28, bk ? -0.12 : -0.36); b.set(a.x + Math.cos(y) * 4, a.y - 0.42 + look.pitch * -4 + (bk ? 0.1 : 0), a.z - Math.sin(y) * 4); cam.position.copy(c.localToWorld(a)); cam.lookAt(c.localToWorld(b)); }
      else if (view === 'chase') { cam.fov = 58; a.set(-5.6, 3.1, 1.6); c.localToWorld(a); if (!chase.init) { chase.p.copy(a); chase.init = true; } chase.p.lerp(a, 1 - Math.exp(-3 * dt)); cam.position.copy(chase.p); b.set(1.6, 0.7, 0); cam.lookAt(c.localToWorld(b)); }
      else { const h = VW > VH ? 21 : 30; cam.fov = 48; b.set(1.2, 0, 0); c.localToWorld(b); cam.position.set(b.x, b.y + h, b.z + 0.5); cam.up.set(0, 0, -1); cam.lookAt(b); }
    }
    cam.updateProjectionMatrix();
  }

  function paint() {
    ren.setScissorTest(false); ren.setViewport(0, 0, VW, VH); ren.clear(); ren.render(W3.scene, cam);
    if (mode === 'drive' && view === 'drive') {
      const m = mirrors[mi++ % 3], c = W3.car; a.set(m.x, m.y, m.z); m.cam.position.copy(c.localToWorld(a)); b.set(m.x - 5, m.y - (m.yaw ? 0.75 : 0.35), m.z - Math.sin(m.yaw) * 5); m.cam.lookAt(c.localToWorld(b));
      const sh = ren.shadowMap.autoUpdate; ren.shadowMap.autoUpdate = false; const cv = W3.cabin.visible; if (!m.yaw) W3.cabin.visible = false; ren.setRenderTarget(m.rt); ren.clear(); ren.render(W3.scene, m.cam); ren.setRenderTarget(null); W3.cabin.visible = cv; ren.shadowMap.autoUpdate = sh;
      ren.setScissorTest(true); for (const q of mirrors) { const r = q.el.getBoundingClientRect(); if (r.width < 4) continue; ren.setViewport(r.left, VH - r.bottom, r.width, r.height); ren.setScissor(r.left, VH - r.bottom, r.width, r.height); flipM.map = q.rt.texture; ren.render(flipScene, flipCam); } ren.setScissorTest(false);
    }
  }

  let seen = 0;
  const CTL = { belt: '#belt', engine: '#engine', hand: '#hand', left: '#left', right: '#right', brake: '#brake', gas: '#gas', clutch: '#clutch', wheel: '#wheel' };
  const HINT = { belt: 'B', engine: 'E', hand: 'Space', left: 'Q', right: 'W', brake: '↓', gas: '↑', clutch: 'C', gP: 'P', gD: 'D', gR: 'R', g1: '1', g2: '2' };
  function show() {
    const s = run.car, r = run; $('#kph').textContent = Math.round(Math.abs(s.v) * 3.6); $('#rpm i').style.width = clamp(s.we / 450 * 100, 0, 100) + '%'; $('#rpm').classList.toggle('low', s.on && s.we < 62);
    $('#clock').textContent = Math.floor(r.t / 60) + ':' + String(Math.floor(r.t % 60)).padStart(2, '0'); $('#wheel svg').style.transform = `rotate(${-s.steer * 166}deg)`;
    for (const [k, v] of [['gas', s.thr], ['brake', s.brk], ['clutch', s.clu]]) $('#' + k + ' i').style.height = v * 100 + '%';
    for (const [k, v] of [['belt', s.belt], ['engine', s.on], ['hand', s.hb], ['left', s.ind === 1], ['right', s.ind === -1]]) { const q = $('#' + k); q.setAttribute('aria-pressed', !!v); }
    document.querySelectorAll('#gears button').forEach(q => q.setAttribute('aria-pressed', q.dataset.gear === s.gear));
    const p = r.st.phases[r.ph], told = r.help !== 'watch';
    if (r.ph !== shownPh) { shownPh = r.ph; seen = 0; if (told) { $('#say').textContent = w.ph[p.id]; say(w.ph[p.id]); if (r.help === 'guide' && !r.st.road) W3.guide(pathOf(r.id)[r.ph]); } else $('#say').textContent = r.ph === 0 ? (exam ? w.offS[r.id] : w.sd[r.id]) : ''; }
    if (told && r.st.road && Math.abs(r.s - trailS) > 2) { trailS = r.s; W3.guide(Array.from({ length: 22 }, (_, i) => { const q = at(ROUTE, Math.min(ROUTE.len, r.s + 5 + i * 1.3)); return [q.x, q.y]; })); }
    let key = '', ctl = ''; if (r.help === 'guide') [key, ctl] = coach(r); else if (r.help === 'show') { ctl = r.pause > 0 && p.steer ? 'wheel' : s.brk > 0.1 ? 'brake' : s.thr > 0.1 ? 'gas' : ''; key = ctl === 'wheel' ? (p.steer > 0 ? 'fullLeft' : 'fullRight') : ''; }
    const id = key + ctl; if (id !== coachKey) { coachKey = id; document.querySelectorAll('.lit').forEach(q => q.classList.remove('lit')); const sel = CTL[ctl] || (ctl ? '#' + ctl : ''); if (sel) $(sel)?.classList.add('lit'); const ks = ctl === 'wheel' ? (key === 'fullLeft' ? '←' : key === 'fullRight' ? '→' : 'X') : HINT[ctl]; $('#do').innerHTML = key ? `<b>${esc(w.co[key])}</b>${ks && !r.demo ? `<kbd>${ks}</kbd>` : ''}` : ''; $('#do').hidden = !key; }
    $('#tell').hidden = !$('#say').textContent && !key;
  }

  let last = performance.now(), acc = 0, slow = 0, frames = 0, fN = 0;
  const idle = newRun('parking', { auto: false }); idle.car.x = 2.2; idle.car.y = -15.2; idle.car.th = 0.32;
  function step(dt, draw = true) {
    clock += dt;
    if (mode === 'drive' && run) {
      if (!run.demo) drive(dt); acc = Math.min(acc + dt, 0.12);
      const had = run.faults.length; while (acc >= 1 / 60) { acc -= 1 / 60; tick(run, 1 / 60); }
      if (run.faults.length > had) { const f = run.faults.at(-1); if (!exam || f.k === 'crash' || f.k === 'ped') toast(w.f[f.k], true); if (exam && f.k === 'time') run.done = true; }
      show(); if (toastT > 0 && (toastT -= dt) <= 0) $('#toast').className = '';
      if (engG) { const s = run.car; engG.gain.setTargetAtTime(save.sound && s.on ? 0.03 + s.thr * 0.04 : 0, ac.currentTime, 0.05); eng.frequency.setTargetAtTime(18 + s.we * 0.32, ac.currentTime, 0.04); eng.pair.frequency.setTargetAtTime(36 + s.we * 0.64, ac.currentTime, 0.04); lp.frequency.value = 180 + s.we + s.thr * 500; }
      W3.sync(run, view, clock, !!exam); if (run.done || run.failed) { const r = run; mode = 'ending'; setTimeout(() => { if (mode === 'ending' && run === r) finish(); }, r.failed ? 1100 : 900); }
    } else if (mode === 'replay') { replay.i = replay.i + dt * 22; const q = run.rec[Math.floor(replay.i)]; if (!q) replay.i = 0; else W3.placeCar(q[0], q[1], q[2], q[3]); }
    else if (mode === 'home' || (mode === 'done' && !run)) { W3.sync(idle, 'chase', clock, false); view = 'drive'; }
    camera(dt); if (draw) paint();
  }
  function loop(now) {
    const dt = Math.min(0.1, (now - last) / 1000); last = now; if (!app.hold) step(dt);
    if (mode === 'drive' && !document.hidden) { slow += dt; if (++frames === 90) { const av = slow / 90; if (av > 0.03 && fN < 3) { fN++; if (fN === 1) ratio = Math.min(ratio, 1.1); else if (fN === 2) { ren.shadowMap.enabled = false; W3.sun.castShadow = false; } else ratio = 0.75; fit(); } slow = frames = 0; } }
    requestAnimationFrame(loop);
  }
  const app = window.app = { hold: false, step, start, act, shift, input, get run() { return run; }, get mode() { return mode; }, set view(v) { view = v; viewName(); }, get exam() { return exam; } };
  hud(); home(); $('#load').hidden = true; requestAnimationFrame(loop);
}
