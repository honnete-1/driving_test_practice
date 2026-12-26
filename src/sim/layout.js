// Where things are: yard bays, poles, the road loop and its marks. Sizes are practice values, not official.
import { CAR, clamp } from './car.js';

// Yard furniture
export const R = CAR.L / Math.tan(CAR.maxSteer);
export const BAY = { x0: 0, x1: 7.2, y0: -19.2, y1: -16.5 };
export const LANE_Y = -14.9;
export const TBAY = { x0: 8, x1: 11, y0: 7.5, y1: 13.2 };
export const T_Y = 3.6;
export const REV = { x0: -31, x1: -6, y: -4.5, w: 1.45 };
export const POLES = {
  reverse: [], tcross: [[8, 7.5], [11, 7.5], [8, 10.3], [11, 10.3], [8, 13.2], [9.5, 13.2], [11, 13.2]],
  parking: [[0, -16.5], [7.2, -16.5], [0, -19.2], [7.2, -19.2], [1.8, -19.2], [3.6, -19.2], [5.4, -19.2]], hill: [], road: []
};
for (let x = REV.x0 + 1; x <= REV.x1; x += 3) POLES.reverse.push([x, REV.y + REV.w], [x, REV.y - REV.w]);

// Road loop. The learner drives anticlockwise in the outer lane (right-hand traffic).
export const RB = { x: 62, y: 44, r: 10 };
function arc(cx, cy, r, a, b, out) { const n = Math.ceil(Math.abs(b - a) / 6); for (let i = 0; i <= n; i++) { const t = (a + (b - a) * i / n) * Math.PI / 180; out.push([cx + r * Math.cos(t), cy + r * Math.sin(t)]); } }
function line(p) { const out = [p[0]]; for (let i = 1; i < p.length; i++) { const [a, b] = [p[i - 1], p[i]], d = Math.hypot(b[0] - a[0], b[1] - a[1]), n = Math.max(1, Math.ceil(d / 1.5)); for (let k = 1; k <= n; k++) out.push([a[0] + (b[0] - a[0]) * k / n, a[1] + (b[1] - a[1]) * k / n]); } return out; }
function track(pts) { const p = line(pts), s = [0]; for (let i = 1; i < p.length; i++) s.push(s[i - 1] + Math.hypot(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1])); return { p, s, len: s.at(-1) }; }
export function at(t, d) { d = clamp(d, 0, t.len); let i = Math.min(t.p.length - 2, Math.floor(d / t.len * (t.p.length - 1))); while (i > 0 && t.s[i] > d) i--; while (i < t.p.length - 2 && t.s[i + 1] < d) i++; const a = t.p[i], b = t.p[i + 1], k = (d - t.s[i]) / (t.s[i + 1] - t.s[i] || 1); return { x: a[0] + (b[0] - a[0]) * k, y: a[1] + (b[1] - a[1]) * k, th: Math.atan2(b[1] - a[1], b[0] - a[0]) }; }
export const near = (t, x, y, from = 0, to = 1e9) => { let best = 1e9, s = 0; t.p.forEach((q, i) => { if (t.s[i] < from || t.s[i] > to) return; const d = Math.hypot(q[0] - x, q[1] - y); if (d < best) { best = d; s = t.s[i]; } }); return { s, d: best }; };
export const ROUTE = (() => { const o = [[-10, -46]]; arc(54, -36, 10, -90, 0, o); arc(RB.x, RB.y, RB.r, -78, 168, o); arc(-54, 36, 10, 90, 180, o); arc(-54, -36, 10, 180, 270, o); o.push([-18, -46]); return track(o); })();
export const ONCOMING = (() => { const o = []; arc(RB.x, RB.y, RB.r, 192, 258, o); arc(54, -36, 6, 0, -90, o); arc(-54, -36, 6, 270, 180, o); arc(-54, 36, 6, 180, 90, o); o.push([51, 42]); return track(o); })();
export const CROSSER = (() => { const o = [[8, 42]]; arc(RB.x, RB.y, RB.r, 192, 348, o); o.push([112, 42]); return track(o); })();
export const MARK = { zebra: near(ROUTE, 64, -4).s - 3, give: near(ROUTE, 64, 29).s, stop: near(ROUTE, -46, 46).s, out: near(ROUTE, 52, 46, 200).s, end: ROUTE.len };
export const LIMIT = 40;
