// The real part of Kigali: hills, roads, pavements, painted lines, buildings and our practice signs.
// Everything is cut into 256 m tiles, so the phone only draws what is in front of the car.
import * as T from 'three';
import { AREA, MARK, ROUTE, at, clamp, groundAt } from '../sim/index.js';
import { addBuildings } from './buildings.js';
import { signMaker } from './signs.js';

const TILE = 256, WALK = 0.12, DROP = 0.07; // pavement height, and how far the grass sits below the road edge

export function addArea(kit) {
  const { scene, pic } = kit, { head, d, x0, y0, size } = AREA, group = new T.Group(), N = head.n, C = head.cell, tiles = size / TILE;
  const land = new T.Group(); land.position.set(x0, 0, -y0); group.add(land); // inside this group, positions count from the south-west corner
  const h = (x, y) => groundAt(x + x0, y + y0);

  // Soft speckle, so near ground does not look like plastic
  const grain = (n, lo, hi, blot) => { const t = pic(n, n, (c, W) => { const im = c.createImageData(W, W); let s = 11; const rnd = () => (s = (s * 16807) % 2147483647) / 2147483647; for (let i = 0; i < W * W; i++) { const v = lo + (hi - lo) * rnd(); im.data.set([v, v, v, 255], i * 4); } c.putImageData(im, 0, 0); for (let i = 0; i < blot; i++) { const x = rnd() * W, y = rnd() * W, r = W / 12 + rnd() * W / 5, tone = rnd() < 0.5 ? '0,0,0' : '255,255,255', o = 0.03 + rnd() * 0.05; for (const a of [-W, 0, W]) for (const b of [-W, 0, W]) { const g = c.createRadialGradient(x + a, y + b, 0, x + a, y + b, r); g.addColorStop(0, `rgba(${tone},${o})`); g.addColorStop(1, `rgba(${tone},0)`); c.fillStyle = g; c.fillRect(0, 0, W, W); } } }); t.wrapS = t.wrapT = T.RepeatWrapping; return t; };
  const paint = (o, near, more) => new T.MeshLambertMaterial({ ...o, polygonOffset: near > 0, polygonOffsetFactor: -near / 2, polygonOffsetUnits: -near * 8, ...more });

  // Draws a mesh tile by tile. All tiles share the same points.
  function lay(pos, index, normal, material, order, extra = {}) {
    const share = { position: new T.BufferAttribute(pos, 3), normal: new T.BufferAttribute(normal, 3), ...extra }, bins = new Map();
    for (let i = 0; i < index.length; i += 3) { const a = index[i] * 3, k = clamp(Math.floor(pos[a] / TILE), 0, tiles - 1) + tiles * clamp(Math.floor(-pos[a + 2] / TILE), 0, tiles - 1); if (!bins.has(k)) bins.set(k, []); bins.get(k).push(index[i], index[i + 1], index[i + 2]); }
    const v = new T.Vector3();
    for (const list of bins.values()) {
      const g = new T.BufferGeometry(); for (const k in share) g.setAttribute(k, share[k]); g.setIndex(pos.length / 3 > 65535 ? new T.Uint32BufferAttribute(list, 1) : new T.Uint16BufferAttribute(list, 1));
      const b = new T.Box3(); for (const i of list) b.expandByPoint(v.fromArray(pos, i * 3)); g.boundingBox = b; g.boundingSphere = b.getBoundingSphere(new T.Sphere());
      const m = new T.Mesh(g, material); m.renderOrder = order; m.receiveShadow = true; land.add(m);
    }
  }
  const uvOf = (pos, s) => { const uv = new Float32Array(pos.length / 3 * 2); for (let i = 0, j = 0; i < pos.length; i += 3) { uv[j++] = pos[i] / s; uv[j++] = -pos[i + 2] / s; } return new T.BufferAttribute(uv, 2); };
  const normalAt = (x, y) => { const e = 3, a = (h(x - e, y) - h(x + e, y)) / (2 * e), b = (h(x, y - e) - h(x, y + e)) / (2 * e), l = Math.hypot(a, 1, b); return [a / l, 1 / l, -b / l]; };

  // Hills
  const green = new T.Color(0x6d9f42), deep = new T.Color(0x437a35), dry = new T.Color(0x9a9450), soil = new T.Color(0xa9643e), k = new T.Color();
  const wave = (x, y, s) => 0.5 + 0.25 * Math.sin(x * s + 1.3) * Math.cos(y * s * 0.86) + 0.25 * Math.sin((x * 0.7 + y) * s * 0.61 + 0.6);
  const colour = (x, y, road) => { k.copy(green).lerp(deep, wave(y, x, 0.013)).lerp(dry, 0.4 * wave(x + 400, y, 0.031) ** 2); if (wave(x, y + 90, 0.047) > 0.86) k.lerp(soil, 0.6); if (road) k.lerp(soil, 0.35); return k; };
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
  { // The hills around, coarser, with a hole where the detailed square is
    const n = head.farN, F = head.farCell, g = new T.PlaneGeometry(1, 1, n, n), p = g.attributes.position, col = [], ix = [], a = Math.round((head.x0 - head.farX0) / F), b = Math.round((head.y0 - head.farY0) / F), w = size / F;
    for (let r = 0; r <= n; r++) for (let c = 0; c <= n; c++) {
      const i = r * (n + 1) + c, x = head.farX0 + c * F, y = head.farY0 + r * F; p.setXYZ(i, x - head.x0, d.far[i] / 100, head.y0 - y); colour(x, y).toArray(col, i * 3);
      if (r < n && c < n && !(c >= a && c < a + w && r >= b && r < b + w)) ix.push(i, i + 1, i + n + 2, i, i + n + 2, i + n + 1);
    }
    g.setIndex(ix); g.setAttribute('color', new T.Float32BufferAttribute(col, 3)); g.computeVertexNormals(); const m = new T.Mesh(g, paint({ vertexColors: true }, 0)); m.renderOrder = -31; land.add(m);
  }

  // Roads and pavements, lying on the same triangles as the hills
  const asphalt = grain(256, 196, 255, 26), flat = (name, material, order, up, scale) => {
    const v = d[name + 'V'], n = v.length / 2, pos = new Float32Array(n * 3), nor = new Float32Array(n * 3);
    for (let i = 0; i < n; i++) { const x = v[i * 2] / head.step, y = v[i * 2 + 1] / head.step; pos.set([x, h(x, y) + up, -y], i * 3); nor.set(normalAt(x, y), i * 3); }
    lay(pos, d[name + 'I'], nor, material, order, { uv: uvOf(pos, scale) });
  };
  flat('dirt', paint({ color: 0xb06a42, map: grain(256, 190, 255, 50) }, 1), -29, 0, 7);
  flat('asphalt', paint({ color: 0x5d6063, map: asphalt }, 1), -28, 0, 5);
  flat('walk', paint({ color: 0xb58f78, map: asphalt }, 1), -27, WALK, 3);
  { // Kerb faces between road and pavement
    const e = d.walkEdge, n = e.length / 4, pos = new Float32Array(n * 12), nor = new Float32Array(n * 12), ix = [];
    for (let i = 0; i < n; i++) { const [a, b, c, f] = Array.from(e.subarray(i * 4, i * 4 + 4), v => v / head.step), H = h(a, b), K = h(c, f), l = Math.hypot(c - a, f - b) || 1, q = i * 4; pos.set([a, H + WALK, -b, c, K + WALK, -f, a, H - DROP, -b, c, K - DROP, -f], i * 12); for (let j = 0; j < 4; j++) nor.set([(f - b) / l * 0.6, 0.8, (c - a) / l * 0.6], q * 3 + j * 3); ix.push(q, q + 2, q + 1, q + 1, q + 2, q + 3); }
    lay(pos, ix, nor, paint({ color: 0xc9c4b8, side: T.DoubleSide }, 0), -26);
  }
  { // Painted lines: long ones are cut into short pieces that follow the slope
    const p = d.paint, pos = [], nor = [], ix = [];
    for (let i = 0; i < p.length; i += 5) {
      const [a, b, c, f, w] = Array.from(p.subarray(i, i + 5), v => v / 50), l = Math.hypot(c - a, f - b) || 1, nx = -(f - b) / l * w / 2, ny = (c - a) / l * w / 2, n = Math.max(1, Math.ceil(l / 1.6)), s = pos.length / 3;
      for (let j = 0; j <= n; j++) { const x = a + (c - a) * j / n, y = b + (f - b) * j / n; for (const g of [1, -1]) { pos.push(x + nx * g, h(x + nx * g, y + ny * g) + 0.012, -(y + ny * g)); nor.push(...normalAt(x, y)); } if (j) { const q = s + j * 2; ix.push(q - 2, q - 1, q, q - 1, q + 1, q); } }
    }
    lay(new Float32Array(pos), ix, new Float32Array(nor), paint({ color: 0xf4f1e6 }, 2), -25);
  }

  addBuildings(group);

  // Our practice signs, on the learner's right. None of them is on the map, so each one says so.
  const { sign, S, txt } = signMaker(kit, group), plate = (c, w, t) => { c.fillStyle = '#ffd23e'; c.fillRect(0, 0, w, t); c.lineWidth = 6; c.strokeStyle = '#1b1a10'; c.strokeRect(5, 5, w - 10, t - 10); txt(c, 'IMYITOZO', w / 2, t * 0.33, 40, '#1b1a10'); txt(c, 'PRACTICE', w / 2, t * 0.7, 40, '#1b1a10'); }; // REVIEW
  const put = (s, f, side = 3.1) => { const q = at(ROUTE, s), x = q.x + Math.sin(q.th) * side, y = q.y - Math.cos(q.th) * side, face = q.th - Math.PI / 2; sign(x, y, face, f); sign(x, y, face, plate, 1.72, 0.8, 0.4); };
  put(22, S.limit); put(MARK.stop + 0.6, S.stop, 3.4); put(MARK.stop + 40, S.limit); put(MARK.zebra + 1, S.zebra); put(MARK.give - 26, S.ring); put(MARK.give, S.give, 3.4); put(MARK.out + 45, S.limit);
  scene.add(group);
  return group;
}
