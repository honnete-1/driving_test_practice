// The automated test yard: one long course with nine kinds of stage, marked by sensors instead of an officer.
// The order of the stages and the look of the yard follow the police video about Busanza. Every size here is our own practice value.
import { CAR, clamp, setSiteHeight } from './car.js';
import { near, track } from './layout.js';

// The yard sits far west of the practice yard, in the same coordinates
export const SITE_X = -3000;
const X = SITE_X, RAD = Math.PI / 180;
export const YARD = { x0: X - 61, x1: X + 61, y0: -38, y1: 35.5 };
// Lane middles. Everybody keeps right
const START_Y = -30, FINISH_Y = -35, ZIG_Y = -18, EAST_Y = 4.1, WEST_Y = 7.9;
export const RING = { x: X, y: 6, path: 8.2, inner: 5.2, outer: 11.6, lane: 1.9, bend: 6 };
const PSI = Math.acos((RING.lane + RING.bend) / (RING.bend + RING.path)) / RAD; // how far the car turns right to enter the roundabout
export const SLOPE = { a: X - 24, b: X - 10, c: X - 4, d: X + 10, h: 1.7, y0: -32.5, y1: -27.5, line: X - 12 };
export const SBAY = { x0: X + 24, x1: X + 31.2, y0: -0.2, y1: 2.5 };     // parallel parking, on the right of the lane going east
export const STBAY = { x0: X - 31.5, x1: X - 28.5, y0: 11.8, y1: 17.5 }; // T-course, on the right of the lane going west

export function slopeAt(x) {
  const q = SLOPE; if (x < q.a || x > q.d) return 0;
  const p = Math.min(clamp((x - q.a) / (q.b - q.a), 0, 1), clamp((q.d - x) / (q.d - q.c), 0, 1)), e = 0.12; // soft at the foot and at the top
  return q.h * (p < e ? p * p / (2 * e) : p > 1 - e ? 1 - e - (1 - p) * (1 - p) / (2 * e) : p - e / 2) / (1 - e);
}
setSiteHeight((x, y) => y > SLOPE.y0 - 0.2 && y < SLOPE.y1 + 0.2 ? slopeAt(x) : 0);

// The route, drawn like a pen that goes ahead and turns. Positive angles turn left
const pts = [[X - 44, START_Y]], S = {}; let h = 0, done = 0;
const pos = () => pts.at(-1);
const go = d => { const [x, y] = pos(); pts.push([x + d * Math.cos(h), y + d * Math.sin(h)]); done += Math.abs(d); };
const goX = x => go((X + x - pos()[0]) * Math.sign(Math.cos(h))), goY = y => go((y - pos()[1]) * Math.sign(Math.sin(h)));
const turn = (deg, r) => { const n = Math.ceil(Math.abs(deg) * RAD * r / 0.6), a = deg * RAD / n, c = 2 * r * Math.sin(Math.abs(a) / 2); for (let i = 0; i < n; i++) { h += a / 2; go(c); h += a / 2; } };
const mark = name => { S[name] = done; };
const ring = (name, net) => { mark(name + 'Give'); turn(-PSI, RING.bend); mark(name + 'In'); turn(2 * PSI + net, RING.path); mark(name + 'Out'); turn(-PSI, RING.bend); mark(name + 'Done'); };
goX(46); turn(180, 6); mark('zig'); goX(-47); mark('zigEnd'); turn(-90, 6); goY(-1.9); turn(-90, 6); goX(-11.8); ring('r1', 0);
goX(49.9); turn(90, 8); goY(24.5); turn(90, 8); mark('brake'); goX(6.3); mark('brakeEnd'); turn(90, 8.2); goY(17.8); ring('r2', -90);
goX(-47); turn(-90, 6); goY(22.1); turn(-90, 6); goX(-7.9); turn(-90, 6); goY(17.8); ring('r3', 90);
goX(49.9); turn(90, 8); goY(24.5); turn(90, 8); mark('gear'); goX(-49.9); mark('gearEnd'); turn(90, 8); goY(-27); turn(90, 8); mark('last'); goX(-14);
export const COURSE = track(pts);
const total = done; for (const k in S) S[k] *= COURSE.len / total;
const sAt = (x, y, from, to) => near(COURSE, x, y, from, to).s;
// Places along the route, in metres from its start. The signs say where the car must be fast or slow
export const SPOT = {
  ...S, line: sAt(SLOPE.line, START_Y, 0, 60), park: sAt(SBAY.x0, EAST_Y, S.r1Done, S.brake), sound: S.brake + 21,
  tee: sAt((STBAY.x0 + STBAY.x1) / 2, WEST_Y, S.r2Done, S.r3Give), fast: S.gear + 14, slow: S.gear + 62, calm: S.gear + 88, finish: sAt(X - 30, FINISH_Y, S.last, 1e9)
};
export const SPEED = 20, TOTAL = 12 * 60 + 34;

// Zigzag: bars that reach in from both sides in turn, so the car has to swing left and right
export const ZIG = { y0: -22.5, y1: -13.5, bars: [[24, 1], [9, -1], [-6, 1], [-21, -1], [-36, 1]].map(([x, k]) => ({ x: X + x, y0: k > 0 ? -18.4 : -22.5, y1: k > 0 ? -13.5 : -17.6 })) };
{ // The route swings round the ends of the bars
  const a = S.zig, b = S.zigEnd; for (let i = 0; i < COURSE.p.length; i++) { const s = COURSE.s[i]; if (s < a || s > b) continue; const p = COURSE.p[i], x = p[0] - X, soft = clamp((46 - x) / 13, 0, 1) * clamp((x + 47) / 10, 0, 1), e = soft * soft * (3 - 2 * soft); p[1] = ZIG_Y - 2.35 * Math.cos((x - 24) / 15 * Math.PI) * e; }
}

// Kerbs: the outline of every raised island. Corners are rounded
function outline(list) {
  const out = [], n = list.length;
  list.forEach((q, i) => {
    if (Array.isArray(q[0])) { out.push(...q); return; }
    const [x, y, r = 0] = q, flat = p => Array.isArray(p[0]) ? null : p, a = flat(list[(i + n - 1) % n]) || list[(i + n - 1) % n].at(-1), b = flat(list[(i + 1) % n]) || list[(i + 1) % n][0];
    if (!r) { out.push([x, y]); return; }
    const la = Math.hypot(a[0] - x, a[1] - y), lb = Math.hypot(b[0] - x, b[1] - y), u = [(a[0] - x) / la, (a[1] - y) / la], v = [(b[0] - x) / lb, (b[1] - y) / lb];
    for (let k = 0; k <= 8; k++) { const t = k / 8 * Math.PI / 2, m = r * (1 - Math.sin(t)), o = r * (1 - Math.cos(t)); out.push([x + u[0] * m + v[0] * o, y + u[1] * m + v[1] * o]); } // right angles only
  });
  return out.map(([x, y]) => [X + x, y]);
}
// The part of an island that follows the roundabout, from one road to the next. Angles in degrees, seen from its middle
function rim(from, to) {
  const out = [], mid = RING.bend + RING.path, r = RING.bend - 1.6, tight = mid - r;
  const corner = (a, first) => { const cx = mid * Math.cos(a * RAD), cy = RING.y + mid * Math.sin(a * RAD), side = first ? a + 180 + PSI : a + 180, n = 8; for (let k = 0; k <= n; k++) { const t = (side - PSI * k / n) * RAD; out.push([cx + r * Math.cos(t), cy + r * Math.sin(t)]); } };
  corner(from, true); for (let a = from + 3; a < to - 2; a += 3) { const e = clamp(Math.min(a - from, to - a) / 30, 0, 1), q = tight + (RING.outer - tight) * e * e * (3 - 2 * e); out.push([q * Math.cos(a * RAD), RING.y + q * Math.sin(a * RAD)]); } corner(to, false);
  return out;
}
const lx = b => [b.x0 - X, b.x1 - X], back = l => [...l].reverse(), arm = 90 - PSI;
const [px0, px1] = lx(SBAY), [tx0, tx1] = lx(STBAY);
export const ISLANDS = [
  outline([[-42, -27.5, 2.4], [46, -27.5, 2.4], [46, -22.5, 2.4], [-42, -22.5, 2.4]]),
  outline([[-50.5, -13.5, 3.5], [52, -13.5, 5], [52, 2.5, 5], [px1, 2.5], [px1, SBAY.y0], [px0, SBAY.y0], [px0, 2.5], back(rim(180 + arm, 360 - arm)), [-50.5, 2.5, 3.5]]),
  outline([rim(arm, 90 - arm), [3.5, 25.5, 4], [53, 25.5, 5], [53, 9.5, 5]].reverse().map(q => Array.isArray(q[0]) ? back(q) : q)),
  outline([rim(90 + arm, 180 - arm), [-19, 9.5, 1], [-19, 11.8, 1], [tx1, 11.8], [tx1, 17.5], [tx0, 17.5], [tx0, 11.8], [-50.5, 11.8, 3.5], [-50.5, 25.5, 3.5], [-3.5, 25.5, 4]]),
  Array.from({ length: 40 }, (_, i) => [X + RING.inner * Math.cos(i * 9 * RAD), RING.y + RING.inner * Math.sin(i * 9 * RAD)])
];
export const EDGE = outline([[-61, -38, 7], [61, -38, 7], [61, 35.5, 7], [-61, 35.5, 7]]);
// Every line a sensor watches: [x0, y0, x1, y1]
const closed = l => l.map((p, i) => [...p, ...l[(i + 1) % l.length]]);
export const LINES = [...ISLANDS, EDGE].flatMap(closed).concat(ZIG.bars.map(b => [b.x, b.y0, b.x, b.y1]));
const GRID = new Map(); // which lines are near a place, in squares of 8 m
for (const l of LINES) { const n = Math.ceil(Math.hypot(l[2] - l[0], l[3] - l[1]) / 4) + 1; for (let i = 0; i <= n; i++) { const k = Math.floor((l[0] + (l[2] - l[0]) * i / n) / 8) + ',' + Math.floor((l[1] + (l[3] - l[1]) * i / n) / 8); if (!GRID.has(k)) GRID.set(k, new Set()); GRID.get(k).add(l); } }
// Does a tyre stand on a line? The car hangs over its tyres a little at both ends, and that is allowed
export function onLine(s) {
  const c = Math.cos(s.th), n = Math.sin(s.th), mx = s.x + c * 1.2, my = s.y + n * 1.2, box = [[-0.3, CAR.L + 0.3], [-CAR.half, CAR.half]];
  for (let a = -1; a <= 1; a++) for (let b = -1; b <= 1; b++) for (const l of GRID.get(Math.floor(mx / 8 + a) + ',' + Math.floor(my / 8 + b)) || []) {
    const p = [l[0] - s.x, l[1] - s.y], q = [l[2] - s.x, l[3] - s.y], P = [p[0] * c + p[1] * n, -p[0] * n + p[1] * c], Q = [q[0] * c + q[1] * n, -q[0] * n + q[1] * c]; let t0 = 0, t1 = 1, out = false;
    for (let k = 0; k < 2 && !out; k++) { const d = Q[k] - P[k]; if (Math.abs(d) < 1e-9) { if (P[k] < box[k][0] || P[k] > box[k][1]) out = true; continue; } let u = (box[k][0] - P[k]) / d, v = (box[k][1] - P[k]) / d; if (u > v) [u, v] = [v, u]; t0 = Math.max(t0, u); t1 = Math.min(t1, v); if (t0 > t1) out = true; }
    if (!out) return true;
  }
  return false;
}

// Another candidate drives round the roundabout, so there is somebody to give way to
export const ORBIT = track(Array.from({ length: 73 }, (_, i) => [X + RING.path * Math.cos(i * 5 * RAD), RING.y + RING.path * Math.sin(i * 5 * RAD)]));
const ENTRY = { r1: 180 + arm, r2: 90 + arm, r3: 90 + arm }; // where the route joins the roundabout, in degrees
// Is a vehicle inside the roundabout about to pass the place where the learner enters? reach: how many degrees before it we look
export function ringBusy(r, name, reach = 78) { const n = r.npcs[0]; if (!n || n.x === undefined) return false; const a = Math.atan2(n.y - RING.y, n.x - RING.x) / RAD, before = ((ENTRY[name] - a) % 360 + 540) % 360 - 180; return before > -26 && before < reach; }
export const onCourse = (s, x, y) => near(COURSE, x, y, s - 6, s + 14);
