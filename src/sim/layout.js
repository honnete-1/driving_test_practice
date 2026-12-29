// Where things are in the yard: bays and poles. Also the tools for following a line. Sizes are practice values, not official.
import { CAR, clamp, corners } from './car.js';
import { YARD } from './yard-sizes.js';

// Yard furniture
export const R = CAR.L / Math.tan(CAR.maxSteer);
export const { bay: BAY, laneY: LANE_Y, tbay: TBAY, tLaneY: T_Y, reverse: REV } = YARD;
const part = (a, b, k) => +(a + (b - a) * k).toFixed(3);
export const POLES = {
  reverse: [], tcross: [0, 0.49, 1].flatMap(k => [TBAY.x0, TBAY.x1].map(x => [x, part(TBAY.y0, TBAY.y1, k)])).concat([[part(TBAY.x0, TBAY.x1, 0.5), TBAY.y1]]),
  parking: [BAY.y1, BAY.y0].flatMap(y => [BAY.x0, BAY.x1].map(x => [x, y])).concat([0.25, 0.5, 0.75].map(k => [part(BAY.x0, BAY.x1, k), BAY.y0])), hill: [], road: []
};
for (let x = REV.x0 + 1; x <= REV.x1; x += REV.every) POLES.reverse.push([x, REV.y + REV.w], [x, REV.y - REV.w]);

// Tracks: lines that vehicles follow, measured in metres from their start
function line(p) { const out = [p[0]]; for (let i = 1; i < p.length; i++) { const [a, b] = [p[i - 1], p[i]], d = Math.hypot(b[0] - a[0], b[1] - a[1]), n = Math.max(1, Math.ceil(d / 1.5)); for (let k = 1; k <= n; k++) out.push([a[0] + (b[0] - a[0]) * k / n, a[1] + (b[1] - a[1]) * k / n]); } return out; }
export function track(pts) { const p = line(pts), s = [0]; for (let i = 1; i < p.length; i++) s.push(s[i - 1] + Math.hypot(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1])); return { p, s, len: s.at(-1) }; }
export function at(t, d) { d = clamp(d, 0, t.len); let i = Math.min(t.p.length - 2, Math.floor(d / t.len * (t.p.length - 1))); while (i > 0 && t.s[i] > d) i--; while (i < t.p.length - 2 && t.s[i + 1] < d) i++; const a = t.p[i], b = t.p[i + 1], k = (d - t.s[i]) / (t.s[i + 1] - t.s[i] || 1); return { x: a[0] + (b[0] - a[0]) * k, y: a[1] + (b[1] - a[1]) * k, th: Math.atan2(b[1] - a[1], b[0] - a[0]) }; }
// The closest place on a track: how far along it (s), and how far away (d)
export function near(t, x, y, from = 0, to = 1e9) {
  let best = 1e9, s = 0;
  for (let i = 1; i < t.p.length; i++) {
    if (t.s[i] < from || t.s[i - 1] > to) continue;
    const a = t.p[i - 1], b = t.p[i], l = t.s[i] - t.s[i - 1] || 1, ux = (b[0] - a[0]) / l, uy = (b[1] - a[1]) / l, k = clamp((x - a[0]) * ux + (y - a[1]) * uy, 0, l), d = Math.hypot(a[0] + ux * k - x, a[1] + uy * k - y);
    if (d < best) { best = d; s = t.s[i - 1] + k; }
  }
  return { s, d: best };
}
export const LIMIT = 40;
// Is the whole car inside a bay? And is it held still by the handbrake, or by P?
export const parkedIn = (s, b) => corners(s).every(([x, y]) => x > b.x0 - 0.03 && x < b.x1 + 0.03 && y > b.y0 - 0.03 && y < b.y1 + 0.03);
export const held = (s, auto) => s.v === 0 && (s.hb || (auto && s.gear === 'P'));
// Has the car left a bay again?
export const isOut = (s, b) => corners(s).filter(([x, y]) => x > b.x0 && x < b.x1 && y > b.y0 && y < b.y1).length < 2;
