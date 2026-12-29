// Daylight and dusk: the colours of the sun, the sky and the haze, and everything that lights up in the evening.
import * as T from 'three';
import { groundAt } from '../sim/index.js';

// sky: straight up, at the horizon, and at the horizon where the sun is. sun: colour, strength, and where it stands seen from the car (x east, up, z south)
export const TIMES = {
  day: { sky: [0x2c74c0, 0xcfe0ea, 0xd8e6ee], hemi: [0xd2e6ff, 0x7d6a4a, 1.45], sun: [0xffedcb, 3.15, [30, 46, 32]], fog: [0xb7c9da, 160, 2900], cloud: [0xffffff, 1], shine: 0.75, exposure: 0.92 },
  rain: { rain: true, sky: [0x7d8b97, 0xaab4ba, 0xb0b8bc], hemi: [0xcfd8de, 0x77705f, 1.7], sun: [0xe6ebee, 0.7, [30, 46, 32]], fog: [0xa3aeb5, 45, 760], cloud: [0x98a2aa, 0.75], shine: 0.6, exposure: 0.86 },
  dusk: { dark: true, sky: [0x0d1f52, 0x4a62a0, 0xa07f8c], hemi: [0xb0bbdc, 0x5c5650, 1.35], sun: [0xc3cff5, 0.95, [-46, 34, 24]], fog: [0x33457a, 170, 2700], cloud: [0x5d6da0, 0.6], shine: 0.4, exposure: 1.15 },
  night: { dark: true, sky: [0x040814, 0x101a34, 0x18223f], hemi: [0x7f8db8, 0x35322f, 0.62], sun: [0xaebfee, 0.42, [-46, 34, 24]], fog: [0x0e1629, 90, 1900], cloud: [0x222b47, 0.35], shine: 0.22, exposure: 1.12 }
};
// The light for a time of day and a kind of weather. Rain hides what is far away
export const lightOf = (time, wet) => !wet ? TIMES[time] : time === 'day' ? TIMES.rain : { ...TIMES[time], rain: true, fog: [TIMES[time].fog[0], 35, 620], cloud: [TIMES[time].cloud[0], 0.9] };
export const NIGHT = { value: 0 }; // 1 at dusk and at night. The window pictures read it directly
// The sky as glass and wet-looking asphalt mirror it: straight up and at the horizon
export const SKY = [{ value: new T.Color() }, { value: new T.Color() }];
// Shader lines that work out the colour of the sky in a mirror. e: how far up the mirrored view goes
export const MIRROR = `uniform vec3 skyTop; uniform vec3 skyEdge;
vec3 mirrored(vec3 n, vec3 v, out float grazing) { vec3 up = (viewMatrix * vec4(0.0, 1.0, 0.0, 0.0)).xyz; float e = dot(reflect(-v, n), up); grazing = pow(1.0 - clamp(dot(n, v), 0.0, 1.0), 4.0); return mix(skyEdge * mix(0.3, 1.0, smoothstep(-0.02, 0.14, e)), skyTop, clamp(e * 2.4, 0.0, 1.0)); }`;
// Makes a thing darker in the evening, so that its own lights keep their colour. k: how much of its daylight look is left
export const dimmed = (m, k) => { m.onBeforeCompile = s => { s.uniforms.night = NIGHT; s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nuniform float night;').replace('#include <map_fragment>', `#include <map_fragment>\ndiffuseColor.rgb *= mix(1.0, ${k.toFixed(2)}, night);`); }; m.customProgramCacheKey = () => 'dim' + k; return m; };
export const useSky = s => { [s.uniforms.skyTop, s.uniforms.skyEdge] = SKY; };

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
  return shared ||= new T.MeshBasicMaterial({ map: pic(64, 64, (c, W) => { const g = c.createRadialGradient(W / 2, W / 2, 0, W / 2, W / 2, W / 2); for (const [t, v] of [[0, 255], [0.12, 190], [0.35, 84], [0.65, 22], [1, 0]]) g.addColorStop(t, `rgb(${v},${v},${v})`); c.fillStyle = g; c.fillRect(0, 0, W, W); }), vertexColors: true, transparent: true, blending: T.AdditiveBlending, depthWrite: false, fog: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -24, userData: { keep: true } });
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
