// The six lessons, the points table and the lesson order.
import { R, BAY, LANE_Y, TBAY, T_Y, REV, held, parkedIn } from './layout.js';
import { MARK } from './area.js';
import { SITE_COST, SITE_STAGES } from './auto.js';

// Each stage: where it starts, and the phases a teacher talks through.
// dir: 1 forward, -1 reverse, 0 stop. steer: -1 full right, 1 full left.
const PHI = 0.9;
export const STAGES = {
  move: { // the first lesson: only starting, stopping and 2nd gear, on a straight and empty lane
    start: { x: -36, y: T_Y, th: 0 }, limit: 120, phases: [
      { id: 'mv1', dir: 1, steer: 0, until: s => s.x > -22 },
      { id: 'mvStop', dir: 0, steer: 0, until: (s, r) => held(s, r.auto) },
      { id: 'mvGo', dir: 1, steer: 0, speed: 5.8, until: s => s.x > 12 },
      { id: 'mvEnd', dir: 0, steer: 0, until: (s, r) => held(s, r.auto) }]
  },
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
      { id: 'parkStop', dir: 0, steer: 0, bay: BAY, until: (s, r) => parkedIn(s, BAY) && held(s, r.auto) },
      { id: 'parkOut', dir: 1, steer: 1, until: s => s.th > 0.8 || s.x > 9 },
      { id: 'parkOut2', dir: 1, steer: -1, until: s => s.x > 9 || s.th < 0.05 },
      { id: 'parkOut3', dir: 1, steer: 0, until: s => s.x > 12 }],
    again: { from: ['park2', 'park3', 'parkStop'], to: 'park2', when: s => s.x > 7 && Math.abs(s.th) < 0.12 && s.y > BAY.y1 + 1 }
  },
  tcross: {
    start: { x: -10, y: T_Y, th: 0 }, limit: 120, phases: [
      { id: 't1', dir: 1, steer: 0, until: s => s.x > 9.5 + R - 0.12 },
      { id: 't2', dir: -1, steer: 1, until: s => s.th < -Math.PI / 2 + 0.03 },
      { id: 't3', dir: -1, steer: 0, until: s => s.y > 11.6 },
      { id: 'tStop', dir: 0, steer: 0, bay: TBAY, until: (s, r) => parkedIn(s, TBAY) && held(s, r.auto) },
      { id: 'tOut', dir: 1, steer: 0, until: s => s.y < 7.2 },
      { id: 'tOut2', dir: 1, steer: 1, until: s => s.th > -0.06 },
      { id: 'tOut3', dir: 1, steer: 0, until: s => s.x > 18 }],
    again: { from: ['t2', 't3', 'tStop'], to: 't2', when: s => s.x > 12.9 && Math.abs(s.th) < 0.12 && s.y < 5 }
  },
  hill: {
    start: { x: -25, y: 18.5, th: 0 }, limit: 120, phases: [
      { id: 'hill1', dir: 1, steer: 0, until: s => s.x > -8 },
      { id: 'hillStop', dir: 0, steer: 0, until: (s, r) => r.hold >= 3 },
      { id: 'hillGo', dir: 1, steer: 0, hill: true, until: s => s.x > 5.5 }]
  },
  road: {
    limit: 420, road: true, phases: [ // starts at the beginning of ROUTE
      { id: 'rd1', dir: 1, until: (s, r) => r.s > MARK.stop - 50 },
      { id: 'rdStop', dir: 1, until: (s, r) => r.s > MARK.stop + 1 },
      { id: 'rdTurn', dir: 1, until: (s, r) => r.s > MARK.zebra - 50 },
      { id: 'rdZebra', dir: 1, until: (s, r) => r.s > MARK.zebra + 3 },
      { id: 'rdGive', dir: 1, until: (s, r) => r.s > MARK.give + 2 },
      { id: 'rdRound', dir: 1, until: (s, r) => r.s > (MARK.ring ? MARK.out - 14 : MARK.give + 2) },
      { id: 'rdOut', dir: 1, until: (s, r) => r.s > MARK.out + 6 },
      { id: 'rdBack', dir: 1, until: (s, r) => r.s > MARK.end - 26 },
      { id: 'rdEnd', dir: 0, soft: true, until: (s, r) => r.s > MARK.end - 26 && held(s, r.auto) }]
  },
  free: { limit: Infinity, road: true, free: true, phases: [{ id: 'free', dir: 1, until: () => false }] }, // any road of the chosen area, no route and no points
  ...SITE_STAGES // the automated test
};
// Practice values. The police do not publish points per mistake.
export const COST = { touch: 20, stall: 5, belt: 10, lamp: 10, roll: 20, speed: 10, lane: 10, stop: 20, give: 20, ped: 100, crash: 100, wall: 100, signal: 5, time: 10, hold: 5, edge: 20, ...SITE_COST };
export const EXAM = ['reverse', 'parking', 'tcross', 'hill', 'road']; // the stages of exam day
export const ORDER = ['move', ...EXAM];
