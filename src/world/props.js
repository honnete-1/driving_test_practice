// Poles and cones, and the yellow guide line on the ground.
import * as T from 'three';
import { POLES, groundAt } from '../sim/index.js';

export function makePoles({ scene, mat, box, cyl, pic }) {
  const dk = mat(0x4a525b);
  const poles = {}, stripe = pic(16, 64, c => { for (let i = 0; i < 4; i++) { c.fillStyle = i % 2 ? '#fff' : '#d8372b'; c.fillRect(0, i * 16, 16, 16); } });
  for (const id in POLES) poles[id] = POLES[id].map(([x, y]) => { const g = new T.Group(); if (id === 'reverse') { cyl(0.03, 0.17, 0.62, mat(0xe8571f), 0, 0.31, 0, g, 14); cyl(0.082, 0.112, 0.14, mat(0xffffff), 0, 0.35, 0, g, 14); box(0.36, 0.03, 0.36, mat(0xe8571f), 0, 0.02, 0, g); } else { cyl(0.032, 0.032, 1.5, new T.MeshLambertMaterial({ map: stripe }), 0, 0.75, 0, g, 10); cyl(0.13, 0.15, 0.06, dk, 0, 0.03, 0, g, 14); } g.children.forEach(c => c.castShadow = true); g.position.set(x, 0, -y); scene.add(g); return g; });
  return poles;
}

export function makeGuide(scene) {
  const ribbonM = new T.MeshBasicMaterial({ color: 0xffd23e, transparent: true, opacity: 0.75, depthWrite: false, side: T.DoubleSide, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -24 }); let ribbon = null;
  function guide(pts) { if (ribbon) { scene.remove(ribbon); ribbon.geometry.dispose(); ribbon = null; } if (!pts || pts.length < 2) return; const v = [], ix = []; pts.forEach(([x, y], i) => { const a = pts[Math.max(0, i - 1)], b = pts[Math.min(pts.length - 1, i + 1)], d = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, nx = -(b[1] - a[1]) / d * 0.09, ny = (b[0] - a[0]) / d * 0.09, h = groundAt(x, y) + 0.04; v.push(x + nx, h, -y - ny, x - nx, h, -y + ny); if (i && Math.floor(i / 5) % 2 === 0) { const k = i * 2; ix.push(k - 2, k - 1, k, k - 1, k + 1, k); } }); const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(v, 3)); g.setIndex(ix); ribbon = new T.Mesh(g, ribbonM); scene.add(ribbon); }
  return guide;
}
