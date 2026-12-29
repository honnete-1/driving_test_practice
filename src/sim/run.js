// One attempt at a lesson: traffic, road rules, the teacher's own driving, and the clock.
import { CAR, HILL, clamp, corners, hits, local, move, newCar, physics } from './car.js';
import { AREA, CLASH, CROSS, CROSSER, MARK, ONCOMING, ROUTE, inBuilding, onRoad, treesNear } from './area.js';
import { LIMIT, POLES, at, near, parkedIn } from './layout.js';
import { beginSite, siteDemo, siteRules, siteTraffic, stageFor } from './auto.js';
import { COURSE } from './site.js';
import { COST, STAGES } from './stages.js';

// What comes towards the learner when there is much traffic: kind, speed, and where on its track
const BUSY = ['moto', 'car', 'moto', 'bus', 'car', 'moto', 'car', 'moto', 'bus'].map((k, i, all) => [k, 7 + (i % 3) * 0.2, (i + 0.5) / all.length]);
// One attempt at one stage
export function newRun(id, opt) {
  const st = STAGES[id].site ? stageFor(STAGES[id], opt.auto) : STAGES[id], car = newCar(st.road ? at(ROUTE, 0) : st.site ? at(COURSE, st.from) : st.start);
  if (opt.auto) car.gear = 'P';
  if (opt.belt) car.belt = true;
  car.wet = !!opt.wet; // on a wet road the brakes hold less
  const r = { id, st, car, auto: opt.auto, demo: !!opt.demo, ph: 0, t: 0, faults: [], last: {}, down: new Set(), hold: 0, holdX: null, minX: 0, s: 0, stopped: false, signals: {}, done: false, failed: false, rec: [], recT: 0, pause: 1.2, npcs: [], ped: null, moved: false, dark: !!opt.dark, wet: !!opt.wet, busy: !!opt.busy };
  if (st.road) {
    r.npcs = (opt.busy ? BUSY : [['moto', 7, 0.12], ['car', 7.5, 0.45], ['bus', 7, 0.75]]).map(([k, v, f]) => ({ t: ONCOMING, s: ONCOMING.len * f, v, k }));
    if (opt.busy) for (const n of r.npcs) n.wild = n.k === 'moto'; // motos that do not keep to their own lane
    if (st.free) { r.went = 0; r.out = 0; r.npcs.push({ t: CROSSER, s: CROSSER.len * 0.2, v: 7.5, k: 'car' }, { t: CROSSER, s: CROSSER.len * 0.7, v: 7, k: 'moto' }); }
    r.ped = walkTo({ on: false, gone: false }, 7.6);
  }
  if (st.site) beginSite(r, opt);
  return r;
}
function fault(r, k, gap = 6) { if (r.demo || (r.last[k] !== undefined && r.t - r.last[k] < gap)) return; r.last[k] = r.t; r.faults.push({ k, t: r.t, x: r.car.x, y: r.car.y, kind: r.st.phases[r.ph].kind }); if (!r.st.free && (k === 'crash' || k === 'ped' || k === 'wall' || k === 'skip')) r.failed = true; }

// The pedestrian. k is metres to the right of the middle of the road, seen by the learner.
function walkTo(p, k) { const c = p.from || CROSS; p.k = k; p.x = c.x + c.r[0] * k; p.y = c.y + c.r[1] * k; p.th = Math.atan2(-c.r[1], -c.r[0]); return p; }
// Where the learner has to stop for the pedestrian, metres along the route
export const pedLine = r => r.ped.from ? r.ped.from.s - 3 : MARK.zebra;
// In busy traffic somebody also crosses where there is no crossing, on the way back. Real streets have people who do not follow the rules
function jaywalker(r) { const s = (MARK.out + MARK.end) / 2 - 10, a = at(ROUTE, s); return walkTo({ on: false, gone: false, from: { x: a.x, y: a.y, r: [Math.sin(a.th), -Math.cos(a.th)], s, oncoming: near(ONCOMING, a.x, a.y).s - 3 } }, 7.6); }

function traffic(r, dt) {
  if (r.busy && r.ped.gone && !r.ped.from && r.s > MARK.out) r.ped = jaywalker(r);
  const s = r.car, pd = r.ped;
  if (r.st.free) freeWalk(r); else if (r.s > pedLine(r) - 34 && !pd.gone) pd.on = true;
  if (pd.on && !(r.st.free && hits(s, pd.x + pd.dx * 0.6, pd.y + pd.dy * 0.6, 0.4))) { walkTo(pd, pd.k - 1.35 * dt); if (pd.k < -CROSS.far) { pd.on = false; pd.gone = true; } }
  // Two vehicles come into the roundabout from the left, timed to meet the learner there
  if (!r.st.free && r.s > MARK.give - 210 && !r.sent && !r.npcs.some(n => Math.hypot(n.x - CROSSER.p[0][0], n.y - CROSSER.p[0][1]) < 20)) { r.sent = true; r.npcs.push({ t: CROSSER, s: 0, v: 8, k: 'car', once: true }, { t: CROSSER, s: -13, v: 8, k: 'moto', once: true }); }
  for (const n of r.npcs) {
    const a = at(n.t, n.s + 6.5), b = at(n.t, n.s + 3.5);
    const me = hits(s, a.x, a.y, 1.6) || hits(s, b.x, b.y, 1.2);
    const gap = (pd.from || CROSS).oncoming - n.s - 6.5, walk = pd.on && n.t === ONCOMING && gap > -2 && gap < 7 && pd.k < 3;
    const jam = r.npcs.some(o => { if (o === n) return false; if (o.t === n.t) return o.s > n.s && o.s - n.s < 8; if (n.x === undefined || o.x === undefined || o.s < 0) return false; const [f, l] = local(n, o.x, o.y); return f > 0 && f < 10 && Math.abs(l) < 2 && Math.cos(o.th - n.th) > 0.3; });
    // Vehicles heading for the roundabout adjust their speed, so the learner always has someone to give way to
    if (n.t === CROSSER && !r.st.free) n.v = n.s < MARK.merge - 32 && r.s < MARK.give - 4 ? clamp((MARK.merge - 16 - n.s) / ((MARK.give - r.s) / Math.max(4, s.v)), 1.5, 10) : MARK.ring || n.s < MARK.merge + 8 ? 6.5 : 9.5;
    // Two tracks that cross: one waits 6 to 17 m before the other. Both distances must not overlap, or two vehicles wait for each other for ever
    let turn = false; if (CLASH) { const mine = n.t === ONCOMING ? CLASH.on : CLASH.cross, other = n.t === ONCOMING ? CLASH.cross : CLASH.on, g = mine - n.s; turn = g > 6 && g < 17 && r.npcs.some(o => o.t !== n.t && o.s > other - (n.t === ONCOMING ? 32 : 6) && o.s < other + 9); }
    n.now = (n.now ?? n.v) + clamp((me || walk || jam || turn ? 0 : n.v) - (n.now ?? n.v), -7 * dt, 2.5 * dt);
    n.s += n.now * dt;
    if (!n.once && n.s >= n.t.len) {
      // In free drive the learner may stand where the traffic comes in: then it waits, out of sight
      const a = at(n.t, 0); if (r.st.free && (Math.hypot(a.x - s.x, a.y - s.y) < 45 || r.npcs.some(o => o !== n && o.t === n.t && o.s < 14))) { n.s = n.t.len; n.x = undefined; continue; }
      n.s -= n.t.len;
    }
    const q = at(n.t, n.s); n.off = 0;
    // A rider who breaks the rules comes towards the learner on the middle line. Whoever keeps to the right is safe
    if (n.wild) { const [f, l] = local(s, q.x, q.y), open = (r.s > MARK.stop + 25 && r.s < MARK.give - 45) || r.s > MARK.out + 30, near = open && f > -4 && f < 60 && l > 1 && l < 6 && Math.cos(q.th - s.th) < -0.97; // only on a straight road, away from junctions
      n.lean = clamp((n.lean || 0) + (near ? 1 : -1) * dt, 0, 1); n.off = n.lean * n.lean * (3 - 2 * n.lean) * 1.6; }
    Object.assign(n, { x: q.x - Math.sin(q.th) * n.off, y: q.y + Math.cos(q.th) * n.off, th: q.th });
    if (!r.demo && !r.st.free && n.s > 0 && (!n.once || n.s < n.t.len))
      for (const k of n.k === 'moto' ? [-0.7, 0, 0.7] : [-1.8, -0.8, 0.2, 1.2, 2.1])
        if (hits(s, n.x + k * Math.cos(n.th), n.y + k * Math.sin(n.th), n.k === 'moto' ? 0.25 : 0.7)) fault(r, 'crash', 60);
  }
  r.npcs = r.npcs.filter(n => !n.once || n.s < n.t.len);
}
// Free drive: somebody walks over the crossing each time the learner comes near it
function freeWalk(r) {
  const p = r.ped, d = Math.hypot(r.car.x - CROSS.x, r.car.y - CROSS.y); p.dx = -CROSS.r[0]; p.dy = -CROSS.r[1];
  if (p.gone && d > 90) Object.assign(walkTo(p, 7.6), { gone: false }); if (!p.gone && d < 34) p.on = true;
}
// What the car would touch at a place: nothing, or the name of the mistake
const EDGE = 10, AROUND = [CAR.rear, 0.6, 1.95, CAR.front].flatMap(f => [[f, 1], [f, -1]]).concat([[CAR.front, 0], [CAR.rear, 0]]);
function touches(r, p) {
  const c = Math.cos(p.th), n = Math.sin(p.th), pts = AROUND.map(([f, k]) => [p.x + f * c - k * CAR.half * n, p.y + f * n + k * CAR.half * c]);
  if (pts.some(([x, y]) => x < AREA.x0 + EDGE || x > AREA.x0 + AREA.size - EDGE || y < AREA.y0 + EDGE || y > AREA.y0 + AREA.size - EDGE)) return 'border';
  if (pts.some(([x, y]) => inBuilding(x, y)) || treesNear(p.x, p.y).some(t => hits(p, t.x, t.y, 0.18))) return 'wall';
  if (r.ped.on && hits(p, r.ped.x, r.ped.y, 0.25)) return 'ped';
  return r.npcs.some(o => o.x !== undefined && o.s > 0 && (o.k === 'moto' ? [-0.7, 0, 0.7] : [-1.8, -0.8, 0.2, 1.2, 2.1]).some(k => hits(p, o.x + k * Math.cos(o.th), o.y + k * Math.sin(o.th), o.k === 'moto' ? 0.25 : 0.7))) ? 'crash' : null;
}
// Free drive has no route and never ends by itself. Whatever the car touches stops it, and the learner can drive away again
function freeRules(r, old, dt) {
  const s = r.car, k = touches(r, s);
  if (k && !touches(r, old)) { Object.assign(s, old, { v: 0 }); fault(r, k, 4); }
  r.went += Math.abs(s.v) * dt; if (s.v * 3.6 > LIMIT + 2) fault(r, 'speed', 8);
  const c = [s.x + 1.3 * Math.cos(s.th), s.y + 1.3 * Math.sin(s.th)]; r.out = onRoad(...c) ? 0 : r.out + (s.v ? dt : 0); if (r.out > 1.2) fault(r, 'off', 10);
}
// Close to the end of the roads, and driving towards it
export function nearEdge(r) { const s = r.car, d = s.gear === 'R' ? -1 : 1, x = s.x + Math.cos(s.th) * 55 * d, y = s.y + Math.sin(s.th) * 55 * d; return x < AREA.x0 + EDGE || x > AREA.x0 + AREA.size - EDGE || y < AREA.y0 + EDGE || y > AREA.y0 + AREA.size - EDGE; }
export const inRing = r => r.npcs.some(n => n.t === CROSSER && n.s > MARK.merge - 30 && n.s < MARK.merge + 6);
export const pedOnRoad = r => r.ped.on && r.ped.k < 6.5 && r.ped.k > -1.5;

function roadRules(r) {
  if (corners(r.car).some(([x, y]) => inBuilding(x, y)) || treesNear(r.car.x, r.car.y).some(t => hits(r.car, t.x, t.y, 0.18))) { r.car.v = 0; fault(r, 'wall', 60); }
  const s = r.car, q = near(ROUTE, s.x, s.y, r.s - 6, r.s + 12), was = r.s;
  r.s = Math.max(r.s, q.s); r.off = q.d;
  const nose = d => was + CAR.front < d && r.s + CAR.front >= d;
  if (q.d > 2.3 && s.v !== 0) fault(r, 'lane', 8);
  if (s.v * 3.6 > LIMIT + 2) fault(r, 'speed', 8);
  if (nose(pedLine(r)) && pedOnRoad(r)) fault(r, 'ped');
  if (r.ped.on && hits(s, r.ped.x, r.ped.y, 0.3)) fault(r, 'ped');
  if (nose(MARK.give) && inRing(r)) fault(r, 'give');
  if (r.s + CAR.front > MARK.stop - 6 && r.s + CAR.front < MARK.stop + 0.6 && Math.abs(s.v) < 0.12) r.stopped = true;
  if (nose(MARK.stop + 0.7) && !r.stopped) fault(r, 'stop');
  if (r.s < 14 && s.ind === 1) r.signals.go = true;
  if (r.s > MARK.stop - 30 && r.s < MARK.stop + 5 && s.ind === -1) r.signals.turn = true;
  if (r.s > MARK.sig && r.s < MARK.out + 6 && s.ind === -1) r.signals.out = true;
  if (was < 14 && r.s >= 14 && !r.signals.go) fault(r, 'signal', 0);
  if (was < MARK.stop + 5 && r.s >= MARK.stop + 5 && !r.signals.turn) fault(r, 'signal', 0);
  if (was < MARK.out + 6 && r.s >= MARK.out + 6 && !r.signals.out) fault(r, 'signal', 0);
}

// Teacher drives: same phases, simplified pedals
function demoDrive(r, dt) {
  const s = r.car, p = r.st.phases[r.ph]; s.belt = true; s.on = true; s.lamp = r.dark || r.wet; s.wipe = r.wet; s.we = 110 + Math.abs(s.v) * 25;
  if (r.pause > 0 && (r.id !== 'move' || s.v === 0)) { r.pause -= dt; s.v = 0; s.brk = 0.6; s.thr = 0; s.clu = 1; if (p.steer !== undefined) s.steer += clamp(p.steer - s.steer, -1.6 * dt, 1.6 * dt); if (r.pause > 0) return; }
  let want = p.dir * (p.speed || (r.id === 'hill' || r.id === 'move' ? 2 : 1.15));
  if (r.st.road) {
    const a = at(ROUTE, r.s + 3 + Math.abs(s.v) * 0.5), [f, l] = local(s, a.x, a.y);
    s.steer += clamp(clamp(Math.atan2(2 * CAR.L * l, f * f + l * l) / CAR.maxSteer, -1, 1) - s.steer, -3 * dt, 3 * dt);
    const stopAt = d => Math.sqrt(Math.max(0, 2 * 1.6 * (d - 0.8 - CAR.front - r.s)));
    want = 8.5; const b = at(ROUTE, r.s + 14), h = Math.abs(Math.atan2(Math.sin(b.th - s.th), Math.cos(b.th - s.th))); if (h > 0.3) want = h > 0.9 ? 3.5 : 5;
    if (r.s + 2 < pedLine(r) && (pedOnRoad(r) || (r.ped.on && r.ped.k > -2))) want = Math.min(want, stopAt(pedLine(r)));
    if (r.s + 3 < MARK.give && r.s > MARK.give - 45) want = Math.min(want, inRing(r) || (r.sent && r.npcs.some(n => n.t === CROSSER && n.s < MARK.merge + 6)) ? stopAt(MARK.give) : 5);
    if (!r.stopped && r.s < MARK.stop) { want = Math.min(want, stopAt(MARK.stop)); if (r.s + CAR.front > MARK.stop - 2.2 && want < 0.75) { want = 0; } }
    if (r.s > MARK.end - 30) want = Math.min(want, Math.sqrt(Math.max(0, 3.2 * (MARK.end - 18 - r.s))));
    for (const n of r.npcs) { if (n.x === undefined || n.s <= 0 || Math.cos(n.th - s.th) < 0.5) continue; const [f, l] = local(s, n.x, n.y); if (f > 3 && f < 34 && Math.abs(l) < 1.7) want = Math.min(want, Math.max(0, n.now + (f - 11) * 0.4)); } // keep a safe distance
    if (p.id === 'rdEnd' && want < 0.5) want = 0;
    s.ind = r.s < 14 ? 1 : (r.s > MARK.stop - 30 && r.s < MARK.stop + 12) || (!MARK.ring && r.s > MARK.sig && r.s < MARK.out + 6) || p.id === 'rdOut' || p.id === 'rdEnd' ? -1 : 0;
  } else if (r.st.site) { const w = siteDemo(r, dt); if (w === null) s.steer += clamp(p.steer - s.steer, -1.6 * dt, 1.6 * dt); else want = w; }
  else s.steer += clamp(p.steer - s.steer, -1.6 * dt, 1.6 * dt);
  const dv = clamp(want - s.v, (p.id === 'aBrake2' ? -6 : -3.2) * dt, 1.5 * dt * (p.dir < 0 ? 1 : 1)); s.v += dv; if (Math.abs(s.v) < 0.03 && want === 0) s.v = 0;
  s.thr = dv > 0.001 && p.dir > 0 || dv < -0.001 && p.dir < 0 && want < 0 ? 0.35 : 0; s.brk = Math.abs(want) < Math.abs(s.v) - 0.02 || want === 0 ? 0.5 : 0;
  s.clu = Math.abs(s.v) < 0.8 ? 0.5 : 0; s.hb = want === 0 && s.v === 0;
  s.gear = r.auto ? (want === 0 && s.v === 0 ? 'P' : p.dir < 0 ? 'R' : 'D') : p.dir < 0 ? 'R' : want === 0 && s.v === 0 ? 'N' : s.v > 5.5 ? '2' : '1';
  move(s, dt);
}

export function tick(r, dt) {
  if (r.done || r.failed) return;
  const s = r.car, old = { x: s.x, y: s.y, th: s.th }; r.t += dt; s.ev.length = 0;
  if (r.st.road) traffic(r, dt); else if (r.st.site) { const k = siteTraffic(r, dt); if (k) fault(r, k, 60); }
  if (r.demo) demoDrive(r, dt); else physics(s, dt, r.auto);
  if (s.ev.includes('stall')) fault(r, 'stall', 1);
  if (Math.abs(s.v) > 0.3) { if (!s.belt) fault(r, 'belt', 999); if (r.dark && !s.lamp) fault(r, 'lamp', 999); r.moved = true; }
  POLES[r.id]?.forEach(([x, y], i) => { if (!r.down.has(i) && hits(s, x, y, 0.04)) { r.down.add(i); r.hit = [x, y]; fault(r, 'touch', 0.5); } });
  if (r.st.free) freeRules(r, old, dt); else if (r.st.road) roadRules(r); else if (r.st.site) siteRules(r, dt, (k, gap) => fault(r, k, gap));
  if (r.id === 'hill') {
    if (r.ph === 1) {
      if (s.v === 0 && s.x > -9.5 && s.x < -4.5) { r.hold += dt; r.holdX = s.x; r.minX = s.x; } else if (r.hold < 3) r.hold = 0;
    }
    if (r.ph === 2) { if (s.v === 0 && s.x <= r.holdX + 0.05) r.hold += dt; r.minX = Math.min(r.minX, s.x); if (r.holdX - r.minX > 0.5) fault(r, 'roll', 999); }
    if ((s.y < HILL.y0 + CAR.half - 0.1 || s.y > HILL.y1 - CAR.half + 0.1) && s.x > HILL.a) { fault(r, 'edge', 4); s.y = clamp(s.y, HILL.y0 + CAR.half, HILL.y1 - CAR.half); }
  }
  if (r.t > r.st.limit) fault(r, 'time', 9999);
  const all = r.st.phases, index = id => all.findIndex(p => p.id === id);
  for (const ag of [r.st.again || []].flat()) if (ag.from.includes(all[r.ph].id) && all[r.ph].id !== ag.to && ag.when(s)) r.ph = index(ag.to);
  // If the car is already parked properly, the order of the moves does not matter
  const pk = all.findIndex((p, i) => p.bay && i > r.ph && i <= r.ph + 3);
  if (pk > 0 && parkedIn(s, all[pk].bay) && s.v === 0) r.ph = pk;
  if (all[r.ph].until(s, r)) { r.ph++; if (!r.st.road) r.pause = r.st.site && all[r.ph]?.steer === undefined ? 0 : 1.5; r.said = false; if (r.ph >= r.st.phases.length) { r.ph--; r.done = true; } }
  r.recT -= dt; if (r.recT <= 0 && !r.st.free) { r.recT = 0.1; r.rec.push([s.x, s.y, s.th, s.steer]); }
}
export const scoreOf = f => Math.max(0, 100 - f.reduce((a, q) => a + COST[q.k], 0));
