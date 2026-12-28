// The real part of Kigali: hills, roads, brick pavements, striped kerbs, painted lines, buildings, plants and signs.
// Everything is cut into 256 m tiles, so the phone only draws what is in front of the car.
import * as T from 'three';
import { AREA, MARK, ROUTE, at, clamp, groundAt } from '../sim/index.js';
import { addBuildings } from './buildings.js';
import { addGuides, addPlates, boardMaker } from './boards.js';
import { addPlants } from './plants.js';
import { addLamps } from './lamps.js';
import { addLandmarks } from './landmarks.js';
import { addPlaces } from './places.js';
import { addFences } from './fences.js';
import { addCrowd } from './crowd.js';
import { signMaker } from './signs.js';
import { canopy } from './terrain.js';
import { MIRROR, useSky } from './light.js';

const TILE = 256, WALK = 0.12, DROP = 0.07; // pavement height, and how far the grass sits below the road edge

export function addArea(kit) {
  const { scene, pic } = kit, { head, d, x0, y0, size } = AREA, group = new T.Group(), N = head.n, C = head.cell, tiles = size / TILE;
  const land = new T.Group(); land.position.set(x0, 0, -y0); group.add(land); // inside this group, positions count from the south-west corner
  const h = (x, y) => groundAt(x + x0, y + y0);

  // Soft speckle, so near ground does not look like plastic
  const grain = (n, lo, hi, blot) => { const t = pic(n, n, (c, W) => { const im = c.createImageData(W, W); let s = 11; const rnd = () => (s = (s * 16807) % 2147483647) / 2147483647; for (let i = 0; i < W * W; i++) { const v = lo + (hi - lo) * rnd(); im.data.set([v, v, v, 255], i * 4); } c.putImageData(im, 0, 0); for (let i = 0; i < blot; i++) { const x = rnd() * W, y = rnd() * W, r = W / 12 + rnd() * W / 5, tone = rnd() < 0.5 ? '0,0,0' : '255,255,255', o = 0.03 + rnd() * 0.05; for (const a of [-W, 0, W]) for (const b of [-W, 0, W]) { const g = c.createRadialGradient(x + a, y + b, 0, x + a, y + b, r); g.addColorStop(0, `rgba(${tone},${o})`); g.addColorStop(1, `rgba(${tone},0)`); c.fillStyle = g; c.fillRect(0, 0, W, W); } } }); t.wrapS = t.wrapT = T.RepeatWrapping; return t; };
  const paint = (o, near, more) => new T.MeshLambertMaterial({ ...o, polygonOffset: near > 0, polygonOffsetFactor: -near / 2, polygonOffsetUnits: -near * 8, ...more });

  // Draws a mesh tile by tile. All tiles share the same points.
  const fine = []; // pavements, kerbs, flower beds and lines: too thin to see from far away
  function lay(pos, index, normal, material, order, extra = {}, small = false) {
    const share = { position: new T.BufferAttribute(pos, 3), normal: new T.BufferAttribute(normal, 3), ...extra }, bins = new Map();
    for (let i = 0; i < index.length; i += 3) { const a = index[i] * 3, k = clamp(Math.floor(pos[a] / TILE), 0, tiles - 1) + tiles * clamp(Math.floor(-pos[a + 2] / TILE), 0, tiles - 1); if (!bins.has(k)) bins.set(k, []); bins.get(k).push(index[i], index[i + 1], index[i + 2]); }
    const v = new T.Vector3();
    for (const list of bins.values()) {
      const g = new T.BufferGeometry(); for (const k in share) g.setAttribute(k, share[k]); g.setIndex(pos.length / 3 > 65535 ? new T.Uint32BufferAttribute(list, 1) : new T.Uint16BufferAttribute(list, 1));
      const b = new T.Box3(); for (const i of list) b.expandByPoint(v.fromArray(pos, i * 3)); g.boundingBox = b; g.boundingSphere = b.getBoundingSphere(new T.Sphere());
      const m = new T.Mesh(g, material); m.renderOrder = order; m.receiveShadow = true; if (small) m.layers.set(1); land.add(m); if (order >= -27) fine.push({ m, b }); // layer 1: too small to matter in the mirrors
    }
  }
  const uvOf = (pos, s) => { const uv = new Float32Array(pos.length / 3 * 2); for (let i = 0, j = 0; i < pos.length; i += 3) { uv[j++] = pos[i] / s; uv[j++] = -pos[i + 2] / s; } return new T.BufferAttribute(uv, 2); };
  const normalAt = (x, y) => { const e = 3, a = (h(x - e, y) - h(x + e, y)) / (2 * e), b = (h(x, y - e) - h(x, y + e)) / (2 * e), l = Math.hypot(a, 1, b); return [a / l, 1 / l, -b / l]; };

  // Hills
  const lawn = head.lawn, mown = new T.Color(0x648f45), green = new T.Color(0x71904a), deep = new T.Color(0x4a7538), dry = new T.Color(0x868d4c), soil = new T.Color(0xa9643e), k = new T.Color();
  const wave = (x, y, s) => 0.5 + 0.25 * Math.sin(x * s + 1.3) * Math.cos(y * s * 0.86) + 0.25 * Math.sin((x * 0.7 + y) * s * 0.61 + 0.6);
  const colour = (x, y, road) => { if (lawn && x > lawn[0] && x < lawn[2] && y > lawn[1] && y < lawn[3]) return k.copy(mown).lerp(deep, 0.35 * wave(y, x, 0.05)); k.copy(green).lerp(deep, wave(y, x, 0.013)).lerp(dry, 0.4 * wave(x + 400, y, 0.031) ** 2); if (wave(x, y + 90, 0.047) > 0.86) k.lerp(soil, 0.6); if (road) k.lerp(soil, 0.35); return k; };
  {
    // Away from roads, blocks of B x B squares become one big square. Points on their edges are lined up so no gaps show.
    const B = 4, n = N + 1, rough = new Uint8Array((N / B) ** 2).fill(1), Z = Float32Array.from(d.heights, v => v / 100);
    for (let r = 0; r < n; r++) for (let c = 0; c < n; c++) if (d.touched[r * n + c]) for (const a of [r - 1, r]) for (const b of [c - 1, c]) if (a >= 0 && b >= 0 && a < N && b < N) rough[Math.floor(a / B) * N / B + Math.floor(b / B)] = 0;
    for (let i = 0; i < rough.length; i++) if (rough[i]) { const o = Math.floor(i / (N / B)) * B * n + (i % (N / B)) * B; for (const [from, go] of [[o, 1], [o, n], [o + B * n, 1], [o + B, n]]) for (let j = 1; j < B; j++) Z[from + j * go] = Z[from] + (Z[from + B * go] - Z[from]) * j / B; }
    // Trodden earth around houses instead of grass
    const yard = new Uint8Array(n * n); for (const { p, near } of AREA.buildings) if (near) { const [a, b] = [0, 1].map(i => p.map(q => q[i])), c = v => clamp(v, 0, N); for (let r = c(Math.ceil((Math.min(...b) - y0 - 6) / C)); r <= c(Math.floor((Math.max(...b) - y0 + 6) / C)); r++) for (let q = c(Math.ceil((Math.min(...a) - x0 - 6) / C)); q <= c(Math.floor((Math.max(...a) - x0 + 6) / C)); q++) yard[r * n + q] = 1; }
    const pos = new Float32Array(n * n * 3), nor = new Float32Array(n * n * 3), col = new Float32Array(n * n * 3), ix = [];
    for (let r = 0; r < n; r++) for (let c = 0; c < n; c++) {
      const i = r * n + c, H = (a, b) => d.heights[clamp(a, 0, N) * n + clamp(b, 0, N)] / 100, a = (H(r, c - 1) - H(r, c + 1)) / (2 * C), b = (H(r - 1, c) - H(r + 1, c)) / (2 * C), l = Math.hypot(a, 1, b);
      pos.set([c * C, Z[i] - (d.touched[i] ? DROP : 0), -r * C], i * 3); nor.set([a / l, 1 / l, -b / l], i * 3); colour(c * C + head.x0, r * C + head.y0, d.touched[i] || yard[i]).toArray(col, i * 3);
      const big = r < N && c < N && rough[Math.floor(r / B) * N / B + Math.floor(c / B)];
      if (big) { if (r % B === 0 && c % B === 0) ix.push(i, i + B, i + B * n + B, i, i + B * n + B, i + B * n); } else if (r < N && c < N) ix.push(i, i + 1, i + n + 1, i, i + n + 1, i + n);
    }
    lay(pos, ix, nor, paint({ vertexColors: true, map: grain(256, 205, 255, 60) }, 0), -30, { color: new T.BufferAttribute(col, 3), uv: uvOf(pos, 9) });
  }
  { // The hills around, coarser, with a hole where the detailed square is. Cut into blocks, so those behind are not drawn
    const n = head.farN, F = head.farCell, g = new T.PlaneGeometry(1, 1, n, n), p = g.attributes.position, col = [], blocks = new Map(), BL = Math.ceil(n / 5), a = Math.round((head.x0 - head.farX0) / F), b = Math.round((head.y0 - head.farY0) / F), w = size / F;
    for (let r = 0; r <= n; r++) for (let c = 0; c <= n; c++) {
      const i = r * (n + 1) + c, x = head.farX0 + c * F, y = head.farY0 + r * F; p.setXYZ(i, x - head.x0, d.far[i] / head.farStep, head.y0 - y); colour(x, y).toArray(col, i * 3);
      if (r < n && c < n && !(c >= a && c < a + w && r >= b && r < b + w)) { const key = Math.floor(r / BL) * 5 + Math.floor(c / BL); if (!blocks.has(key)) blocks.set(key, []); blocks.get(key).push(i, i + 1, i + n + 2, i, i + n + 2, i + n + 1); }
    }
    g.setIndex([...blocks.values()].flat()); g.setAttribute('color', new T.Float32BufferAttribute(col, 3)); g.setAttribute('uv', uvOf(p.array, 150)); g.computeVertexNormals(); const far = paint({ vertexColors: true, map: canopy(pic) }, 0), v = new T.Vector3();
    for (const list of blocks.values()) { const q = new T.BufferGeometry(), box = new T.Box3(); for (const k of ['position', 'normal', 'color', 'uv']) q.setAttribute(k, g.attributes[k]); q.setIndex(list); for (const i of list) box.expandByPoint(v.fromBufferAttribute(p, i)); q.boundingBox = box; q.boundingSphere = box.getBoundingSphere(new T.Sphere()); const m = new T.Mesh(q, far); m.renderOrder = -31; land.add(m); }
  }

  // Roads and pavements, lying on the same triangles as the hills
  const asphalt = grain(512, 214, 250, 34); asphalt.anisotropy = 8; const tar = paint({ color: 0x54575b, map: asphalt }, 1);
  // Worn asphalt: broad paler and darker patches, and a soft shine of the sky when you look along the road
  tar.onBeforeCompile = s => { useSky(s); s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\n' + MIRROR).replace('#include <map_fragment>', '#include <map_fragment>\ndiffuseColor.rgb *= 0.62 + 0.5 * texture2D(map, vMapUv * 0.083).g * texture2D(map, vMapUv * 0.27 + 0.37).g;').replace('#include <opaque_fragment>', '{ float graze; vec3 seen = mirrored(normalize(normal), normalize(vViewPosition), graze); outgoingLight = mix(outgoingLight, seen * 0.7, 0.34 * graze); }\n#include <opaque_fragment>'); };
  const flat = (name, material, order, up, scale, small) => {
    const v = d[name + 'V'], n = v.length / 2, pos = new Float32Array(n * 3), nor = new Float32Array(n * 3);
    for (let i = 0; i < n; i++) { const x = v[i * 2] / head.step, y = v[i * 2 + 1] / head.step; pos.set([x, h(x, y) + up, -y], i * 3); nor.set(normalAt(x, y), i * 3); }
    lay(pos, d[name + 'I'], nor, material, order, { uv: uvOf(pos, scale) }, small);
  };
  flat('dirt', paint({ color: 0xb06a42, map: grain(256, 190, 255, 50) }, 1), -29, 0, 7);
  flat('asphalt', tar, -28, 0, 5);
  // Small paving bricks, laid in rows
  const brick = pic(256, 256, (c, W) => { let s = 3; const rnd = () => (s = (s * 16807) % 2147483647) / 2147483647; c.fillStyle = '#94705c'; c.fillRect(0, 0, W, W); for (let r = 0; r < 16; r++) for (let q = -1; q < 8; q++) { const t = 0.9 + rnd() * 0.2; c.fillStyle = `rgb(${166 * t},${103 * t},${81 * t})`; c.fillRect(q * 32 + (r % 2) * 16 + 1, r * 16 + 1, 30, 14); } }); brick.wrapS = brick.wrapT = T.RepeatWrapping; brick.anisotropy = 8;
  flat('walk', paint({ color: 0xffffff, map: brick }, 1), -27, WALK, 1.7);
  flat('grass', paint({ color: 0x6aa23f, map: grain(256, 200, 255, 30) }, 1), -27, WALK, 4, true);
  flat('bed', paint({ color: 0x55703a, map: grain(256, 150, 255, 90) }, 1), -27, WALK - 0.02, 2, true);
  { // Where the pavement ends at grass: a plain low edge
    const e = d.walkEdge, n = e.length / 4, pos = new Float32Array(n * 12), nor = new Float32Array(n * 12), ix = [];
    for (let i = 0; i < n; i++) { const [a, b, c, f] = Array.from(e.subarray(i * 4, i * 4 + 4), v => v / head.step), H = h(a, b), K = h(c, f), l = Math.hypot(c - a, f - b) || 1, q = i * 4; pos.set([a, H + WALK, -b, c, K + WALK, -f, a, H - DROP, -b, c, K - DROP, -f], i * 12); for (let j = 0; j < 4; j++) nor.set([(f - b) / l * 0.6, 0.8, (c - a) / l * 0.6], q * 3 + j * 3); ix.push(q, q + 2, q + 1, q + 1, q + 2, q + 3); }
    // Kerbs beside the road: black and white on the main streets, plain on the small ones. One picture holds both, painted in its upper half
    const look = pic(512, 128, c => {
      let s = 9; const rnd = () => (s = (s * 16807) % 2147483647) / 2147483647, chip = (y, tone, n, big) => { for (let i = 0; i < n; i++) { c.fillStyle = `rgba(${tone},${0.08 + rnd() * 0.3})`; c.fillRect(rnd() * 512, y + rnd() * 62, 2 + rnd() * big, 1 + rnd() * 4); } };
      c.fillStyle = '#e9e6dc'; c.fillRect(0, 0, 512, 64); c.fillStyle = '#25282b'; c.fillRect(0, 0, 256, 64); c.fillStyle = '#b3aea2'; c.fillRect(0, 64, 512, 64); chip(0, '120,112,100', 190, 26); chip(0, '196,190,178', 60, 12); chip(64, '90,84,76', 170, 24); // paint worn off by tyres, and dust
      for (const y of [0, 64]) for (let x = 0; x < 512; x += 256) { c.fillStyle = 'rgba(40,36,32,.75)'; c.fillRect(x, y, 3, 64); } }); look.wrapS = T.RepeatWrapping; look.anisotropy = 8;
    const k = d.kerb, m = k.length / 10, kp = new Float32Array(m * 18), kn = new Float32Array(m * 18), ku = new Float32Array(m * 12), ki = [], TOP = WALK + 0.025;
    for (let i = 0; i < m; i++) {
      const o = i * 10, [ax, ay, bx, by, cx, cy, ex, ey] = Array.from(k.subarray(o, o + 8), v => v / head.step), u = k[o + 8] / 200, row = k[o + 9] ? 0.75 : 0.25, L = Math.hypot(bx - ax, by - ay) || 1, nx = -(by - ay) / L, ny = (bx - ax) / L, A = h(ax, ay), B = h(bx, by), q = i * 6;
      kp.set([ax, A - 0.05, -ay, bx, B - 0.05, -by, ax, A + TOP, -ay, bx, B + TOP, -by, cx, h(cx, cy) + TOP, -cy, ex, h(ex, ey) + TOP, -ey], i * 18);
      kn.set([nx * 0.9, 0.44, -ny * 0.9, nx * 0.9, 0.44, -ny * 0.9, nx * 0.4, 0.92, -ny * 0.4, nx * 0.4, 0.92, -ny * 0.4, 0, 1, 0, 0, 1, 0], i * 18);
      for (let j = 0; j < 6; j++) { ku[(q + j) * 2] = u + (j % 2 ? L / 2 : 0); ku[(q + j) * 2 + 1] = row; }
      ki.push(q, q + 2, q + 1, q + 1, q + 2, q + 3); if (k[o + 9]) ki.push(q + 2, q + 4, q + 3, q + 3, q + 4, q + 5); // plain kerbs need no wide top
    }
    lay(pos, ix, nor, paint({ color: 0xc9c4b8, side: T.DoubleSide }, 0), -26, {}, true);
    lay(kp, ki, kn, paint({ map: look, side: T.DoubleSide }, 0), -26, { uv: new T.BufferAttribute(ku, 2) });
  }
  { // Painted lines: long ones are cut into short pieces that follow the slope
    const p = d.paint, pos = [], nor = [], ix = [];
    for (let i = 0; i < p.length; i += 5) {
      const [a, b, c, f, w] = Array.from(p.subarray(i, i + 5), v => v / 50), l = Math.hypot(c - a, f - b) || 1, nx = -(f - b) / l * w / 2, ny = (c - a) / l * w / 2, n = Math.max(1, Math.ceil(l / 1.6)), s = pos.length / 3;
      for (let j = 0; j <= n; j++) { const x = a + (c - a) * j / n, y = b + (f - b) * j / n; for (const g of [1, -1]) { pos.push(x + nx * g, h(x + nx * g, y + ny * g) + 0.012, -(y + ny * g)); nor.push(...normalAt(x, y)); } if (j) { const q = s + j * 2; ix.push(q - 2, q - 1, q, q - 1, q + 1, q); } }
    }
    lay(new Float32Array(pos), ix, new Float32Array(nor), paint({ color: 0xf4f1e6 }, 2), -25);
  }

  const houses = addBuildings(group), marks = addLandmarks(group), places = addPlaces(kit, group), fences = addFences(group);

  // Our practice signs, on the learner's right. None of them is on the map, so each one says so.
  const { S, txt } = signMaker(kit, group), boards = boardMaker(), plate = (c, w, t) => { c.fillStyle = '#ffd23e'; c.fillRect(0, 0, w, t); c.lineWidth = 6; c.strokeStyle = '#1b1a10'; c.strokeRect(5, 5, w - 10, t - 10); txt(c, 'IMYITOZO', w / 2, t * 0.33, 40, '#1b1a10'); txt(c, 'PRACTICE', w / 2, t * 0.7, 40, '#1b1a10'); }; // REVIEW
  const put = (s, name, side = 3.1) => { const q = at(ROUTE, s), x = q.x + Math.sin(q.th) * side, y = q.y - Math.cos(q.th) * side, face = q.th - Math.PI / 2; boards.post(x, y, 2.4); boards.board(x, y, face, boards.cell(name, 256, 256, S[name]), 0.8, 0.8, 2.15, 0.05, false); boards.board(x, y, face, boards.cell('practice', 256, 128, plate), 0.8, 0.4, 1.57); };
  put(22, 'limit'); put(MARK.stop + 0.6, 'stop', 3.4); put(MARK.stop + 40, 'limit'); put(MARK.zebra + 1, 'zebra'); if (MARK.ring) put(MARK.give - 26, 'ring'); put(MARK.give, 'give', 3.4); put(MARK.out + 45, 'limit');
  addPlates(boards, txt); addGuides(boards, txt, s => at(ROUTE, s)); boards.finish(group);
  const plants = addPlants(kit, group), lamps = addLamps(kit, group), crowd = addCrowd(group);
  let detail = Infinity, far = 1700; group.reach = level => { detail = level.detail; far = level.far + 60; plants.reach(level); lamps.reach(level); crowd.reach(level); };
  group.follow = (x, y) => { plants.follow(x, y); lamps.follow(x, y); crowd.follow(x, y); houses.follow(x, y, far); const see = Math.min(detail, 700); marks.follow(x, y, see); places.follow(x, y, see); fences.follow(x, y, see); const u = x - x0, v = y0 - y; for (const { m, b } of fine) m.visible = Math.hypot(Math.max(b.min.x - u, 0, u - b.max.x), Math.max(b.min.z - v, 0, v - b.max.z)) < detail; };
  scene.add(group);
  return group;
}
