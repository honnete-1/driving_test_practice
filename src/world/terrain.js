// Kigali's hills around a flat test area.
import * as T from 'three';
import { smooth } from '../sim/index.js';

const wave = (x, y) => 0.5 + 0.25 * Math.sin(x * 0.0085 + 1.3) * Math.cos(y * 0.0073) + 0.25 * Math.sin((x + y) * 0.0052 + 0.6);
export const land = (x, y) => { const d = Math.hypot(Math.max(Math.abs(x) - 104, 0), Math.max(Math.abs(y) - 84, 0)); return smooth(0, 420, d) * (25 + 125 * wave(x, y)); };

// Bushes and tree tops seen from far away: dark spots on the hills
export function canopy(pic) {
  const t = pic(512, 512, (c, W) => { let s = 63; const rnd = () => (s = (s * 16807) % 2147483647) / 2147483647; c.fillStyle = '#fff'; c.fillRect(0, 0, W, W); for (let i = 0; i < 620; i++) { const x = rnd() * W, y = rnd() * W, r = 4 + rnd() * 10, v = 96 + rnd() * 70; if (Math.sin(x * 0.0245) * Math.cos(y * 0.0245) + rnd() * 1.4 < 0.35) continue; c.fillStyle = `rgba(${v},${v + 26},${v - 6},.6)`; for (const a of [-W, 0, W]) for (const b of [-W, 0, W]) { c.beginPath(); c.ellipse(x + a, y + b, r, r * 0.8, 0, 0, 7); c.fill(); } } });
  t.wrapS = t.wrapT = T.RepeatWrapping; return t;
}

export function addTerrain({ scene, pic }) {
  {
    const n = 84, g = new T.PlaneGeometry(2400, 2400, n, n), p = g.attributes.position, c = [], uv = g.attributes.uv, A = new T.Color(0x6c8c46), B = new T.Color(0x4a7039), D = new T.Color(0xa86038), k = new T.Color();
    for (let i = 0; i < p.count; i++) {
      const warp = v => Math.sign(v) * 1200 * Math.pow(Math.abs(v) / 1200, 1.7), x = warp(p.getX(i)), y = warp(p.getY(i)), h = land(x, y);
      p.setXYZ(i, x, h - 0.35, -y); uv.setXY(i, x / 130, y / 130); k.copy(A).lerp(B, wave(y, x)); if (Math.sin(x * 0.045) * Math.cos(y * 0.04) > 0.72) k.lerp(D, 0.55); c.push(k.r, k.g, k.b);
    }
    g.setAttribute('color', new T.Float32BufferAttribute(c, 3)); g.computeVertexNormals();
    const t = new T.Mesh(g, new T.MeshLambertMaterial({ vertexColors: true, map: canopy(pic), side: T.DoubleSide })); t.renderOrder = -30; scene.add(t);
  }
}
