// Kigali's hills around a flat test area.
import * as T from 'three';
import { smooth } from '../sim/index.js';

const wave = (x, y) => 0.5 + 0.25 * Math.sin(x * 0.0085 + 1.3) * Math.cos(y * 0.0073) + 0.25 * Math.sin((x + y) * 0.0052 + 0.6);
export const land = (x, y) => { const d = Math.hypot(Math.max(Math.abs(x) - 104, 0), Math.max(Math.abs(y) - 84, 0)); return smooth(0, 420, d) * (25 + 125 * wave(x, y)); };

export function addTerrain({ scene }) {
  {
    const n = 110, g = new T.PlaneGeometry(2400, 2400, n, n), p = g.attributes.position, c = [], A = new T.Color(0x5f8f3c), B = new T.Color(0x3c6f38), D = new T.Color(0xa86038), k = new T.Color();
    for (let i = 0; i < p.count; i++) {
      const warp = v => Math.sign(v) * 1200 * Math.pow(Math.abs(v) / 1200, 1.7), x = warp(p.getX(i)), y = warp(p.getY(i)), h = land(x, y);
      p.setXYZ(i, x, h - 0.35, -y); k.copy(A).lerp(B, wave(y, x)); if (Math.sin(x * 0.045) * Math.cos(y * 0.04) > 0.72) k.lerp(D, 0.55); c.push(k.r, k.g, k.b);
    }
    g.setAttribute('color', new T.Float32BufferAttribute(c, 3)); g.computeVertexNormals();
    const t = new T.Mesh(g, new T.MeshLambertMaterial({ vertexColors: true, side: T.DoubleSide })); t.renderOrder = -30; scene.add(t);
  }
}
