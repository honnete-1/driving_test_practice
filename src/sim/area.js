// The real roads for the circulation lesson. Reads the file made by tools/build-area, so it also runs in Node.
// The area is placed AREA_X metres east of the practice yard, so both can share one set of coordinates.
import { clamp, setAreaHeight } from './car.js';
import { at, near, track } from './layout.js';

export const AREA_X = 3000;
export let AREA = null, ROUTE = null, ONCOMING = null, CROSSER = null, MARK = null, CROSS = null;
const KINDS = { Int16Array, Int32Array, Uint8Array, Uint16Array, Uint32Array };

// Height on the same triangles that are drawn: each square is cut from south-west to north-east
function heightOn(g, n, cell, x0, y0) {
  return (x, y) => {
    const u = clamp((x - x0) / cell, 0, n - 1e-6), v = clamp((y - y0) / cell, 0, n - 1e-6), c = Math.floor(u), r = Math.floor(v), a = u - c, b = v - r, q = r * (n + 1) + c;
    const sw = g[q], se = g[q + 1], nw = g[q + n + 1], ne = g[q + n + 2];
    return (a > b ? sw + (se - sw) * a + (ne - se) * b : sw + (ne - nw) * a + (nw - sw) * b) / 100;
  };
}
export function loadArea(buffer) {
  const n = new DataView(buffer).getUint32(0, true), head = JSON.parse(new TextDecoder().decode(new Uint8Array(buffer, 4, n))), d = {};
  for (const [k, [kind, from, len]] of Object.entries(head.arrays)) d[k] = new KINDS[kind](buffer, 4 + n + from, len);
  const x0 = head.x0 + AREA_X, y0 = head.y0, size = head.cell * head.n, fx = head.farX0 + AREA_X, fy = head.farY0;
  const inner = heightOn(d.heights, head.n, head.cell, x0, y0), outer = heightOn(d.far, head.farN, head.farCell, fx, fy);
  setAreaHeight((x, y) => (x >= x0 && x <= x0 + size && y >= y0 && y <= y0 + size ? inner : outer)(x, y));
  const road = a => { const p = []; for (let i = 0; i < a.length; i += 2) p.push([a[i] / 1000 + AREA_X, a[i + 1] / 1000]); return track(p); };
  ROUTE = road(d.route); ONCOMING = road(d.oncoming); CROSSER = road(d.crosser);
  // The crossing: its centre, the way the learner drives (u), and the learner's right-hand side (r)
  const { c, u, hw } = head.crossing; CROSS = { x: c[0] + AREA_X, y: c[1], u, r: [u[1], -u[0]], hw, oncoming: near(ONCOMING, c[0] + AREA_X, c[1]).s };
  MARK = { stop: head.marks.stop, zebra: head.marks.zebra - 3, give: head.marks.give, out: head.marks.out, end: ROUTE.len };
  // Where the crossing traffic in the roundabout meets the learner's path
  let s = MARK.give; while (s < MARK.out) { const q = at(ROUTE, s), m = near(CROSSER, q.x, q.y); if (m.d < 0.9) { MARK.merge = m.s; break; } s += 0.5; }
  AREA = { head, d, x0, y0, size };
  return AREA;
}
