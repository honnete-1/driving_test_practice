// The automated test: its stages, what the sensors mark, the teacher's driving and the next instruction.
// The limits come from docs/TEST-RULES.md (Busanza). The points per mistake are our practice values: the police do not publish them.
import { CAR, clamp, hits, local } from './car.js';
import { R, at, isOut, parkedIn } from './layout.js';
import { COURSE, ORBIT, SBAY, SPEED, SPOT, STBAY, TOTAL, onCourse, onLine, ringBusy } from './site.js';

export const KINDS = ['start', 'slope', 'zigzag', 'ring', 'park', 'brake', 'tee', 'gear', 'finish']; // the nine pictures on the screen in the car
export const TIMED = { zigzag: 60, ring: 60, park: 120, tee: 120 }; // seconds
const PHI = 0.9, MID = (STBAY.x0 + STBAY.x1) / 2, nose = r => r.s + CAR.front;
// only: 'm' is a step for manual cars, 'a' for automatic cars. Automatic candidates skip the slope stop and the gear change
const PHASES = [
  { id: 'aStart', kind: 'start', dir: 1, until: (s, r) => r.s > 9 },
  { id: 'aUp', kind: 'slope', only: 'm', dir: 1, until: (s, r) => nose(r) > SPOT.line - 3 },
  { id: 'aHold', kind: 'slope', only: 'm', dir: 0, until: (s, r) => r.hold >= 3 || r.passed },
  { id: 'aOver', kind: 'slope', dir: 1, until: (s, r) => r.s > SPOT.zig },
  { id: 'aZig', kind: 'zigzag', dir: 1, until: (s, r) => r.s > SPOT.zigEnd },
  { id: 'aRing1', kind: 'ring', ring: 'r1', dir: 1, until: (s, r) => r.s > SPOT.r1Done },
  { id: 'aPark1', kind: 'park', dir: 1, until: s => s.x > SBAY.x0 + 7.15 },
  { id: 'aPark2', kind: 'park', dir: -1, steer: -1, until: (s, r) => s.th > PHI - (r.demo ? 0 : 0.05 * Math.abs(s.v)) },
  { id: 'aPark3', kind: 'park', dir: -1, steer: 1, until: s => s.th < 0.03 },
  { id: 'aParkStop', kind: 'park', dir: 0, steer: 0, bay: SBAY, until: (s, r) => r.go },
  { id: 'aParkOut', kind: 'park', dir: 1, steer: 1, until: s => s.th > 0.8 || s.x > SBAY.x0 + 9 },
  { id: 'aParkOut2', kind: 'park', dir: 1, steer: -1, until: s => s.x > SBAY.x0 + 9 || s.th < 0.05 },
  { id: 'aBrake1', kind: 'brake', dir: 1, until: (s, r) => r.alarm > 0 },
  { id: 'aBrake2', kind: 'brake', dir: 0, until: (s, r) => r.halt && s.haz || r.t - r.alarm > 6 },
  { id: 'aBrake3', kind: 'brake', dir: 1, until: (s, r) => r.s > SPOT.brakeEnd },
  { id: 'aRing2', kind: 'ring', ring: 'r2', dir: 1, until: (s, r) => r.s > SPOT.r2Done },
  { id: 'aTee1', kind: 'tee', dir: 1, until: s => s.x < MID - R + 0.12 },
  { id: 'aTee2', kind: 'tee', dir: -1, steer: -1, until: s => turned(s) > Math.PI / 2 - 0.03 },
  { id: 'aTee3', kind: 'tee', dir: -1, steer: 0, until: s => s.y > STBAY.y1 - 1.6 },
  { id: 'aTeeStop', kind: 'tee', dir: 0, steer: 0, bay: STBAY, until: (s, r) => r.go },
  { id: 'aTeeOut', kind: 'tee', dir: 1, steer: 0, until: s => s.y < STBAY.y0 - 0.3 },
  { id: 'aTeeOut2', kind: 'tee', dir: 1, steer: -1, until: s => turned(s) < 0.06 },
  { id: 'aRing3', kind: 'ring', ring: 'r3', dir: 1, until: (s, r) => r.s > SPOT.r3Done },
  { id: 'aGearA', kind: 'gear', only: 'a', dir: 1, until: (s, r) => r.s > SPOT.calm },
  { id: 'aGear1', kind: 'gear', only: 'm', dir: 1, until: (s, r) => r.s > SPOT.fast },
  { id: 'aGear2', kind: 'gear', only: 'm', dir: 1, until: (s, r) => r.s > SPOT.slow },
  { id: 'aGear3', kind: 'gear', only: 'm', dir: 1, until: (s, r) => r.s > SPOT.calm },
  { id: 'aFinish', kind: 'finish', dir: 1, until: (s, r) => nose(r) > SPOT.finish }
];
const turned = s => { const a = s.th - Math.PI; return Math.atan2(Math.sin(a), Math.cos(a)); }; // from the direction of the T-course lane
const AGAIN = [
  { from: ['aPark2', 'aPark3', 'aParkStop'], to: 'aPark2', when: s => s.x > SBAY.x0 + 7 && Math.abs(s.th) < 0.12 && s.y > SBAY.y1 + 1 },
  { from: ['aTee2', 'aTee3', 'aTeeStop'], to: 'aTee2', when: s => s.x < MID - 3.4 && Math.abs(turned(s)) < 0.12 && s.y < STBAY.y0 - 2 }
];
// The whole course, and every kind of stage alone. from: where on the route the car stands
const alone = { start: 0, slope: 4, zigzag: SPOT.zig + 0.5, ring: SPOT.r1Give - 28, park: SPOT.r1Done + 1, brake: SPOT.brake, tee: SPOT.r2Done + 1, gear: SPOT.gear, finish: SPOT.last - 8 };
export const SITE_STAGES = { auto: { site: true, from: 0, limit: TOTAL, phases: PHASES, again: AGAIN } };
for (const k of KINDS) SITE_STAGES['a-' + k] = { site: true, one: k, from: alone[k], limit: 240, phases: PHASES.filter(p => p.kind === k && (!p.ring || p.ring === 'r1')), again: AGAIN };
export const TRAINING = KINDS.map(k => 'a-' + k);
// Drives the same steps in both kinds of car, without the steps of the other kind
export const stageFor = (st, auto) => ({ ...st, phases: st.phases.filter(p => !p.only || p.only === (auto ? 'a' : 'm')) });
export const SITE_COST = { line: 10, short: 10, noStop: 20, fast: 10, late: 10, hazard: 5, lateGo: 5, gearUp: 10, gearDown: 10, early: 10, long: 10, sigLong: 5, skip: 100 };

export function beginSite(r, opt) {
  r.s = r.st.from; r.kindT = 0; r.kind = r.st.phases[0].kind; r.times = {}; r.signals = {}; r.off = 0; r.lost = 0; r.go = false; r.alarm = 0; r.halt = 0; r.leftAt = 0; r.top = -1e9;
  r.alarmAt = SPOT.sound + (opt.demo || opt.sure ? 0 : Math.random() * 10 - 4); // nobody knows exactly when the sound comes
  r.npcs = [{ t: ORBIT, s: ORBIT.len * 0.35, v: 3.9, k: 'car' }];
}
export function siteTraffic(r, dt) {
  const s = r.car;
  for (const n of r.npcs) {
    const ahead = [2, 4, 6].some(d => { const q = at(n.t, (n.s + 1.3 + d) % n.t.len); return hits(s, q.x, q.y, 1.1); });
    n.now = (n.now ?? n.v) + clamp((ahead ? 0 : n.v) - (n.now ?? n.v), -7 * dt, 2 * dt); n.s = (n.s + n.now * dt) % n.t.len; const q = at(n.t, n.s); Object.assign(n, { x: q.x, y: q.y, th: q.th });
    if (!r.demo) for (const k of [-1.8, -0.8, 0.2, 1.2, 2.1]) if (hits(s, n.x + k * Math.cos(n.th), n.y + k * Math.sin(n.th), 0.7)) return 'crash';
  }
  return null;
}
export const inGearCourse = r => r.s > SPOT.fast - 2 && r.s < SPOT.calm;

// What the sensors see. fault(kind, seconds before the same mistake counts again)
export function siteRules(r, dt, fault) {
  const s = r.car, p = r.st.phases[r.ph], was = r.s, q = onCourse(r.s, s.x, s.y), moving = Math.abs(s.v) > 0.15, crossed = d => was + CAR.front < d && nose(r) >= d;
  r.s = Math.max(r.s, q.s); r.off = q.d; const kind = p.ring || p.kind; if (kind !== r.kind) { r.kind = kind; r.kindT = 0; r.go = false; r.still = 0; } r.kindT += dt;
  r.lost = q.d > 7 && p.steer === undefined ? r.lost + dt : 0; if (r.lost > 3) fault('skip', 999);
  if (moving && onLine(s)) fault('line', 4);
  if (Math.abs(s.v) * 3.6 > SPEED + 2 && !inGearCourse(r)) fault('fast', 8);
  const limit = TIMED[p.kind]; if (limit && r.kindT > limit + (p.ring === 'r3' ? 30 : 0)) fault('long', 999); // the third roundabout has a long way before it
  if (p.kind === 'start' || r.s < 12 && r.id === 'auto') { if (s.ind === 1) r.signals.go = true; if (r.s > r.st.from + 1 && !r.signals.go) { r.signals.go = true; fault('signal', 999); } if (r.s > 8 && s.ind === 1 && !r.signals.long) { r.signals.long = true; fault('sigLong', 999); } }
  if (p.kind === 'slope' && !r.auto) {
    const stop = s.v === 0 && nose(r) > SPOT.line - 6 && nose(r) <= SPOT.line + 0.1; r.top = Math.max(r.top, s.x);
    if (stop && s.x >= r.top - 0.6) { r.hold += dt; r.holdX ??= s.x; if (r.hold > 9) fault('hold', 999); }
    if (r.holdX !== null) { if (r.holdX - s.x > 0.5) fault('roll', 999); if (s.x > r.holdX + 0.5 && r.hold < 3 && !r.passed) { r.passed = true; fault('short', 999); } }
    if (crossed(SPOT.line) && r.hold === 0 && !r.passed) { r.passed = true; fault('noStop', 999); }
  }
  if (p.ring && crossed(SPOT[p.ring + 'Give'] - 0.5) && ringBusy(r, p.ring, 58)) fault('give');
  if (p.kind === 'park' || p.kind === 'tee') {
    const bay = p.kind === 'park' ? SBAY : STBAY, inside = parkedIn(s, bay); r.still = inside && s.v === 0 ? (r.still || 0) + dt : 0; if (r.still > 2 && !r.go) { r.go = true; r.told = true; }
    if (p.bay && !r.go && s.v > 0.3 && isOut(s, bay)) { r.go = true; fault('early', 999); }
  }
  if (p.kind === 'brake') {
    if (!r.alarm && r.s > r.alarmAt) { r.alarm = r.t; r.rang = true; }
    if (r.alarm) {
      const t = r.t - r.alarm; if (s.v === 0 && !r.halt) { r.halt = r.t; if (t > 2.05) fault('late', 999); } if (!r.halt && t > 3) { fault('late', 999); }
      if (r.halt && !r.leftAt && s.v > 0.2) { r.leftAt = r.t; if (!s.haz) fault('hazard', 999); if (t > 5.05) fault('lateGo', 999); }
      if (!r.leftAt && t > 7) { r.leftAt = r.t; if (!s.haz) fault('hazard', 999); fault('lateGo', 999); }
    }
  }
  if (p.kind === 'gear' && !r.auto) {
    if (r.s > SPOT.fast && r.s < SPOT.slow + 4 && s.gear === '2' && s.v * 3.6 > SPEED) r.signals.up = true;
    if (was < SPOT.slow + 4 && r.s >= SPOT.slow + 4 && !r.signals.up) fault('gearUp', 999);
    if (was < SPOT.calm - 0.5 && r.s >= SPOT.calm - 0.5 && (s.gear !== '1' || s.v * 3.6 > SPEED + 1)) fault('gearDown', 999);
  }
  if (p.kind === 'finish' && crossed(SPOT.finish) && s.ind !== -1) fault('signal', 0);
}

// The teacher follows the route. Returns the speed it wants, and turns the wheel
export function siteDemo(r, dt) {
  const s = r.car, p = r.st.phases[r.ph]; s.haz = p.id === 'aBrake2' && s.v === 0 || p.id === 'aBrake3' && r.s < (r.stopS ?? 1e9) + 6; if (p.id === 'aBrake2') r.stopS = r.s;
  const k = p.ring; s.ind = p.kind === 'start' ? (r.s < 5 ? 1 : 0) : p.kind === 'finish' && r.s > SPOT.last - 6 ? -1 : k === 'r2' && r.s > SPOT.r2Give - 12 ? -1 : k === 'r3' && r.s > SPOT.r3Give - 12 && r.s < SPOT.r3Out - 14 ? 1 : k && r.s > SPOT[k + 'Out'] - 13 ? -1 : 0;
  if (p.steer !== undefined) return null;
  if (p.dir === 0) return 0;
  const a = at(COURSE, r.s + 2.1 + Math.abs(s.v) * 0.3), [f, l] = local(s, a.x, a.y); s.steer += clamp(clamp(Math.atan2(2 * CAR.L * l, f * f + l * l) / CAR.maxSteer, -1, 1) - s.steer, -3.4 * dt, 3.4 * dt);
  const b = at(COURSE, r.s + 5), bend = Math.abs(Math.atan2(Math.sin(b.th - s.th), Math.cos(b.th - s.th))); let want = p.kind === 'slope' ? 2.3 : p.kind === 'zigzag' ? 2.3 : p.id === 'aBrake1' ? 4.6 : p.id === 'aGear2' ? 6.2 : p.id === 'aGear3' || p.id === 'aGear1' ? 4.4 : 4.2;
  if (bend > 0.35) want = Math.min(want, 2.9); if (p.id === 'aPark1' || p.id === 'aTee1') want = Math.min(want, 2);
  if (k && r.s < SPOT[k + 'In'] && r.s > SPOT[k + 'Give'] - 22) { const left = SPOT[k + 'Give'] - 1.2 - nose(r); if (left > -1.6) want = Math.min(want, ringBusy(r, k, 105) ? Math.sqrt(Math.max(0, 2.4 * left)) : 3); }
  return want;
}

// The next instruction, where the course needs more than the ordinary one. Null: the ordinary one
export function siteCoach(r) {
  const s = r.car, p = r.st.phases[r.ph], a = r.auto, still = Math.abs(s.v) < 0.08, kmh = Math.abs(s.v) * 3.6;
  if (p.kind === 'start') { if (r.s < 3 && s.ind !== 1) return ['sigLeft', 'left']; if (r.s >= 3 && s.ind === 1) return ['sigOff', 'left']; }
  if (p.kind === 'finish' && r.s > SPOT.last - 6 && s.ind !== -1) return ['sigRight', 'right'];
  if (p.id === 'aBrake2') { if (!still) return ['brakeNow', 'brake']; if (!s.haz) return ['hazOn', 'hazard']; }
  if (p.id === 'aBrake3' && s.haz && s.v > 1.5) return ['hazOff', 'hazard'];
  if (p.bay && still && s.hb && parkedIn(s, p.bay) && !r.go) return ['waitGo', ''];
  if (p.ring && ringBusy(r, p.ring, 95) && nose(r) < SPOT[p.ring + 'Give'] && nose(r) > SPOT[p.ring + 'Give'] - 9) return still ? ['wait', a ? 'brake' : 'clutch'] : ['brake', 'brake'];
  if (p.id === 'aGear2') { if (s.gear === '1') return ['gear2', 'g2']; if (s.gear === '2' && kmh < SPEED + 1.5 && s.clu < 0.1) return ['faster', 'gas']; return ['', '']; }
  if (p.id === 'aGear3') { if (kmh > SPEED - 2) return ['slow', 'brake']; if (s.gear !== '1') return ['backTo1', 'g1']; }
  if (kmh > SPEED - 1 && !(inGearCourse(r) && !a)) return ['slow', 'brake'];
  return null;
}
