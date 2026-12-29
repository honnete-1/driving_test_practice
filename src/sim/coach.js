// The teacher's next instruction.
import { CAR, slopeOf } from './car.js';
import { MARK } from './area.js';
import { siteCoach } from './auto.js';
import { LIMIT, parkedIn } from './layout.js';
import { inRing } from './run.js';

// What the hands and feet should do next, worked out from the state of the car
export function coach(r) {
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
    if (r.s > MARK.stop - 28 && r.s < MARK.stop + 4 && s.ind !== -1) return ['sigRight', 'right'];
    if (s.ind && !still && ((r.s > 18 && r.s < MARK.stop - 32) || (r.s > MARK.stop + 16 && r.s < MARK.sig - 4) || p.id === 'rdBack' && r.s > MARK.out + 10)) return ['sigOff', s.ind === 1 ? 'left' : 'right'];
    if (nose < MARK.zebra && nose > MARK.zebra - 14 && r.ped.on && r.ped.k > -1.5) dir = 0;
    if (nose < MARK.give && nose > MARK.give - 14 && inRing(r)) dir = 0;
    if (!r.stopped && nose < MARK.stop && nose > MARK.stop - 14) dir = nose > MARK.stop - 4 - s.v * s.v / 6 ? 0 : 1;
    if ((p.id === 'rdOut' || (!MARK.ring && r.s > MARK.sig + 2 && r.s < MARK.out)) && s.ind !== -1) return ['sigRight', 'right'];
    if (s.v * 3.6 > LIMIT - 1) return ['slow', 'brake'];
    if (dir === 0 && still && p.id !== 'rdEnd') return ['wait', a ? 'brake' : 'clutch'];
  }
  if (r.st.site) { const q = siteCoach(r); if (q) return q; }
  if (dir === 0) {
    if (!still) return !a && Math.abs(s.v) < slowGear && s.clu < 0.7 ? ['clutchBrake', 'clutch'] : ['brake', 'brake'];
    if (!s.hb && !(a && s.gear === 'P')) return ['handOn', 'hand'];
    if (p.bay && !parkedIn(s, p.bay)) return ['notIn', ''];
    return r.id === 'hill' || p.id === 'aHold' ? ['holdOn', 'hand'] : ['ok', ''];
  }
  const ok = dir > 0 ? (a ? ['D'] : s.v < 2.2 ? ['1'] : ['1', '2', '3', '4', '5']) : ['R'];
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
  if (s.gear === '1' && s.v > (p.speed ? 4 : 5)) return ['gear2', 'g2'];
  return ['', ''];
}
