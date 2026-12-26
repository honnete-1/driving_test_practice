// Car physics, yard layout and stages. No drawing here, so it can be tested alone.
// Plan coordinates in metres: x east, y north. The car's position is its rear axle.
const CAR = { L: 2.5, front: 3.3, rear: -0.75, half: 0.85, mass: 1050, wheel: 0.29, maxSteer: 0.61 };
const RATIO = { R: -14, N: 0, 1: 14.5, 2: 8, 3: 5.3 };
const G = 9.81, clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const smooth = (a, b, v) => { v = clamp((v - a) / (b - a), 0, 1); return v * v * (3 - 2 * v); };

// Hill used for the démarrage stage
const HILL = { y0: 16, y1: 21, a: -14, b: 4, c: 10, d: 26, h: 2.2 };
function hillAt(x) {
  if (x < HILL.a || x > HILL.d) return 0;
  const up = clamp((x - HILL.a) / (HILL.b - HILL.a), 0, 1), dn = clamp((HILL.d - x) / (HILL.d - HILL.c), 0, 1);
  const p = Math.min(up, dn);
  return HILL.h * (p < 0.08 ? p * p / 0.16 : p > 0.92 ? 1 - 0.04 - (1 - p) * (1 - p) / 0.16 + 0 : p - 0.04) / 0.96;
}
const groundAt = (x, y) => (y > HILL.y0 - 0.3 && y < HILL.y1 + 0.3 ? hillAt(x) : 0);

function newCar(p) {
  return { x: p.x, y: p.y, th: p.th || 0, v: 0, steer: 0, thr: 0, brk: 0, clu: 0, hb: true, gear: 'N', belt: false, on: false, we: 0, ind: 0, ev: [] };
}
const slopeOf = s => (groundAt(s.x + Math.cos(s.th) * CAR.L, s.y + Math.sin(s.th) * CAR.L) - groundAt(s.x, s.y)) / CAR.L;

function move(s, dt) {
  s.th += s.v * Math.tan(s.steer * CAR.maxSteer) / CAR.L * dt;
  s.x += s.v * Math.cos(s.th) * dt; s.y += s.v * Math.sin(s.th) * dt;
}
function physics(s, dt, auto) {
  const n = Math.max(1, Math.ceil(dt * 600)), h = dt / n, grav = -CAR.mass * G * slopeOf(s);
  for (let i = 0; i < n; i++) {
    let drive = 0;
    if (auto) {
      const dir = s.gear === 'D' ? 1 : s.gear === 'R' ? -1 : 0;
      if (s.on && dir) {
        const along = s.v * dir;
        drive = dir * (clamp((1.7 - along) * 900, 0, 1150) + s.thr * 3600 * clamp(1 - along / 28, 0, 1));
      }
      s.we = s.on ? 85 + s.thr * 160 + Math.abs(s.v) * 11 : 0;
    } else {
      const g = RATIO[s.gear] || 0, e = 1 - s.clu, cap = g ? 180 * Math.pow(e, 1.5) : 0;
      const tc = cap * Math.tanh((s.we - s.v / CAR.wheel * g) / 4);
      drive = tc * g / CAR.wheel;
      if (s.on) {
        const eng = 115 * s.thr * clamp(1 - (s.we / 620) ** 2, 0, 1) + clamp((88 - s.we) * 2, 0, 35 + 12) - 12 - s.we * 0.03;
        s.we += (eng - tc) / 0.25 * h;
        if (s.we < 42) { s.on = false; s.we = 0; s.ev.push('stall'); }
      } else s.we = 0;
    }
    const F = drive + grav;
    let stop = 130 + s.brk * 8500 + (s.hb ? 5200 : 0) + (auto && s.gear === 'P' ? 9000 : 0);
    if (Math.abs(s.v) < 0.015 && stop >= Math.abs(F)) { s.v = 0; continue; }
    const dirV = Math.abs(s.v) < 0.015 ? Math.sign(F) : Math.sign(s.v);
    const nv = s.v + (F - dirV * stop - 0.7 * s.v * Math.abs(s.v)) / CAR.mass * h;
    s.v = s.v * nv < 0 && stop >= Math.abs(F) ? 0 : nv;
  }
  move(s, dt);
}
// Point in the car's own frame: [forward, left]
function local(s, px, py) { const dx = px - s.x, dy = py - s.y, c = Math.cos(s.th), n = Math.sin(s.th); return [dx * c + dy * n, -dx * n + dy * c]; }
function hits(s, px, py, r) { const [f, l] = local(s, px, py); return f > CAR.rear - r && f < CAR.front + r && Math.abs(l) < CAR.half + r; }
function corners(s) {
  const c = Math.cos(s.th), n = Math.sin(s.th);
  return [[CAR.front, 1], [CAR.front, -1], [CAR.rear, 1], [CAR.rear, -1]].map(([f, k]) => [s.x + f * c - k * CAR.half * n, s.y + f * n + k * CAR.half * c]);
}

// Yard furniture
const R = CAR.L / Math.tan(CAR.maxSteer);
const BAY = { x0: 0, x1: 7.2, y0: -19.2, y1: -16.5 }, LANE_Y = -14.9;
const TBAY = { x0: 8, x1: 11, y0: 7.5, y1: 13.2 }, T_Y = 3.6;
const REV = { x0: -31, x1: -6, y: -4.5, w: 1.45 };
const POLES = {
  reverse: [], tcross: [[8, 7.5], [11, 7.5], [8, 10.3], [11, 10.3], [8, 13.2], [9.5, 13.2], [11, 13.2]],
  parking: [[0, -16.5], [7.2, -16.5], [0, -19.2], [7.2, -19.2], [1.8, -19.2], [3.6, -19.2], [5.4, -19.2]], hill: [], road: []
};
for (let x = REV.x0 + 1; x <= REV.x1; x += 3) POLES.reverse.push([x, REV.y + REV.w], [x, REV.y - REV.w]);

// Road loop. The learner drives anticlockwise in the outer lane (right-hand traffic).
const RB = { x: 62, y: 44, r: 10 };
function arc(cx, cy, r, a, b, out) { const n = Math.ceil(Math.abs(b - a) / 6); for (let i = 0; i <= n; i++) { const t = (a + (b - a) * i / n) * Math.PI / 180; out.push([cx + r * Math.cos(t), cy + r * Math.sin(t)]); } }
function line(p) { const out = [p[0]]; for (let i = 1; i < p.length; i++) { const [a, b] = [p[i - 1], p[i]], d = Math.hypot(b[0] - a[0], b[1] - a[1]), n = Math.max(1, Math.ceil(d / 1.5)); for (let k = 1; k <= n; k++) out.push([a[0] + (b[0] - a[0]) * k / n, a[1] + (b[1] - a[1]) * k / n]); } return out; }
function track(pts) { const p = line(pts), s = [0]; for (let i = 1; i < p.length; i++) s.push(s[i - 1] + Math.hypot(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1])); return { p, s, len: s.at(-1) }; }
function at(t, d) { d = clamp(d, 0, t.len); let i = Math.min(t.p.length - 2, Math.floor(d / t.len * (t.p.length - 1))); while (i > 0 && t.s[i] > d) i--; while (i < t.p.length - 2 && t.s[i + 1] < d) i++; const a = t.p[i], b = t.p[i + 1], k = (d - t.s[i]) / (t.s[i + 1] - t.s[i] || 1); return { x: a[0] + (b[0] - a[0]) * k, y: a[1] + (b[1] - a[1]) * k, th: Math.atan2(b[1] - a[1], b[0] - a[0]) }; }
const near = (t, x, y, from = 0, to = 1e9) => { let best = 1e9, s = 0; t.p.forEach((q, i) => { if (t.s[i] < from || t.s[i] > to) return; const d = Math.hypot(q[0] - x, q[1] - y); if (d < best) { best = d; s = t.s[i]; } }); return { s, d: best }; };
const ROUTE = (() => { const o = [[-10, -46]]; arc(54, -36, 10, -90, 0, o); arc(RB.x, RB.y, RB.r, -78, 168, o); arc(-54, 36, 10, 90, 180, o); arc(-54, -36, 10, 180, 270, o); o.push([-18, -46]); return track(o); })();
const ONCOMING = (() => { const o = []; arc(RB.x, RB.y, RB.r, 192, 258, o); arc(54, -36, 6, 0, -90, o); arc(-54, -36, 6, 270, 180, o); arc(-54, 36, 6, 180, 90, o); o.push([51, 42]); return track(o); })();
const CROSSER = (() => { const o = [[8, 42]]; arc(RB.x, RB.y, RB.r, 192, 348, o); o.push([112, 42]); return track(o); })();
const MARK = { zebra: near(ROUTE, 64, -4).s - 3, give: near(ROUTE, 64, 29).s, stop: near(ROUTE, -46, 46).s, out: near(ROUTE, 52, 46, 200).s, end: ROUTE.len };
const LIMIT = 40;

// Each stage: where it starts, and the phases a teacher talks through.
// dir: 1 forward, -1 reverse, 0 stop. steer: -1 full right, 1 full left.
const parkedIn = (s, b) => corners(s).every(([x, y]) => x > b.x0 - 0.03 && x < b.x1 + 0.03 && y > b.y0 - 0.03 && y < b.y1 + 0.03);
const held = (s, auto) => s.v === 0 && (s.hb || (auto && s.gear === 'P'));
const PHI = 0.9;
const STAGES = {
  reverse: {
    start: { x: -3, y: REV.y, th: 0 }, limit: 120, phases: [
      { id: 'rev1', dir: -1, steer: 0, until: s => s.x < -27 },
      { id: 'revStop', dir: 0, steer: 0, until: (s, r) => s.x < -26 && held(s, r.auto) }]
  },
  parking: {
    start: { x: -13, y: LANE_Y, th: 0 }, limit: 120, phases: [
      { id: 'park1', dir: 1, steer: 0, until: s => s.x > 7.15 },
      { id: 'park2', dir: -1, steer: -1, until: (s, r) => s.th > PHI - (r.demo ? 0 : 0.05 * Math.abs(s.v)) },
      { id: 'park3', dir: -1, steer: 1, until: s => s.th < 0.03 },
      { id: 'parkStop', dir: 0, steer: 0, until: (s, r) => parkedIn(s, BAY) && held(s, r.auto) },
      { id: 'parkOut', dir: 1, steer: 1, until: s => s.th > 0.8 || s.x > 9 },
      { id: 'parkOut2', dir: 1, steer: -1, until: s => s.x > 9 || s.th < 0.05 },
      { id: 'parkOut3', dir: 1, steer: 0, until: s => s.x > 12 }],
    again: { from: [1, 2, 3], to: 1, when: s => s.x > 7 && Math.abs(s.th) < 0.12 && s.y > BAY.y1 + 1 }
  },
  tcross: {
    start: { x: -10, y: T_Y, th: 0 }, limit: 120, phases: [
      { id: 't1', dir: 1, steer: 0, until: s => s.x > 9.5 + R - 0.12 },
      { id: 't2', dir: -1, steer: 1, until: s => s.th < -Math.PI / 2 + 0.03 },
      { id: 't3', dir: -1, steer: 0, until: s => s.y > 11.6 },
      { id: 'tStop', dir: 0, steer: 0, until: (s, r) => parkedIn(s, TBAY) && held(s, r.auto) },
      { id: 'tOut', dir: 1, steer: 0, until: s => s.y < 7.2 },
      { id: 'tOut2', dir: 1, steer: 1, until: s => s.th > -0.06 },
      { id: 'tOut3', dir: 1, steer: 0, until: s => s.x > 18 }],
    again: { from: [1, 2, 3], to: 1, when: s => s.x > 12.9 && Math.abs(s.th) < 0.12 && s.y < 5 }
  },
  hill: {
    start: { x: -25, y: 18.5, th: 0 }, limit: 120, phases: [
      { id: 'hill1', dir: 1, steer: 0, until: s => s.x > -8 },
      { id: 'hillStop', dir: 0, steer: 0, until: (s, r) => r.hold >= 3 },
      { id: 'hillGo', dir: 1, steer: 0, hill: true, until: s => s.x > 5.5 }]
  },
  road: {
    start: { x: -10, y: -46, th: 0 }, limit: 420, road: true, phases: [
      { id: 'rd1', dir: 1, until: (s, r) => r.s > MARK.zebra - 45 },
      { id: 'rdZebra', dir: 1, until: (s, r) => r.s > MARK.zebra + 3 },
      { id: 'rdGive', dir: 1, until: (s, r) => r.s > MARK.give + 2 },
      { id: 'rdRound', dir: 1, until: (s, r) => r.s > MARK.out - 14 },
      { id: 'rdOut', dir: 1, until: (s, r) => r.s > MARK.out + 6 },
      { id: 'rdStop', dir: 1, until: (s, r) => r.s > MARK.stop + 1 },
      { id: 'rdBack', dir: 1, until: (s, r) => r.s > MARK.end - 26 },
      { id: 'rdEnd', dir: 0, soft: true, until: (s, r) => r.s > MARK.end - 26 && held(s, r.auto) }]
  }
};
// Practice values. The police do not publish points per mistake.
const COST = { touch: 20, stall: 5, belt: 10, roll: 20, speed: 10, lane: 10, stop: 20, give: 20, ped: 100, crash: 100, signal: 5, time: 10, hold: 5, edge: 20 };
const ORDER = ['reverse', 'parking', 'tcross', 'hill', 'road'];

// One attempt at one stage
function newRun(id, opt) {
  const st = STAGES[id], car = newCar(st.start);
  if (opt.auto) car.gear = 'P';
  if (opt.belt) car.belt = true;
  const r = { id, st, car, auto: opt.auto, demo: !!opt.demo, ph: 0, t: 0, faults: [], last: {}, down: new Set(), hold: 0, holdX: null, minX: 0, s: 0, stopped: false, signals: {}, done: false, failed: false, rec: [], recT: 0, pause: 1.2, npcs: [], ped: null, moved: false };
  if (st.road) {
    r.npcs = [{ t: ONCOMING, s: 60, v: 7, k: 'moto' }, { t: ONCOMING, s: 190, v: 7.5, k: 'car' }, { t: ONCOMING, s: 330, v: 7, k: 'bus' }];
    r.ped = { x: 69.6, y: -4, on: false, gone: false };
  }
  return r;
}
function fault(r, k, gap = 6) { if (r.demo || (r.last[k] !== undefined && r.t - r.last[k] < gap)) return; r.last[k] = r.t; r.faults.push({ k, t: r.t, x: r.car.x, y: r.car.y }); if (k === 'crash' || k === 'ped') r.failed = true; }

function traffic(r, dt) {
  const s = r.car, pd = r.ped;
  if (r.s > MARK.zebra - 34 && !pd.gone) pd.on = true;
  if (pd.on) { pd.x -= 1.35 * dt; if (pd.x < 56.5) { pd.on = false; pd.gone = true; } }
  if (r.s > MARK.give - 42 && !r.sent) { r.sent = true; r.npcs.push({ t: CROSSER, s: 0, v: 8, k: 'car', once: true }, { t: CROSSER, s: -13, v: 8, k: 'moto', once: true }); }
  for (const n of r.npcs) {
    const a = at(n.t, n.s + 6.5), b = at(n.t, n.s + 3.5);
    const me = hits(s, a.x, a.y, 1.6) || hits(s, b.x, b.y, 1.2);
    const walk = pd.on && Math.abs(a.x - 60) < 2 && a.y > -6 && a.y < 3 && pd.x < 65;
    const jam = r.npcs.some(o => o !== n && o.t === n.t && o.s > n.s && o.s - n.s < 8);
    n.now = (n.now ?? n.v) + clamp((me || walk || jam ? 0 : n.v) - (n.now ?? n.v), -7 * dt, 2.5 * dt);
    n.s += n.now * dt;
    if (!n.once && n.s >= n.t.len) n.s -= n.t.len;
    const q = at(n.t, n.s); Object.assign(n, { x: q.x, y: q.y, th: q.th });
    if (!r.demo && n.s > 0 && (!n.once || n.s < n.t.len))
      for (const k of n.k === 'moto' ? [-0.7, 0, 0.7] : [-1.8, -0.8, 0.2, 1.2, 2.1])
        if (hits(s, n.x + k * Math.cos(n.th), n.y + k * Math.sin(n.th), n.k === 'moto' ? 0.25 : 0.7)) fault(r, 'crash', 60);
  }
  r.npcs = r.npcs.filter(n => !n.once || n.s < n.t.len);
}
const inRing = r => r.npcs.some(n => n.t === CROSSER && n.s > 28 && n.s < 66);
const pedOnRoad = r => r.ped.on && r.ped.x < 68.5 && r.ped.x > 60.5;

function roadRules(r) {
  const s = r.car, q = near(ROUTE, s.x, s.y, r.s - 6, r.s + 12), was = r.s;
  r.s = Math.max(r.s, q.s); r.off = q.d;
  const nose = d => was + CAR.front < d && r.s + CAR.front >= d;
  if (q.d > 2.3 && s.v !== 0) fault(r, 'lane', 8);
  if (s.v * 3.6 > LIMIT + 2) fault(r, 'speed', 8);
  if (nose(MARK.zebra) && pedOnRoad(r)) fault(r, 'ped');
  if (r.ped.on && hits(s, r.ped.x, r.ped.y, 0.3)) fault(r, 'ped');
  if (nose(MARK.give) && inRing(r)) fault(r, 'give');
  if (r.s + CAR.front > MARK.stop - 6 && r.s + CAR.front < MARK.stop + 0.6 && Math.abs(s.v) < 0.12) r.stopped = true;
  if (nose(MARK.stop + 0.7) && !r.stopped) fault(r, 'stop');
  if (r.s < 14 && s.ind === 1) r.signals.go = true;
  if (r.s > MARK.out - 18 && r.s < MARK.out + 6 && s.ind === -1) r.signals.out = true;
  if (was < 14 && r.s >= 14 && !r.signals.go) fault(r, 'signal', 0);
  if (was < MARK.out + 6 && r.s >= MARK.out + 6 && !r.signals.out) fault(r, 'signal', 0);
}

// Teacher drives: same phases, simplified pedals
function demoDrive(r, dt) {
  const s = r.car, p = r.st.phases[r.ph]; s.belt = true; s.on = true; s.we = 110 + Math.abs(s.v) * 25;
  if (r.pause > 0) { r.pause -= dt; s.v = 0; s.brk = 0.6; s.thr = 0; s.clu = 1; if (p.steer !== undefined) s.steer += clamp(p.steer - s.steer, -1.6 * dt, 1.6 * dt); if (r.pause > 0) return; }
  let want = p.dir * (r.id === 'hill' ? 2 : 1.15);
  if (r.st.road) {
    const a = at(ROUTE, r.s + 3 + Math.abs(s.v) * 0.5), [f, l] = local(s, a.x, a.y);
    s.steer += clamp(clamp(Math.atan2(2 * CAR.L * l, f * f + l * l) / CAR.maxSteer, -1, 1) - s.steer, -3 * dt, 3 * dt);
    const stopAt = d => Math.sqrt(Math.max(0, 2 * 1.6 * (d - 0.8 - CAR.front - r.s)));
    want = 8.5; const b = at(ROUTE, r.s + 14), h = Math.abs(Math.atan2(Math.sin(b.th - s.th), Math.cos(b.th - s.th))); if (h > 0.3) want = 5;
    if (r.s + 2 < MARK.zebra && (pedOnRoad(r) || (r.ped.on && r.ped.x > 60))) want = Math.min(want, stopAt(MARK.zebra));
    if (r.s + 3 < MARK.give) want = Math.min(want, inRing(r) || (r.sent && r.npcs.some(n => n.t === CROSSER && n.s < 66)) ? stopAt(MARK.give) : 5);
    if (!r.stopped && r.s < MARK.stop) { want = Math.min(want, stopAt(MARK.stop)); if (r.s + CAR.front > MARK.stop - 2.2 && want < 0.75) { want = 0; } }
    if (r.s > MARK.end - 30) want = Math.min(want, Math.sqrt(Math.max(0, 3.2 * (MARK.end - 18 - r.s))));
    if (p.id === 'rdEnd' && want < 0.5) want = 0;
    s.ind = r.s < 14 ? 1 : p.id === 'rdOut' || p.id === 'rdEnd' ? -1 : 0;
  } else s.steer += clamp(p.steer - s.steer, -1.6 * dt, 1.6 * dt);
  const dv = clamp(want - s.v, -3.2 * dt, 1.5 * dt * (p.dir < 0 ? 1 : 1)); s.v += dv; if (Math.abs(s.v) < 0.03 && want === 0) s.v = 0;
  s.thr = dv > 0.001 && p.dir > 0 || dv < -0.001 && p.dir < 0 && want < 0 ? 0.35 : 0; s.brk = Math.abs(want) < Math.abs(s.v) - 0.02 || want === 0 ? 0.5 : 0;
  s.clu = Math.abs(s.v) < 0.8 ? 0.5 : 0; s.hb = want === 0 && s.v === 0;
  s.gear = r.auto ? (want === 0 && s.v === 0 ? 'P' : p.dir < 0 ? 'R' : 'D') : p.dir < 0 ? 'R' : want === 0 && s.v === 0 ? 'N' : s.v > 5.5 ? '2' : '1';
  move(s, dt);
}

function tick(r, dt) {
  if (r.done || r.failed) return;
  const s = r.car; r.t += dt; s.ev.length = 0;
  if (r.st.road) traffic(r, dt);
  if (r.demo) demoDrive(r, dt); else physics(s, dt, r.auto);
  if (s.ev.includes('stall')) fault(r, 'stall', 1);
  if (Math.abs(s.v) > 0.3) { if (!s.belt) fault(r, 'belt', 999); r.moved = true; }
  POLES[r.id].forEach(([x, y], i) => { if (!r.down.has(i) && hits(s, x, y, 0.04)) { r.down.add(i); r.hit = [x, y]; fault(r, 'touch', 0.5); } });
  if (r.st.road) roadRules(r);
  if (r.id === 'hill') {
    if (r.ph === 1) {
      if (s.v === 0 && s.x > -9.5 && s.x < -4.5) { r.hold += dt; r.holdX = s.x; r.minX = s.x; } else if (r.hold < 3) r.hold = 0;
    }
    if (r.ph === 2) { if (s.v === 0 && s.x <= r.holdX + 0.05) r.hold += dt; r.minX = Math.min(r.minX, s.x); if (r.holdX - r.minX > 0.5) fault(r, 'roll', 999); }
    if ((s.y < HILL.y0 + CAR.half - 0.1 || s.y > HILL.y1 - CAR.half + 0.1) && s.x > HILL.a) { fault(r, 'edge', 4); s.y = clamp(s.y, HILL.y0 + CAR.half, HILL.y1 - CAR.half); }
  }
  if (r.t > r.st.limit) fault(r, 'time', 9999);
  const ag = r.st.again; if (ag && ag.from.includes(r.ph) && r.ph !== ag.to && ag.when(s)) r.ph = ag.to;
  // If the car is already parked properly, the order of the moves does not matter
  const pk = r.st.phases.findIndex(p => p.id === 'parkStop' || p.id === 'tStop');
  if (pk > 0 && r.ph < pk && parkedIn(s, r.id === 'parking' ? BAY : TBAY) && s.v === 0) r.ph = pk;
  if (r.st.phases[r.ph].until(s, r)) { r.ph++; if (!r.st.road) r.pause = 1.5; r.said = false; if (r.ph >= r.st.phases.length) { r.ph--; r.done = true; } }
  r.recT -= dt; if (r.recT <= 0) { r.recT = 0.1; r.rec.push([s.x, s.y, s.th, s.steer]); }
}
const scoreOf = f => Math.max(0, 100 - f.reduce((a, q) => a + COST[q.k], 0));

// What the hands and feet should do next, worked out from the state of the car
function coach(r) {
  const s = r.car, p = r.st.phases[r.ph], a = r.auto, still = Math.abs(s.v) < 0.08, slope = slopeOf(s);
  if (!s.belt) return ['belt', 'belt'];
  if (!s.on) {
    if (a) return s.gear !== 'P' && s.gear !== 'N' ? ['toPark', 'gP'] : s.brk < 0.3 ? ['footBrake', 'brake'] : ['start', 'engine'];
    if (still && slope > 0.03 && !s.hb) return ['handOn', 'hand'];
    return s.gear !== 'N' && s.clu < 0.7 ? ['clutchIn', 'clutch'] : ['start', 'engine'];
  }
  let dir = p.dir; const slowGear = s.gear === '1' || s.gear === 'R' ? 2 : 4;
  if (r.st.road) {
    const nose = r.s + CAR.front;
    if (r.s < 12 && s.ind !== 1) return ['sigLeft', 'left'];
    if (nose < MARK.zebra && nose > MARK.zebra - 14 && r.ped.on && r.ped.x > 60.5) dir = 0;
    if (nose < MARK.give && nose > MARK.give - 14 && inRing(r)) dir = 0;
    if (!r.stopped && nose < MARK.stop && nose > MARK.stop - 14) dir = nose > MARK.stop - 4 - s.v * s.v / 6 ? 0 : 1;
    if (p.id === 'rdOut' && s.ind !== -1) return ['sigRight', 'right'];
    if (s.v * 3.6 > LIMIT - 1) return ['slow', 'brake'];
    if (dir === 0 && still && p.id !== 'rdEnd') return ['wait', a ? 'brake' : 'clutch'];
  }
  if (dir === 0) {
    if (!still) return !a && Math.abs(s.v) < slowGear && s.clu < 0.7 ? ['clutchBrake', 'clutch'] : ['brake', 'brake'];
    if (!s.hb && !(a && s.gear === 'P')) return ['handOn', 'hand'];
    if ((p.id === 'parkStop' && !parkedIn(s, BAY)) || (p.id === 'tStop' && !parkedIn(s, TBAY))) return ['notIn', ''];
    return r.id === 'hill' ? ['holdOn', 'hand'] : ['ok', ''];
  }
  const ok = dir > 0 ? (a ? ['D'] : s.v < 2.2 ? ['1'] : ['1', '2', '3']) : ['R'];
  if (!ok.includes(s.gear)) {
    if (!a && dir > 0 && s.v > 0 && s.v < 2.2) return s.clu < 0.7 ? ['clutchIn', 'clutch'] : ['gear1', 'g1'];
    if (!still) return !a && Math.abs(s.v) < slowGear && s.clu < 0.7 ? ['clutchBrake', 'clutch'] : ['brake', 'brake'];
    if (a && s.brk < 0.3) return ['footBrake', 'brake'];
    if (!a && s.clu < 0.7) return ['clutchIn', 'clutch'];
    return dir > 0 ? (a ? ['gearD', 'gD'] : ['gear1', 'g1']) : ['gearR', 'gR'];
  }
  if (p.steer !== undefined && Math.abs(p.steer - s.steer) > 0.05 && Math.abs(s.v) < 2) return [p.steer > 0.5 ? 'fullLeft' : p.steer < -0.5 ? 'fullRight' : 'centre', 'wheel'];
  if (s.hb) {
    if (!a && slope > 0.05) { if (s.clu > 0.66) return ['bite', 'clutch']; if (s.thr < 0.12) return ['gas', 'gas']; }
    return ['handOff', 'hand'];
  }
  if (a) return still ? (slope > 0.05 ? ['gas', 'gas'] : ['offBrake', 'brake']) : ['', ''];
  if (s.clu > 0.08 && Math.abs(s.v) < 1.6) return ['ease', 'clutch'];
  if (still) return ['gas', 'gas'];
  if (s.gear === '1' && s.v > 5) return ['gear2', 'g2'];
  return ['', ''];
}
if (typeof module !== 'undefined') module.exports = { CAR, STAGES, ORDER, MARK, ROUTE, ONCOMING, CROSSER, newRun, tick, coach, physics, newCar, scoreOf, hillAt };
