// Car size, physics and the ground it drives on. No drawing here, so it also runs in Node.
// Plan coordinates in metres: x east, y north. The car's position is its rear axle.
export const CAR = { L: 2.5, front: 3.3, rear: -0.75, half: 0.85, mass: 1050, wheel: 0.29, maxSteer: 0.61 };
const RATIO = { R: -14, N: 0, 1: 14.5, 2: 8, 3: 5.3, 4: 4, 5: 3.2 };
const G = 9.81;
export const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
export const smooth = (a, b, v) => { v = clamp((v - a) / (b - a), 0, 1); return v * v * (3 - 2 * v); };

// Hill used for the démarrage stage
export const HILL = { y0: 16, y1: 21, a: -14, b: 4, c: 10, d: 26, h: 2.2 };
export function hillAt(x) {
  if (x < HILL.a || x > HILL.d) return 0;
  const up = clamp((x - HILL.a) / (HILL.b - HILL.a), 0, 1), dn = clamp((HILL.d - x) / (HILL.d - HILL.c), 0, 1);
  const p = Math.min(up, dn);
  return HILL.h * (p < 0.08 ? p * p / 0.16 : p > 0.92 ? 1 - 0.04 - (1 - p) * (1 - p) / 0.16 + 0 : p - 0.04) / 0.96;
}
// The real area sits far east of the yard, so one height question serves both. area.js fills this in.
let areaHeight = null, siteHeight = () => 0; // the automated yard sits far west, site.js gives its height
export const setAreaHeight = f => { areaHeight = f; }, setSiteHeight = f => { siteHeight = f; };
export const groundAt = (x, y) => (areaHeight && x > 1500 ? areaHeight(x, y) : x < -1500 ? siteHeight(x, y) : y > HILL.y0 - 0.3 && y < HILL.y1 + 0.3 ? hillAt(x) : 0);

export function newCar(p) {
  return { x: p.x, y: p.y, th: p.th || 0, v: 0, steer: 0, thr: 0, brk: 0, clu: 0, hb: true, gear: 'N', belt: false, on: false, we: 0, ind: 0, haz: false, lamp: false, wipe: false, wet: false, ev: [] };
}
export const slopeOf = s => (groundAt(s.x + Math.cos(s.th) * CAR.L, s.y + Math.sin(s.th) * CAR.L) - groundAt(s.x, s.y)) / CAR.L;

export function move(s, dt) {
  s.th += s.v * Math.tan(s.steer * CAR.maxSteer) / CAR.L * dt;
  s.x += s.v * Math.cos(s.th) * dt; s.y += s.v * Math.sin(s.th) * dt;
}
export function physics(s, dt, auto) {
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
    let stop = 130 + s.brk * (s.wet ? 6000 : 8500) + (s.hb ? 5200 : 0) + (auto && s.gear === 'P' ? 9000 : 0);
    if (Math.abs(s.v) < 0.015 && stop >= Math.abs(F)) { s.v = 0; continue; }
    const dirV = Math.abs(s.v) < 0.015 ? Math.sign(F) : Math.sign(s.v);
    const nv = s.v + (F - dirV * stop - 0.7 * s.v * Math.abs(s.v)) / CAR.mass * h;
    s.v = s.v * nv < 0 && stop >= Math.abs(F) ? 0 : nv;
  }
  move(s, dt);
}
// Point in the car's own frame: [forward, left]
export function local(s, px, py) { const dx = px - s.x, dy = py - s.y, c = Math.cos(s.th), n = Math.sin(s.th); return [dx * c + dy * n, -dx * n + dy * c]; }
export function hits(s, px, py, r) { const [f, l] = local(s, px, py); return f > CAR.rear - r && f < CAR.front + r && Math.abs(l) < CAR.half + r; }
export function corners(s) {
  const c = Math.cos(s.th), n = Math.sin(s.th);
  return [[CAR.front, 1], [CAR.front, -1], [CAR.rear, 1], [CAR.rear, -1]].map(([f, k]) => [s.x + f * c - k * CAR.half * n, s.y + f * n + k * CAR.half * c]);
}
