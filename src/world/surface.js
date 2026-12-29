// Pictures and paints for the ground: soft speckle, asphalt with small stones, paving bricks, and a map of where grass may grow.
import { WET } from './rain.js';
import * as T from 'three';
import { MIRROR, useSky } from './light.js';

const seeded = s => () => (s = (s * 16807) % 2147483647) / 2147483647;
// Every picture is painted once and then shared: painting is slow on phones
const made = new Map(), once = (key, make) => { if (!made.has(key)) made.set(key, make()); return made.get(key); };
const repeat = t => { t.wrapS = t.wrapT = T.RepeatWrapping; return t; };
// Soft speckle, so near ground does not look like plastic
export const grain = (pic, ...o) => once('grain' + o, () => speckle(pic, ...o));
function speckle(pic, n, lo, hi, blot) {
  return repeat(pic(n, n, (c, W) => {
    const im = c.createImageData(W, W), rnd = seeded(11); for (let i = 0; i < W * W; i++) { const v = lo + (hi - lo) * rnd(); im.data.set([v, v, v, 255], i * 4); } c.putImageData(im, 0, 0);
    for (let i = 0; i < blot; i++) { const x = rnd() * W, y = rnd() * W, r = W / 12 + rnd() * W / 5, tone = rnd() < 0.5 ? '0,0,0' : '255,255,255', o = 0.03 + rnd() * 0.05; for (const a of [-W, 0, W]) for (const b of [-W, 0, W]) { const g = c.createRadialGradient(x + a, y + b, 0, x + a, y + b, r); g.addColorStop(0, `rgba(${tone},${o})`); g.addColorStop(1, `rgba(${tone},0)`); c.fillStyle = g; c.fillRect(0, 0, W, W); } }
  }));
}
// Asphalt: dark tar with light and dark stones, the size of a fingertip. The picture covers 4 m
function stones(pic) {
  const t = repeat(pic(1024, 1024, (c, W) => {
    const im = c.createImageData(W, W), rnd = seeded(29), v = new Float32Array(W * W); for (let i = 0; i < v.length; i++) v[i] = 128 + (rnd() - 0.5) * 44;
    for (let i = 0; i < 52000; i++) { const x = Math.floor(rnd() * W), y = Math.floor(rnd() * W), r = rnd() < 0.2 ? 2 : 1, q = rnd(), tone = q < 0.52 ? -30 - rnd() * 26 : q < 0.93 ? 22 + rnd() * 34 : 62 + rnd() * 40; for (let a = -r; a <= r; a++) for (let b = -r; b <= r; b++) if (a * a + b * b <= r * r) v[((y + b + W) % W) * W + (x + a + W) % W] = 128 + tone * (a + b < 0 ? 1 : 0.7); }
    for (let i = 0; i < v.length; i++) im.data.set([v[i], v[i], v[i], 255], i * 4); c.putImageData(im, 0, 0);
  })); t.anisotropy = 8; return t;
}
// Worn asphalt: broad paler and darker patches, stones, and a soft shine of the sky when you look along the road
export function tarMaterial(pic, colour, extra = {}) {
  const m = new T.MeshLambertMaterial({ color: colour, map: once('stones', () => stones(pic)), ...extra }), wide = { value: grain(pic, 256, 214, 250, 40) };
  m.onBeforeCompile = s => { s.uniforms.wide = wide; s.uniforms.wet = WET; useSky(s); s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nuniform sampler2D wide; uniform float wet;\n' + MIRROR)
    .replace('#include <map_fragment>', '{ float small = texture2D(map, vMapUv).g, big = texture2D(wide, vMapUv * 0.071).g * texture2D(wide, vMapUv * 0.23 + 0.37).g; diffuseColor.rgb *= (0.3 + 1.4 * small) * (0.5 + 0.62 * big); diffuseColor.rgb = mix(diffuseColor.rgb, diffuseColor.rgb * vec3(1.13, 1.03, 0.9), smoothstep(0.8, 0.93, texture2D(wide, vMapUv * 0.031 + 0.2).g)); }')
    .replace('#include <opaque_fragment>', '{ float graze; vec3 seen = mirrored(normalize(normal), normalize(vViewPosition), graze); outgoingLight = mix(outgoingLight * (1.0 - 0.32 * wet), seen * mix(0.62, 0.85, wet), mix(0.26 * graze, 0.08 + 0.62 * graze, wet)); }\n#include <opaque_fragment>'); };
  m.customProgramCacheKey = () => 'tar'; return m;
}
export const paving = pic => once('paving', () => bricks(pic));
function bricks(pic, base = [166, 103, 81], gap = '#94705c') {
  const t = repeat(pic(512, 512, (c, W) => { const rnd = seeded(3); c.fillStyle = gap; c.fillRect(0, 0, W, W); for (let r = 0; r < 32; r++) for (let q = -1; q < 16; q++) { const k = 0.82 + rnd() * 0.3; c.fillStyle = `rgb(${base.map(v => v * k).join()})`; c.fillRect(q * 32 + (r % 2) * 16 + 1, r * 16 + 1, 30, 14); c.fillStyle = `rgba(255,240,220,${0.05 + rnd() * 0.08})`; c.fillRect(q * 32 + (r % 2) * 16 + 1, r * 16 + 1, 30, 2); } for (let i = 0; i < 900; i++) { c.fillStyle = `rgba(50,36,28,${rnd() * 0.12})`; c.fillRect(rnd() * W, rnd() * W, 2 + rnd() * 14, 2 + rnd() * 5); } }));
  t.anisotropy = 8; return t;
}

// What lies on the ground, in squares of half a metre. 0: road, pavement or house. 1: mown grass. 2: wild grass
export function coverMap(size, cells) {
  const n = size * cells, map = new Uint8Array(n * n).fill(2);
  const fill = (p, value) => { // any flat shape, row by row
    let lo = 1e9, hi = -1e9; for (const q of p) { lo = Math.min(lo, q[1]); hi = Math.max(hi, q[1]); }
    for (let r = Math.max(0, Math.ceil(lo * cells - 0.5)); r <= Math.min(n - 1, Math.floor(hi * cells - 0.5)); r++) { const y = (r + 0.5) / cells, xs = []; for (let i = 0, j = p.length - 1; i < p.length; j = i++) if ((p[i][1] > y) !== (p[j][1] > y)) xs.push(p[i][0] + (p[j][0] - p[i][0]) * (y - p[i][1]) / (p[j][1] - p[i][1])); xs.sort((a, b) => a - b); for (let i = 0; i + 1 < xs.length; i += 2) for (let c = Math.max(0, Math.ceil(xs[i] * cells - 0.5)); c <= Math.min(n - 1, Math.floor(xs[i + 1] * cells - 0.5)); c++) map[r * n + c] = value; }
  };
  return { fill, triangles(v, ix, step, value) { for (let i = 0; i < ix.length; i += 3) fill([0, 1, 2].map(k => [v[ix[i + k] * 2] / step, v[ix[i + k] * 2 + 1] / step]), value); }, at(x, y) { const c = Math.floor(x * cells), r = Math.floor(y * cells); return c < 0 || r < 0 || c >= n || r >= n ? 0 : map[r * n + c]; } };
}
