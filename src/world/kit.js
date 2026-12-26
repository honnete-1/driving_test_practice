// Shared tools for building the world. Plan (x, y) maps to three.js (x, height, -y).
import * as T from 'three';

export function makeKit() {
  const scene = new T.Scene(), FOG = 0xc4dcea;
  scene.fog = new T.Fog(FOG, 160, 1050);
  let seed = 7; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const mat = (c, o) => new T.MeshLambertMaterial(Object.assign({ color: c }, o));
  const add = (g, m, x, y, z, p = scene) => { const q = new T.Mesh(g, m); q.position.set(x, y, z); p.add(q); return q; };
  const box = (w, h, d, m, x, y, z, p) => add(new T.BoxGeometry(w, h, d), m, x, y, z, p);
  const cyl = (r1, r2, h, m, x, y, z, p, n = 12) => add(new T.CylinderGeometry(r1, r2, h, n), m, x, y, z, p);
  const pic = (w, h, f) => { const c = document.createElement('canvas'); c.width = w; c.height = h; f(c.getContext('2d'), w, h); const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 4; return t; };
  const pick = a => a[Math.floor(rnd() * a.length)];
  return { scene, rnd, mat, add, box, cyl, pic, pick };
}
