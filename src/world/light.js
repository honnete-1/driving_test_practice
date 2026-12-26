// Daylight and dusk: the colours of the sun, the sky and the haze, and everything that lights up in the evening.
import * as T from 'three';
import { groundAt } from '../sim/index.js';

// sky: straight up, at the horizon, and at the horizon where the sun is. sun: colour, strength, and where it stands seen from the car (x east, up, z south)
export const TIMES = {
  day: { sky: [0x2f86d6, 0xdcecf3, 0xdcecf3], hemi: [0xdcefff, 0x7d6a4a, 1.7], sun: [0xfff0d2, 2.6, [28, 52, 30]], fog: [0xc4dcea, 160, 1050], cloud: [0xffffff, 0.75], shine: 0.75, exposure: 0.92 },
  dusk: { sky: [0x24365f, 0xb98a86, 0xffa552], hemi: [0xa3add6, 0x6a5a5c, 1.9], sun: [0xff9a55, 1.9, [-60, 21, 20]], fog: [0x94798a, 110, 950], cloud: [0xe58f7c, 0.6], shine: 0.5, exposure: 1.05 }
};
export const NIGHT = { value: 0 }; // 1 at dusk. The window pictures read it directly

// What changes at dusk is written on the thing itself: material.userData.dusk is how bright an unlit picture stays, and object.userData.evening shows it only then
export function setEvening(root, dusk) {
  root.traverse(o => {
    if (o.userData.evening) o.visible = dusk;
    const m = o.material; if (!m?.userData || m.userData.dusk === undefined) return;
    m.userData.day ??= (m.emissiveMap ? m.emissive : m.color).clone(); const c = m.emissiveMap ? m.emissive : m.color; if (m.emissiveMap) c.set(dusk ? m.userData.dusk : 0x000000); else c.copy(m.userData.day).multiplyScalar(dusk ? m.userData.dusk : 1);
  });
}

// Soft light without real lamps, which would be slow: pale round pictures added on top. All glows of one thing are one drawing
let shared = null;
function glowMaterial(pic) {
  return shared ||= new T.MeshBasicMaterial({ map: pic(64, 64, (c, W) => { const g = c.createRadialGradient(W / 2, W / 2, 0, W / 2, W / 2, W / 2); for (const [t, v] of [[0, 255], [0.12, 190], [0.35, 84], [0.65, 22], [1, 0]]) g.addColorStop(t, `rgb(${v},${v},${v})`); c.fillStyle = g; c.fillRect(0, 0, W, W); }), vertexColors: true, transparent: true, blending: T.AdditiveBlending, depthWrite: false, fog: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -24 });
}
export function glows(pic) {
  const pos = [], uv = [], col = [], ix = [], k = new T.Color(), point = (x, y, z, u, v) => { pos.push(x, y, z); uv.push(u, v); col.push(k.r, k.g, k.b); };
  const quad = p => { const s = pos.length / 3; p.forEach((q, i) => point(...q, [0, 1, 1, 0][i], [0, 0, 1, 1][i])); ix.push(s, s + 1, s + 2, s, s + 2, s + 3); };
  return {
    // A shining lamp that looks forward (way 1) or backward (way -1) along x
    lamp(x, y, z, size, colour, way) { k.set(colour); const h = size / 2; quad([[x, y - h, z + h * way], [x, y - h, z - h * way], [x, y + h, z - h * way], [x, y + h, z + h * way]]); },
    // One that shines to every side
    ball(x, y, z, size, colour) { for (const way of [1, -1]) { this.lamp(x, y, z, size, colour, way); const h = size / 2; quad([[x - h * way, y - h, z], [x + h * way, y - h, z], [x + h * way, y + h, z], [x - h * way, y + h, z]]); } },
    // Light on flat ground, in the thing's own frame
    patch(x, y, z, length, width, colour, strength = 1) { k.set(colour).multiplyScalar(strength); const a = length / 2, b = width / 2; quad([[x - a, y, z + b], [x + a, y, z + b], [x + a, y, z - b], [x - a, y, z - b]]); },
    // Light on real ground around plan point (x, y): it follows the hills
    pool(x, y, r, colour, strength = 1) { k.set(colour).multiplyScalar(strength); const s = pos.length / 3, N = 12, up = 0.17; point(x, groundAt(x, y) + up, -y, 0.5, 0.5); for (const t of [0.4, 1]) for (let i = 0; i < N; i++) { const a = i / N * 6.2832, c = Math.cos(a) * t, d = Math.sin(a) * t; point(x + c * r, groundAt(x + c * r, y + d * r) + up, -(y + d * r), 0.5 + c / 2, 0.5 + d / 2); } for (let i = 0; i < N; i++) { const j = (i + 1) % N, a = s + 1 + i, b = s + 1 + j; ix.push(s, a, b, a, a + N, b + N, a, b + N, b); } },
    size: () => ix.length, index: ix,
    mesh() { const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2)); g.setAttribute('color', new T.Float32BufferAttribute(col, 3)); g.setIndex(ix); g.computeBoundingSphere(); const m = new T.Mesh(g, glowMaterial(pic)); m.renderOrder = 4; m.userData.evening = true; m.visible = false; return m; }
  };
}
export const WARM = 0xffc27a, WHITE = 0xfff0d6, RED = 0xff2a1c;
