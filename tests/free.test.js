// Free drive in one of the real parts of Kigali. Run it with a name: node tests/free.test.js remera
import fs from 'node:fs';
import * as S from '../src/sim/index.js';
const name = process.argv[2] || 'kcc', area = S.loadArea(new Uint8Array(fs.readFileSync(`public/areas/${name}.bin`)).buffer), { x0, y0, size } = area;
const bad = [], check = (ok, what) => { console.log(ok ? 'ok  ' : 'BAD ', what); if (!ok) bad.push(what); };
const DT = 1 / 60, begin = o => { const r = S.newRun('free', { auto: true, ...o }); r.help = 'guide'; Object.assign(r.car, { on: true, belt: true, hb: false, gear: 'D' }); return r; }, kinds = r => new Set(r.faults.map(f => f.k));
const put = (r, q) => Object.assign(r.car, { x: q.x, y: q.y, th: q.th, v: 0, steer: 0 });

{ // The roads: the route is on them, and nearly all of them can be reached from the start
  let off = 0; for (let s = 0; s < S.ROUTE.len; s++) { const q = S.at(S.ROUTE, s); if (!S.onRoad(q.x, q.y)) off++; } check(off === 0, `the route lies on the roads (${off} points off)`);
  const n = Math.round(size), road = new Uint8Array(n * n); let all = 0; for (let v = 0; v < n; v++) for (let u = 0; u < n; u++) if (S.onRoad(x0 + u + 0.5, y0 + v + 0.5) && !S.inBuilding(x0 + u + 0.5, y0 + v + 0.5)) { road[v * n + u] = 1; all++; }
  const q = S.at(S.ROUTE, 0), todo = [Math.floor(q.y - y0) * n + Math.floor(q.x - x0)]; let got = 0; road[todo[0]] = 2;
  while (todo.length) { const i = todo.pop(), u = i % n; got++; for (const j of [u ? i - 1 : -1, u < n - 1 ? i + 1 : -1, i - n, i + n]) if (j >= 0 && j < n * n && road[j] === 1) { road[j] = 2; todo.push(j); } }
  check(got / all > 0.6, `${Math.round(got / all * 100)}% of the roads can be reached from the start (${Math.round(got / 1000)} of ${Math.round(all / 1000)} thousand m²)`);
}
{ // A learner who drives where the road goes, for five minutes, and turns off now and then
  const r = begin(), s = r.car; let far = 0, away = 0, jumps = 0, turn = 0, back = 0; const free = (a, d) => { let l = 0; while (l < d && [-1.1, 1.1].every(o => { const x = s.x + Math.cos(a) * (3.3 + l) - Math.sin(a) * o, y = s.y + Math.sin(a) * (3.3 + l) + Math.cos(a) * o; return S.onRoad(x, y) && !S.inBuilding(x, y) && x > x0 + 14 && x < x0 + size - 14 && y > y0 + 14 && y < y0 + size - 14; })) l += 1; return l; };
  for (let i = 0; i < 60 * 300; i++) {
    if (i % 6 === 0 && back <= 0) { let best = -1; for (let k = -10; k <= 10; k++) { const a = k * 0.09, l = free(s.th + a, 26) - Math.abs(a) * 5 + (a * turn > 0 ? 3 : 0); if (l > best) { best = l; r.aim = a; } } if (i % 900 === 0) turn = turn > 0 ? -1 : 1; if (best < 2.5) back = 3; }
    const want = back > 0 ? -1.8 : 5; if (back > 0) back -= DT; s.gear = back > 0 ? 'R' : 'D'; s.steer = S.clamp(back > 0 ? turn : r.aim * 1.6, -1, 1); s.thr = Math.abs(s.v) < Math.abs(want) ? 0.4 : 0; s.brk = back > 0 && s.v > 0.1 || back <= 0 && s.v < -0.1 ? 0.6 : 0;
    const x = s.x, y = s.y, had = r.faults.length; S.tick(r, DT); if (r.faults.length > had) back = 3; const m = Math.hypot(s.x - x, s.y - y); if (m > 0.4) jumps++; far += m; if (S.near(S.ROUTE, s.x, s.y).d > 8) away += m;
  }
  check(!r.done && !r.failed && far > 400 && jumps === 0, `five minutes of free drive: ${Math.round(far)} m, ${Math.round(away)} m of it away from the lesson's route`);
  check(!['lane', 'stop', 'signal', 'give', 'time'].some(k => kinds(r).has(k)), `no mistakes about a route (${[...kinds(r)]})`);
}
{ // Touching a house stops the car, and the learner can reverse away
  const r = begin(), h = area.buildings.filter(b => b.near && b.p.length === 4).find(b => { const [a, c] = b.p, l = Math.hypot(c[0] - a[0], c[1] - a[1]), o = [(c[1] - a[1]) / l, -(c[0] - a[0]) / l]; if (l < 6) return false; const m = [(a[0] + c[0]) / 2, (a[1] + c[1]) / 2]; for (let k = 0.6; k < 14; k += 0.5) for (const e of [-1.3, 0, 1.3]) { const x = m[0] + o[0] * k - o[1] * e, y = m[1] + o[1] * k + o[0] * e; if (S.inBuilding(x, y) || S.treesNear(x, y).some(t => Math.hypot(t.x - x, t.y - y) < 2)) return false; } b.go = { x: m[0] + o[0] * 9, y: m[1] + o[1] * 9, th: Math.atan2(-o[1], -o[0]) }; return m[0] > x0 + 60 && m[0] < x0 + size - 60 && m[1] > y0 + 60 && m[1] < y0 + size - 60 && Math.abs(S.slopeOf(b.go)) < 0.1; });
  put(r, h.go); r.car.v = 3; r.car.thr = 0.3; for (let i = 0; i < 300; i++) S.tick(r, DT); const hit = kinds(r).has('wall') && !r.failed && !S.corners(r.car).some(c => S.inBuilding(...c)), [x, y] = [r.car.x, r.car.y];
  r.car.gear = 'R'; r.car.thr = 0.3; for (let i = 0; i < 180; i++) S.tick(r, DT); check(hit && Math.hypot(r.car.x - x, r.car.y - y) > 1.5, 'a house stops the car, and the car can reverse away');
}
{ // The end of the map
  const r = begin(), y = y0 + size / 2; let x = x0 + 60; while (S.inBuilding(x, y)) x++; put(r, { x: x0 + 40, y, th: Math.PI }); const warned = S.coach({ ...r, car: { ...r.car, v: 3 } })[0] === 'turnBack'; put(r, { x: x0 + 14.5, y, th: Math.PI }); r.npcs = []; r.car.v = 3; const n = S.newRun('free', { auto: true }); n.car.x = x0 + 14; for (let i = 0; i < 240; i++) S.tick(r, DT);
  check(warned && r.car.x > x0 + 10 && (kinds(r).has('border') || kinds(r).has('wall')), 'the learner is warned before the end of the map and cannot leave it');
}
{ // Traffic alone for six minutes: nobody drives through anybody, and nobody waits for ever
  const r = begin({ busy: true }); r.car.gear = 'P'; put(r, { x: x0 + 20, y: y0 + 20, th: 0 }); let min = 99, stuck = 0; const last = new Map();
  for (let i = 0; i < 60 * 360; i++) { S.tick(r, DT); const on = r.npcs.filter(n => n.x !== undefined); if (i % 6) continue; for (let a = 0; a < on.length; a++) for (let b = 0; b < a; b++) min = Math.min(min, Math.hypot(on[a].x - on[b].x, on[a].y - on[b].y)); for (const n of r.npcs) { const l = last.get(n); if (!l || Math.abs(l.s - n.s) > 3) last.set(n, { s: n.s, t: r.t }); else stuck = Math.max(stuck, r.t - l.t); } }
  check(min > 1.8, `traffic never drives through itself (closest ${min.toFixed(1)} m)`); check(stuck < 60, `nobody waits longer than a minute (${stuck.toFixed(0)} s)`);
}
{ // The learner stands in the lane, also where the traffic comes in: nobody drives into the car
  let hit = 0; for (const s of [2, S.ONCOMING.len / 2]) { const r = begin({ busy: true }); r.npcs = r.npcs.filter(n => n.t !== S.ONCOMING || Math.abs(n.s - s) > 25); r.car.gear = 'P'; put(r, S.at(S.ONCOMING, s)); for (let i = 0; i < 60 * 90; i++) { S.tick(r, DT); if (r.npcs.some(n => n.x !== undefined && S.hits(r.car, n.x, n.y, 0.4))) hit++; } } check(hit === 0, `other vehicles wait behind a car that stands in the lane (${hit})`);
}
{ // Somebody walks over the crossing, and again when the learner comes back
  const r = begin(); r.npcs = []; let walks = 0; r.car.gear = 'P'; for (let k = 0; k < 2; k++) { put(r, S.at(S.ROUTE, S.MARK.zebra - 20)); for (let i = 0; i < 60 * 16; i++) { const was = r.ped.on; S.tick(r, DT); if (was && !r.ped.on) walks++; } put(r, { x: S.CROSS.x + 200, y: S.CROSS.y, th: 0 }); for (let i = 0; i < 20; i++) S.tick(r, DT); } check(walks === 2, `somebody crosses each time the learner comes (${walks})`);
}
if (bad.length) { console.error('\nFAILED:\n- ' + bad.join('\n- ')); process.exit(1); }
console.log(`\nFree drive in ${name} passes.`);
