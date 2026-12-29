// Real blades of grass around the car, with a few small flowers. They bend in the wind and shrink away in the distance.
// The ground is cut into squares of 16 m. A square is filled when the car comes near and used again elsewhere when it has gone.
import * as T from 'three';
import { LEVELS } from '../quality.js';

export const WIND = { value: 0 }; // seconds, for everything that moves in the wind
const SIDE = 16, MOST = 1600, seeded = s => () => (s = (s * 16807) % 2147483647) / 2147483647;
// One tuft: thin blades that lean outward, dark at the foot. The last pieces are small flowers, shown in only some tufts
function tuft(blades, joints) {
  const pos = [], tone = [], flower = [], ix = [], rnd = seeded(37 + blades);
  for (let i = 0; i < blades; i++) {
    const a = i * 2.4 + rnd(), r = 0.05 + 0.2 * Math.sqrt(i / blades), x = Math.cos(a) * r, z = Math.sin(a) * r, H = 0.62 + rnd() * 0.42, lean = 0.12 + rnd() * 0.34, t = a + (rnd() - 0.5) * 1.6, w = 0.017 + rnd() * 0.011, s = pos.length / 3, sx = -Math.sin(t) * w, sz = Math.cos(t) * w;
    for (let j = 0; j <= joints; j++) { const k = j / joints, o = lean * k * k, h = H * (k - 0.12 * k * k), c = 0.5 + 0.72 * k; for (const e of j === joints ? [0] : [1, -1]) { const q = e * (1 - 0.35 * k); pos.push(x + Math.cos(t) * o + sx * q, h, z + Math.sin(t) * o + sz * q); tone.push(c * (0.95 + 0.1 * k), c, c * (1 - 0.25 * k)); flower.push(0); } if (j) { const p = s + (j - 1) * 2; if (j === joints) ix.push(p, p + 1, p + 2); else ix.push(p, p + 1, p + 2, p + 1, p + 3, p + 2); } }
  }
  for (let i = 0; i < 3; i++) { const a = i * 2.2 + 0.4, r = 0.1 + i * 0.05, x = Math.cos(a) * r, z = Math.sin(a) * r, h = 0.86 + i * 0.09, w = 0.04; for (const [p, q] of [[1, 0], [0, 1]]) { const s = pos.length / 3; for (const [u, v] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) { pos.push(x + w * u * p, h + w * v * 0.7, z + w * u * q + w * v * 0.4); tone.push(1, 1, 1); flower.push(1); } ix.push(s, s + 1, s + 2, s, s + 2, s + 3); } }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(pos.map((v, i) => i % 3 === 1 ? 1 : v * 0.7), 3)); g.setAttribute('color', new T.Float32BufferAttribute(tone, 3)); g.setAttribute('flower', new T.Float32BufferAttribute(flower, 1)); g.setIndex(ix); return g;
}
let paint = null; const edge = { value: 40 };
function material() {
  if (paint) return paint; const m = paint = new T.MeshLambertMaterial({ vertexColors: true, side: T.DoubleSide, userData: { keep: true } });
  m.onBeforeCompile = s => {
    s.uniforms.wind = WIND; s.uniforms.edge = edge;
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute float flower; attribute vec4 bloom; uniform float wind; uniform float edge; varying vec3 vBloom; varying float vIsBloom;')
      .replace('#include <begin_vertex>', `#include <begin_vertex>
        vec3 root = (modelMatrix * instanceMatrix[3]).xyz; float away = distance(cameraPosition.xz, root.xz), left = 1.0 - smoothstep(edge * 0.62, edge, away);
        transformed *= mix(1.0, step(0.5, bloom.a), flower); transformed.y *= left; transformed.xz *= 1.0 + away * 0.035; vBloom = bloom.rgb; vIsBloom = flower;
        float gust = sin(wind * 1.3 + root.x * 0.21 + root.z * 0.17) * 0.6 + sin(wind * 2.9 + root.x * 0.9) * 0.25; transformed.x += gust * 0.11 * transformed.y * transformed.y; transformed.z += gust * 0.07 * transformed.y * transformed.y;`);
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vBloom; varying float vIsBloom;').replace('#include <color_fragment>', '#include <color_fragment>\nif (vIsBloom > 0.5) diffuseColor.rgb = vBloom;').replace('#include <normal_fragment_begin>', '#include <normal_fragment_begin>\nnormal = normalize(vNormal);');
  };
  return m;
}
const shapes = {}; // blades a tuft: shared by the yards and the real areas
const BLOOM = [[1, 1, 0.96], [1, 1, 0.96], [1, 0.84, 0.2], [0.95, 0.72, 0.9]];

// kindAt(x, y): 0 nothing, 1 mown, 2 wild. colour(x, y): the colour of the ground there. height(x, y, kind): where the ground is
export function makeGrass(group, { kindAt, colour, height }) {
  const M = new T.Matrix4(), Q = new T.Quaternion(), UP = new T.Vector3(0, 1, 0), P = new T.Vector3(), Z = new T.Vector3(), tint = new T.Color(), live = new Map(), free = []; let q = LEVELS.medium, lx = 1e9, ly = 1e9;
  const fresh = () => { const [, , blades, joints] = q.grass, m = new T.InstancedMesh(shapes[blades + ',' + joints] ||= tuft(blades, joints), material(), MOST); m.setColorAt(0, tint); m.geometry = m.geometry.clone(); m.geometry.setAttribute('bloom', new T.InstancedBufferAttribute(new Float32Array(MOST * 4), 4)); m.receiveShadow = true; m.layers.set(1); group.add(m); return m; };
  function fill(m, cx, cy) {
    const rnd = seeded((Math.abs(cx * 7919 + cy * 104729) % 2147483000) + 17), step = SIDE / Math.sqrt(MOST * q.grass[1]), cells = Math.floor(SIDE / step), bloom = m.geometry.attributes.bloom; for (let i = 0; i < 3; i++) rnd(); let n = 0, lo = 1e9, hi = -1e9;
    const order = Array.from({ length: cells * cells }, (_, i) => i); for (let i = order.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [order[i], order[j]] = [order[j], order[i]]; } // mixed, so a part of the list covers the whole square thinly
    for (const o of order) {
      const x = cx * SIDE + (o % cells + rnd()) * step, y = cy * SIDE + (Math.floor(o / cells) + rnd()) * step, kind = kindAt(x, y), a = rnd() * 6.28, r = rnd(), f = rnd(); if (!kind) continue;
      const patch = 0.5 + 0.5 * Math.sin(x * 0.19 + 2) * Math.cos(y * 0.23) , s = kind === 1 ? 0.13 + r * 0.05 : 0.2 + 0.2 * r + 0.26 * patch * patch, z = height(x, y, kind); lo = Math.min(lo, z); hi = Math.max(hi, z);
      m.setMatrixAt(n, M.compose(P.set(x, z - 0.02, -y), Q.setFromAxisAngle(UP, a), Z.set(kind === 1 ? 0.8 : 0.75 + s * 0.6, s, kind === 1 ? 0.8 : 0.75 + s * 0.6))); tint.copy(colour(x, y)).multiplyScalar(kind === 1 ? 0.84 + r * 0.24 : 0.98 + r * 0.42); if (kind === 2 && f > 0.86) tint.lerp(DRY, 0.45); m.setColorAt(n, tint);
      const b = BLOOM[Math.floor(f * 97) % 4]; bloom.setXYZW(n, b[0], b[1], b[2], f < (kind === 1 ? 0.012 : 0.1 * patch) ? 1 : 0); n++;
    }
    m.userData.full = n; m.instanceMatrix.needsUpdate = m.instanceColor.needsUpdate = bloom.needsUpdate = true; m.boundingSphere = new T.Sphere(new T.Vector3((cx + 0.5) * SIDE, n ? (lo + hi) / 2 : 0, -(cy + 0.5) * SIDE), SIDE * 0.75 + (n ? (hi - lo) / 2 : 0));
  }
  return {
    reach(level) { const changed = q.grass !== level.grass; q = level; edge.value = level.grass[0]; if (changed) { for (const m of [...live.values(), ...free]) { group.remove(m); m.geometry.dispose(); m.dispose(); } live.clear(); free.length = 0; } lx = 1e9; },
    follow(x, y) {
      if (Math.hypot(x - lx, y - ly) < 4) return; lx = x; ly = y; edge.value = q.grass[0]; const R = q.grass[0] + 3, want = new Set(), gap = (c, v) => Math.max(c * SIDE - v, 0, v - (c + 1) * SIDE);
      for (let a = Math.floor((x - R) / SIDE); a <= Math.floor((x + R) / SIDE); a++) for (let b = Math.floor((y - R) / SIDE); b <= Math.floor((y + R) / SIDE); b++) if (Math.hypot(gap(a, x), gap(b, y)) < R) want.add(a + ',' + b);
      for (const [k, m] of live) if (!want.has(k)) { live.delete(k); m.visible = false; free.push(m); }
      for (const k of want) { const [a, b] = k.split(',').map(Number); let m = live.get(k); if (!m) { m = free.pop() || fresh(); fill(m, a, b); live.set(k, m); } const d = Math.hypot(gap(a, x), gap(b, y)) / q.grass[0]; m.count = Math.ceil(m.userData.full * (d < 0.16 ? 1 : d < 0.45 ? 0.6 : 0.34)); m.visible = m.count > 0; }
    },
    count: () => [...live.values()].reduce((s, m) => s + m.count, 0)
  };
}
const DRY = new T.Color(0xa39a55);
