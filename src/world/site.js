// The automated test yard as you see it: islands with striped kerbs, the slope, the bays, signs, a tower and a shelter.
// Shapes come from src/sim/site.js. How the things look is our own, after the police video. Nothing here is a plan of the real yard.
import * as T from 'three';
import { COURSE, EDGE, ISLANDS, RING, SBAY, SITE_X, SLOPE, SPOT, STBAY, ZIG, at, slopeAt } from '../sim/index.js';
import { makeGrass } from './grass.js';
import { join } from './mesh.js';
import { WARM, glows } from './light.js';
import { forest } from './plants.js';
import { signMaker } from './signs.js';
import { grain, paving, tarMaterial } from './surface.js';
import { land } from './terrain.js';

const TOP = 0.14, X = SITE_X, own = l => l.map(([x, y]) => [x - X, y]);
// Mown lawns on the islands: [x0, y0, x1, y1], and the round one in the middle of the roundabout
const LAWNS = [[-39, -26.4, 43, -23.6], [-47, -11, 49, -7.6], [-41.5, -7.6, -15.5, 0], [15.5, -7.6, 49, -2.4], [16, 12, 50, 23], [-48, 14, -34, 23], [-26, 12.5, -16.5, 23], [-34, 20, -26, 23]], ROUND = 4;
const lawnAt = (x, y) => Math.hypot(x, y - RING.y) < ROUND - 0.25 || LAWNS.some(q => x > q[0] + 0.15 && x < q[2] - 0.15 && y > q[1] - (q[1] === -7.6 ? 0.2 : -0.15) && y < q[3] + (q[3] === -7.6 ? 0.2 : -0.15));

export function addSite(kit, person) {
  const { mat, box, cyl, pic } = kit, group = new T.Group(), still = new T.Group(); group.position.x = X; group.add(still);
  let layer = -29; const shapeOf = p => { const s = new T.Shape(); p.forEach(([x, y], i) => i ? s.lineTo(x, y) : s.moveTo(x, y)); s.closePath(); return s; }, rect = (a, b, c, d) => [[a, b], [c, b], [c, d], [a, d]];
  const flat = (shapes, material, scale, up = 0) => { const g = new T.ShapeGeometry(shapes, 24), uv = g.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) / scale, uv.getY(i) / scale); g.rotateX(-Math.PI / 2); const m = new T.Mesh(g, material); m.position.y = up; if (!up) { material.depthWrite = false; m.renderOrder = layer += 0.02; } m.receiveShadow = true; group.add(m); return m; };
  const round = (p, r) => { const [[x0, y0], , [x1, y1]] = p, s = new T.Shape(); s.moveTo(x0 + r, y0); s.lineTo(x1 - r, y0); s.absarc(x1 - r, y0 + r, r, -Math.PI / 2, 0); s.lineTo(x1, y1 - r); s.absarc(x1 - r, y1 - r, r, 0, Math.PI / 2); s.lineTo(x0 + r, y1); s.absarc(x0 + r, y1 - r, r, Math.PI / 2, Math.PI); s.lineTo(x0, y0 + r); s.absarc(x0 + r, y0 + r, r, Math.PI, 1.5 * Math.PI); return s; };
  const lawn = new T.MeshLambertMaterial({ color: 0x5f9440, map: grain(pic, 256, 190, 255, 60) }), tar = tarMaterial(pic, 0x65635f), brick = new T.MeshLambertMaterial({ map: paving(pic) });

  // Around the yard: grass, a street with pavements, then the yard itself
  flat(shapeOf(rect(-108, -88, 108, 88)), lawn.clone(), 5);
  flat(round(rect(-71, -50, 71, 47), 9), brick.clone(), 3.4); flat(round(rect(-69.5, -48.5, 69.5, 45.5), 8), tar, 4); flat(round(rect(-63.5, -42, 63.5, 39), 4), brick.clone(), 3.4);
  flat(shapeOf(own(EDGE)), tar, 4);

  // White paint. Words lie on the road the way the driver reads them
  const paint = [], line = (x0, y0, x1, y1, w = 0.12) => { const d = Math.hypot(x1 - x0, y1 - y0), a = (x1 - x0) / d * w / 2, b = (y1 - y0) / d * w / 2; paint.push(shapeOf([[x0 - b, y0 + a], [x1 - b, y1 + a], [x1 + b, y1 - a], [x0 + b, y0 - a]])); };
  const dashed = (x0, y0, x1, y1, on = 3, off = 3, w = 0.12) => { const d = Math.hypot(x1 - x0, y1 - y0), u = (x1 - x0) / d, v = (y1 - y0) / d; for (let s = 0; s + on <= d; s += on + off) line(x0 + u * s, y0 + v * s, x0 + u * (s + on), y0 + v * (s + on), w); };
  const place = s => { const q = at(COURSE, s); return { x: q.x - X, y: q.y, th: q.th }; }, across = (s, from, to, w, dash) => { const q = place(s), c = Math.cos(q.th), n = Math.sin(q.th), a = [q.x - n * from, q.y + c * from], b = [q.x - n * to, q.y + c * to]; if (dash) dashed(...a, ...b, 0.55, 0.35, w); else line(...a, ...b, w); };
  line(-49, 6, -15.5, 6); line(15.5, 6, 50, 6); dashed(-52, 30.3, 51, 30.3); line(0, 21.5, 0, 25.4); dashed(-55.5, 9, -55.5, 27); dashed(-66.5, -44, -66.5, 41); dashed(66.5, -44, 66.5, 41); dashed(-62, -45.2, 62, -45.2); dashed(-62, 42.2, 62, 42.2);
  for (const o of [0.14, 0.38]) { // both bays have a double outline
    line(SBAY.x0 - X + o, SBAY.y1, SBAY.x0 - X + o, SBAY.y0 + o); line(SBAY.x1 - X - o, SBAY.y1, SBAY.x1 - X - o, SBAY.y0 + o); line(SBAY.x0 - X + o, SBAY.y0 + o, SBAY.x1 - X - o, SBAY.y0 + o);
    line(STBAY.x0 - X + o, STBAY.y0, STBAY.x0 - X + o, STBAY.y1 - o); line(STBAY.x1 - X - o, STBAY.y0, STBAY.x1 - X - o, STBAY.y1 - o); line(STBAY.x0 - X + o, STBAY.y1 - o, STBAY.x1 - X - o, STBAY.y1 - o);
  }
  dashed(SBAY.x0 - X, SBAY.y1, SBAY.x1 - X, SBAY.y1, 0.6, 0.6); dashed(STBAY.x0 - X, STBAY.y0, STBAY.x1 - X, STBAY.y0, 0.6, 0.6);
  for (const b of ZIG.bars) line(b.x - X, b.y0, b.x - X, b.y1, 0.3);
  for (const n of ['r1', 'r2', 'r3']) { let s = SPOT[n + 'Give']; while (s < SPOT[n + 'In'] && Math.hypot(place(s).x, place(s).y - RING.y) > 12.7) s += 0.1; across(s, 1.75, -2.1, 0.35, true); }
  across(2.9 + 1.4, 2.2, -2.2, 0.3); across(SPOT.finish, 2.4, -2.6, 0.3); across(SPOT.fast, 2, -2.6, 0.25); across(SPOT.slow, 2, -2.6, 0.25); across(SPOT.brake + 6, 2, -2.6, 0.12); across(SPOT.brakeEnd - 2, 2, -2.6, 0.12);
  for (const s of [66, 232, 300, 344, 386, 440, 486, 545, 640, 706, 770, 820]) { const q = place(s), c = Math.cos(q.th), n = Math.sin(q.th); paint.push(shapeOf([[0, 0.09], [1.5, 0.09], [1.5, 0.3], [2.6, 0], [1.5, -0.3], [1.5, -0.09], [0, -0.09]].map(([a, b]) => [q.x + a * c - b * n, q.y + a * n + b * c]))); }
  flat(paint, mat(0xf4f1e6), 1);
  const word = (text, x, y, th, long) => { const g = new T.PlaneGeometry(long * 0.3, 3.4), m = new T.Mesh(g, new T.MeshLambertMaterial({ transparent: true, depthWrite: false, map: pic(512, 512, c => { c.fillStyle = '#f4f1e6'; c.font = '800 200px Overpass, Arial, sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.setTransform(500 / c.measureText(text).width, 0, 0, 2.6, 256, 280); c.fillText(text, 0, 0); }) })); g.rotateX(-Math.PI / 2); m.rotation.y = th - Math.PI / 2; m.position.set(x, 0.004, -y); m.renderOrder = -20; group.add(m); };
  word('START', -33, -30, 0, 11); word('FINISH', -36, -35, 0, 11);

  // Islands with brick tops, lawns, and black and white kerbs one metre long
  flat(ISLANDS.map(l => shapeOf(own(l))), brick, 3.4, TOP); { const turf = lawn.clone(); turf.polygonOffset = true; turf.polygonOffsetFactor = -1; turf.polygonOffsetUnits = -4; const c = Array.from({ length: 36 }, (_, i) => [ROUND * Math.cos(i * 0.17453), RING.y + ROUND * Math.sin(i * 0.17453)]); flat([...LAWNS.map(q => rect(...q)), c].map(shapeOf), turf, 5, TOP + 0.01); }
  {
    const pos = [], nor = [], col = [], ix = [];
    for (const l of [...ISLANDS, EDGE]) {
      const p = own(l), n = p.length, at = [0]; for (let i = 0; i < n; i++) at.push(at[i] + Math.hypot(p[(i + 1) % n][0] - p[i][0], p[(i + 1) % n][1] - p[i][1]));
      const cuts = Math.max(2, Math.round(at[n] / 2) * 2), step = at[n] / cuts, spot = s => { s = (s + at[n]) % at[n]; let i = 0; while (i < n - 1 && at[i + 1] < s) i++; const a = p[i], b = p[(i + 1) % n], k = (s - at[i]) / (at[i + 1] - at[i] || 1), d = at[i + 1] - at[i] || 1; return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, -(b[1] - a[1]) / d, (b[0] - a[0]) / d]; };
      for (let j = 0; j < cuts; j++) { const parts = [spot(j * step + 0.005), spot((j + 0.5) * step), spot((j + 1) * step - 0.005)], v = j % 2 ? 0.045 : 0.82; for (let k = 0; k < 2; k++) { const A = parts[k], B = parts[k + 1]; for (const [o0, h0, o1, h1, side] of [[-0.1, -0.02, -0.08, TOP + 0.03, -1], [-0.08, TOP + 0.03, 0.12, TOP + 0.03, 0], [0.12, TOP + 0.03, 0.14, -0.02, 1]]) { const s = pos.length / 3; for (const [q, o, h] of [[A, o0, h0], [B, o0, h0], [B, o1, h1], [A, o1, h1]]) { pos.push(q[0] + q[2] * o, h, -(q[1] + q[3] * o)); nor.push(q[2] * side, side ? 0.35 : 1, -q[3] * side); col.push(v, v, v * 0.96); } ix.push(s, s + 1, s + 2, s, s + 2, s + 3); } } }
    }
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(nor, 3)); g.setAttribute('color', new T.Float32BufferAttribute(col, 3)); g.setIndex(ix); const m = new T.Mesh(g, new T.MeshLambertMaterial({ vertexColors: true, side: T.DoubleSide })); m.receiveShadow = true; group.add(m);
  }

  { // The slope, with stone walls and a white line near the top
    const n = 68, pos = [], uv = [], ix = [], wall = [], wuv = [], wi = [], rock = pic(256, 256, (c, W) => { let s = 21; const rnd = () => (s = (s * 16807) % 2147483647) / 2147483647; c.fillStyle = '#7d766a'; c.fillRect(0, 0, W, W); for (let r = 0; r < 8; r++) for (let q = -1; q < 6; q++) { const g = 0.75 + rnd() * 0.45; c.fillStyle = `rgb(${158 * g},${148 * g},${130 * g})`; c.beginPath(); c.roundRect(q * 48 + (r % 2) * 24 + rnd() * 5, r * 32 + 2, 42 + rnd() * 4, 27 + rnd() * 3, 8); c.fill(); } }); rock.wrapS = rock.wrapT = T.RepeatWrapping;
    for (let i = 0; i <= n; i++) {
      const x = SLOPE.a + (SLOPE.d - SLOPE.a) * i / n, h = slopeAt(x) + 0.006, u = x - X; pos.push(u, h, -SLOPE.y0, u, h, -SLOPE.y1); uv.push(u / 4, SLOPE.y0 / 4, u / 4, SLOPE.y1 / 4); if (i) { const k = i * 2; ix.push(k - 2, k, k - 1, k - 1, k, k + 1); }
      for (const y of [SLOPE.y0, SLOPE.y0 - 0.28, SLOPE.y1, SLOPE.y1 + 0.28]) wall.push(u, h + 0.3, -y, u, -0.02, -y), wuv.push(u / 2.2, h / 2.2, u / 2.2, 0); if (i) { const a = (i - 1) * 8, b = i * 8; for (const w of [0, 2, 4, 6]) wi.push(a + w, a + w + 1, b + w, a + w + 1, b + w + 1, b + w); for (const w of [0, 4]) wi.push(a + w, a + w + 2, b + w, a + w + 2, b + w + 2, b + w); }
    }
    const make = (p, t, i, m) => { const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(p, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(t, 2)); g.setIndex(i); g.computeVertexNormals(); const q = new T.Mesh(g, m); q.receiveShadow = true; group.add(q); return q; };
    make(pos, uv, ix, tarMaterial(pic, 0x77756f, { side: T.DoubleSide })); make(wall, wuv, wi, new T.MeshLambertMaterial({ map: rock, side: T.DoubleSide }));
    const lx = SLOPE.line, a = Math.atan2(slopeAt(lx + 0.5) - slopeAt(lx - 0.5), 1), l = box(0.3, 0.012, SLOPE.y1 - SLOPE.y0 - 0.3, mat(0xf4f1e6), lx - X, slopeAt(lx) + 0.012, -(SLOPE.y0 + SLOPE.y1) / 2, group); l.rotation.z = a;
  }

  // Slim posts at the free ends of the zigzag bars, easy to see from the seat
  for (const b of ZIG.bars) { const y = b.y1 === ZIG.y1 ? b.y0 + 0.1 : b.y1 - 0.1; for (let i = 0; i < 4; i++) cyl(0.045, 0.045, 0.24, mat(i % 2 ? 0xf2f0e8 : 0xd8372b), b.x - X, 0.12 + i * 0.24, -y, still, 8); }

  // Signs. The big boards say which stage begins. Every one of them says it is practice
  const { sign, S, txt } = signMaker(kit, group), signs = group.children.length, post = (s, face, h, w, t, side) => { const q = place(s); sign(q.x + Math.sin(q.th) * side, q.y - Math.cos(q.th) * side, q.th - Math.PI / 2, face, h, w, t); };
  const disc = (fill, edge, ink) => c => { c.beginPath(); c.arc(128, 128, 118, 0, 7); c.fillStyle = edge; c.fill(); c.beginPath(); c.arc(128, 128, 92, 0, 7); c.fillStyle = fill; c.fill(); txt(c, '20', 128, 138, 112, ink); };
  const plate = (c, w, h) => { c.fillStyle = '#ffd23e'; c.fillRect(0, 0, w, h); c.lineWidth = 6; c.strokeStyle = '#1b1a10'; c.strokeRect(5, 5, w - 10, h - 10); txt(c, 'IMYITOZO', w / 2, h * 0.33, 40, '#1b1a10'); txt(c, 'PRACTICE', w / 2, h * 0.7, 40, '#1b1a10'); }; // REVIEW
  const small = (s, face, side = 3.5) => { post(s, face, 2.3, 0.8, 0.8, side); post(s, plate, 1.72, 0.8, 0.4, side); };
  for (const n of ['r1', 'r2', 'r3']) { small(SPOT[n + 'Give'] - 7, S.ring); small(SPOT[n + 'Give'] + 1, S.give, 3.6); }
  small(SPOT.fast, disc('#1557a6', '#1557a6', '#fff'), 3.6); small(SPOT.slow, disc('#fff', '#c8201f', '#111'), 3.6);
  const stage = (s, n, text, side) => post(s, (c, w, h) => { c.fillStyle = '#0d4a8f'; c.fillRect(0, 0, w, h); c.lineWidth = 5; c.strokeStyle = '#fff'; c.strokeRect(6, 6, w - 12, h - 12); c.fillStyle = '#fff'; c.beginPath(); c.arc(w * 0.13, h * 0.42, h * 0.24, 0, 7); c.fill(); txt(c, String(n), w * 0.13, h * 0.44, 30, '#0d4a8f'); c.font = '800 30px Overpass, Arial, sans-serif'; txt(c, text, w * 0.6, h * 0.42, Math.min(32, 30 * w * 0.68 / c.measureText(text).width), '#fff'); txt(c, 'IMYITOZO · PRACTICE', w * 0.5, h * 0.82, 14, '#ffd23e'); }, 1.5, 2.3, 0.85, side); // REVIEW
  stage(7, 1, 'START', -4.4); stage(17, 2, 'SLOPE', -4.4); stage(SPOT.zig + 2, 3, 'ZIGZAG', 5.2); stage(SPOT.r1Give - 14, 4, 'ROUNDABOUT', 3.9); stage(SPOT.park - 9, 5, 'PARKING', 3.6); stage(SPOT.brake + 1, 6, 'EMERGENCY BRAKE', 4.4); stage(SPOT.tee - 8, 7, 'T-COURSE', 4); stage(SPOT.gear, 8, 'GEAR', 4.4); stage(SPOT.finish - 12, 9, 'FINISH', 4.4);
  for (const g of group.children.slice(signs)) g.traverse(o => { if (o.isMesh) o.castShadow = false; });

  // A wall round the yard, lamps, a tower with a glass room, and a blue shelter where people wait
  const cream = mat(0xe9dcc2), cap = mat(0xb5532f), steel = mat(0x8b949a), blue = mat(0x2766a8), pale = mat(0xf1efe8);
  for (const [w, d, x, y] of [[125, 0.25, 0, 38], [125, 0.25, 0, -40.6], [0.25, 78.6, 62.5, -1.3], [0.25, 60, -62.5, 8], [0.25, 8, -62.5, -36.6]]) { box(w, 1.3, d, cream, x, 0.65, -y, still).castShadow = true; box(w + 0.15, 0.12, d + 0.15, cap, x, 1.35, -y, still); }
  const glow = glows(pic); for (const [x, y] of [[-44, -25], [-12, -25], [20, -25], [44, -9], [-30, -9], [8, -10], [30, 22], [-20, 22], [-46, 22], [48, 14]]) { cyl(0.06, 0.1, 7.5, steel, x, 3.85, -y, still, 8); for (const k of [-1, 1]) { box(1.5, 0.07, 0.1, steel, x + k * 0.75, 7.5, -y, still); box(0.6, 0.07, 0.24, pale, x + k * 1.5, 7.46, -y, still); glow.ball(x + k * 1.5, 7.35, -y, 1.6, WARM); glow.pool(x + k * 2, y, 11, WARM, 0.6); } } group.add(glow.mesh());
  {
    const x = 34, y = -6.4, pane = new T.MeshLambertMaterial({ color: 0x3f5f70 }); box(3.2, 4.6, 3.2, pale, x, 2.3, -y, still).castShadow = true; box(3.3, 0.5, 3.3, blue, x, 3.9, -y, still); box(1, 2, 0.08, mat(0x5a4a3c), x, 1.14, -y + 1.62, still); box(4.6, 0.2, 4.6, pale, x, 4.7, -y, still); box(4, 1.5, 4, pane, x, 5.55, -y, still); for (const a of [-2, 0, 2]) for (const b of [-2, 2]) { box(0.1, 1.5, 0.1, pale, x + a, 5.55, -y + b, still); box(0.1, 1.5, 0.1, pale, x + b, 5.55, -y + a, still); } box(5, 0.22, 5, blue, x, 6.42, -y, still).castShadow = true; for (const a of [-2.25, 2.25]) { box(4.6, 0.05, 0.05, steel, x, 5.2, -y + a, still); box(0.05, 0.05, 4.6, steel, x + a, 5.2, -y, still); } cyl(0.03, 0.03, 2.2, steel, x + 1.6, 7.6, -y, still, 6);
    const sx = -44.6, sy = -5.4; box(4.6, 0.14, 7.6, blue, sx, 2.85, -sy, still).castShadow = true; for (const a of [-2, 2]) for (const b of [-3.4, 0, 3.4]) cyl(0.05, 0.05, 2.7, steel, sx + a, 1.5, -sy + b, still, 8); box(0.05, 1.1, 7, pane, sx - 2, 1.2, -sy, still); for (const b of [-2.2, 0, 2.2]) { box(0.45, 0.07, 1.9, mat(0x8a5a33), sx - 1.3, 0.6, -sy + b, still); box(0.08, 0.46, 1.7, steel, sx - 1.3, 0.36, -sy + b, still); }
    for (let i = 0; i < 5; i++) { const p = person({ bun: i % 2 }); p.position.set(sx + 0.2 + (i % 2) * 0.9, TOP, -sy - 2.8 + i * 1.35); p.rotation.y = -0.3 + i * 0.25; still.add(p); }
    const o = person({ shirt: 0x24495c, vest: true }); o.position.set(-31, TOP, 24.4); o.rotation.y = -1.4; still.add(o); // the helper at the start
  }
  still.traverse(o => { if (o.isMesh && o.position.y > 0.3) o.castShadow = true; }); join(still, []);

  // Trees and grass
  const trees = [[0, RING.y, 0, 0.8]]; for (let x = -34; x < 44; x += 13) trees.push([x, -25, 4, 0.8]); for (const [x, y, k, s] of [[-36, -4, 1, 0.8], [-22, -5, 2, 0.85], [22, -6, 1, 0.75], [45, -5, 2, 0.85], [22, 17.5, 1, 0.9], [34, 18, 2, 1], [45, 19, 1, 0.8], [-44, 19, 1, 0.85], [-22, 17, 0, 0.85], [-37, 18, 4, 1.1], [20, 13.6, 4, 0.8], [40, 13.8, 4, 0.9], [-19, -9, 4, 0.9], [14, -9.4, 4, 0.9]]) trees.push([x, y, k, s]);
  for (let x = -58; x <= 58; x += 11.6) { trees.push([x, 50, x % 3 ? 1 : 0, 1]); } for (let i = 0; i < 26; i++) trees.push([-60 + i * 4.8, 39.2, 4, 0.7 + (i % 3) * 0.12]);
  const wood = forest(kit, group, trees.map(([x, y, kind, size]) => ({ x, y, kind, size })), (x, y) => lawnAt(x, y) ? TOP : 0);
  const GREEN = new T.Color(0x67a03f), WILD = new T.Color(0x648a45), grass = makeGrass(group, { kindAt: (x, y) => lawnAt(x, y) ? 1 : Math.abs(x) > 71.3 || y > 47.3 || y < -50.3 ? 2 : 0, colour: (x, y) => lawnAt(x, y) ? GREEN : WILD, height: (x, y, kind) => kind === 1 ? TOP : land(x, y) });
  group.reach = q => { wood.reach(q); grass.reach(q); }; group.follow = (x, y) => { wood.follow(x - X, y); grass.follow(x - X, y); };
  return group;
}
