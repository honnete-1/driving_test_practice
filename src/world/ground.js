// Roads, pavements, painted lines and the hill for the hill start.
import * as T from 'three';
import { BAY, HILL, REV, TBAY, hillAt } from '../sim/index.js';
import { land } from './terrain.js';
import { makeGrass } from './grass.js';
import { grain, paving, tarMaterial } from './surface.js';

// Real blades of grass on both sides of the road around the yard
export function addLawns({ scene }) {
  const group = new T.Group(), GREEN = new T.Color(0x67a03f), WILD = new T.Color(0x648a45); scene.add(group);
  const kindAt = (x, y) => { const a = Math.abs(x), b = Math.abs(y); if (a < 44.8 && b < 26.8 || a < 69 && b < 51 && !(a < 55.2 && b < 37.2) || Math.hypot(x - 62, y - 44) < 17.4 || (a > 55 && y > 37 && y < 51) || (x > 55 && x < 69 && y > 37)) return 0; return a < 55.2 && b < 37.2 ? 1 : 2; };
  return { group, ...makeGrass(group, { kindAt, colour: (x, y) => kindAt(x, y) === 1 ? GREEN : WILD, height: land }) };
}

export function addGround({ scene, mat, box, pic }) {
  // Flat layers are painted in order without depth, so lines never flicker
  const real = {}, look = (c, make) => real[c] ||= Object.assign(make(), { depthWrite: false }), speck = c => () => new T.MeshLambertMaterial({ color: c, map: grain(pic, 256, 196, 255, 60) }), special = c => c === 0x55585c ? look(c, () => tarMaterial(pic, 0x65635f)) : c === 0x6a6c6e ? look(c, () => tarMaterial(pic, 0x7a7770)) : c === 0xb9a48c ? look(c, () => new T.MeshLambertMaterial({ map: paving(pic) })) : [0x648a45, 0xa9643e, 0x5d9440].includes(c) ? look(c, speck(c)) : null;
  let layer = -29; const flat = (shape, color) => { const g = new T.ShapeGeometry(shape, 16), uv = g.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) / 4, uv.getY(i) / 4); g.rotateX(-Math.PI / 2); const m = new T.Mesh(g, special(color) || mat(color, { depthWrite: false, transparent: false })); m.renderOrder = layer += 0.02; m.receiveShadow = true; scene.add(m); return m; };
  const rect = (x0, y0, x1, y1) => { const s = new T.Shape(); s.moveTo(x0, y0); s.lineTo(x1, y0); s.lineTo(x1, y1); s.lineTo(x0, y1); s.closePath(); return s; };
  const rrect = (a, b, r, S = T.Shape) => { const s = new S(); s.moveTo(-a + r, -b); s.lineTo(a - r, -b); s.absarc(a - r, -b + r, r, -Math.PI / 2, 0); s.lineTo(a, b - r); s.absarc(a - r, b - r, r, 0, Math.PI / 2); s.lineTo(-a + r, b); s.absarc(-a + r, b - r, r, Math.PI / 2, Math.PI); s.lineTo(-a, -b + r); s.absarc(-a + r, -b + r, r, Math.PI, 1.5 * Math.PI); return s; };
  const disc = (x, y, r) => { const s = new T.Shape(); s.absarc(x, y, r, 0, 6.2832); return s; };
  const W = 0xf4f1e6, ASPH = 0x55585c, PAVE = 0xb9a48c;
  flat(rect(-108, -88, 108, 88), 0x648a45);
  const ring = (a, b, r, c, d, q, col) => { const s = rrect(a, b, r); s.holes.push(rrect(c, d, q, T.Path)); flat(s, col); };
  ring(68.5, 50.5, 14.5, 55.5, 37.5, 2, PAVE); flat(disc(62, 44, 17), PAVE);
  flat(rect(60, 37.5, 108, 50.5), PAVE); flat(rect(55.5, 40, 68.5, 88), PAVE); flat(rect(-108, 37.5, -56, 50.5), PAVE);
  ring(66, 48, 12, 58, 40, 4, ASPH); flat(disc(62, 44, 14), ASPH);
  flat(rect(62, 40, 108, 48), ASPH); flat(rect(58, 44, 66, 88), ASPH); flat(rect(-108, 40, -58, 48), ASPH);
  // Yard
  flat(rect(-44, -26, 44, 26), 0xa9643e); flat(rect(-41, -23.5, 41, 24), 0x6a6c6e);
  const seg = (x0, y0, x1, y1, w = 0.12, c = W) => { const d = Math.hypot(x1 - x0, y1 - y0), a = (x1 - x0) / d * w / 2, b = (y1 - y0) / d * w / 2, s = new T.Shape(); s.moveTo(x0 - b, y0 + a); s.lineTo(x1 - b, y1 + a); s.lineTo(x1 + b, y1 - a); s.lineTo(x0 + b, y0 - a); s.closePath(); return s; };
  const lines = [], L = (...a) => lines.push(seg(...a));
  const many = (list, col) => { const g = new T.ShapeGeometry(list, 6); g.rotateX(-Math.PI / 2); const m = new T.Mesh(g, mat(col, { depthWrite: false })); m.renderOrder = layer += 0.02; m.receiveShadow = true; scene.add(m); };
  const frame = b => { L(b.x0, b.y0, b.x1, b.y0); L(b.x1, b.y0, b.x1, b.y1); L(b.x0, b.y0, b.x0, b.y1); };
  frame(BAY); L(-20, BAY.y1, BAY.x0, BAY.y1); L(BAY.x1, BAY.y1, 24, BAY.y1); L(-20, -11.8, 24, -11.8);
  frame({ x0: TBAY.x0, x1: TBAY.x1, y0: TBAY.y1, y1: TBAY.y0 }); L(-16, TBAY.y0, TBAY.x0, TBAY.y0); L(TBAY.x1, TBAY.y0, 26, TBAY.y0); L(-16, 0.6, 26, 0.6);
  L(REV.x0, REV.y + REV.w, REV.x1, REV.y + REV.w); L(REV.x0, REV.y - REV.w, REV.x1, REV.y - REV.w); L(REV.x0, REV.y - REV.w, REV.x0, REV.y + REV.w); L(-25.5, REV.y - REV.w, -25.5, REV.y + REV.w, 0.1);
  // Road markings
  for (let s = 0; s < 400; s += 6) for (const [a, b, c, d] of [[-52, -44, 1, 0], [62, -34, 0, 1], [40, 44, -1, 0], [-62, 34, 0, -1]]) { const len = c ? (a < 0 ? 104 : 90) : (a > 0 ? 62 : 68); if (s + 3 < len) L(a + c * s, b + d * s, a + c * (s + 3), b + d * (s + 3)); }
  for (let s = 78; s < 106; s += 6) { L(s, 44, s + 3, 44); if (s < 86) L(62, s - 16, 62, s - 13); L(-s + 8, 44, -s + 5, 44); }
  for (let x = 58.5; x < 66; x += 1) lines.push(rect(x, -5.6, x + 0.5, -2.4));
  L(62.2, -7.4, 65.8, -7.4, 0.3); for (let x = 62.3; x < 65.6; x += 0.9) L(x, 29.4, x + 0.5, 29.4, 0.35);
  const sx = -46.52; L(sx, 44.2, sx, 47.8, 0.4); L(-34, -47.8, -34, -44.2, 0.25);
  many(lines, W);
  flat(disc(62, 44, 7.2), 0xe8e2d2); flat(disc(62, 44, 6.7), 0x5d9440);

  // Terrain-following road stubs
  const strip = (pts, w, col, up) => { const v = [], ix = []; pts.forEach(([x, y], i) => { const [a, b] = i < pts.length - 1 ? [pts[i], pts[i + 1]] : [pts[i - 1], pts[i]], d = Math.hypot(b[0] - a[0], b[1] - a[1]), nx = -(b[1] - a[1]) / d * w, ny = (b[0] - a[0]) / d * w, h = land(x, y) + up; v.push(x + nx, h, -y - ny, x - nx, h, -y + ny); if (i) { const k = i * 2; ix.push(k - 2, k - 1, k, k - 1, k + 1, k); } }); const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(v, 3)); g.setIndex(ix); g.computeVertexNormals(); scene.add(new T.Mesh(g, mat(col, { side: T.DoubleSide }))); };
  const run = (x0, y0, dx, dy) => Array.from({ length: 60 }, (_, i) => [x0 + dx * i * 6 + dy * Math.sin(i * 0.12) * 26, y0 + dy * i * 6 + dx * Math.sin(i * 0.12) * 26]);
  for (const [a, b, c, d] of [[106, 44, 1, 0], [62, 86, 0, 1], [-106, 44, -1, 0]]) strip(run(a, b, c, d), 4, ASPH, 0.5);

  // The hill for démarrage
  {
    const pts = [], n = 60, g = new T.BufferGeometry(), v = [], ix = [], side = [], si = [];
    for (let i = 0; i <= n; i++) { const x = HILL.a + (HILL.d - HILL.a) * i / n, h = hillAt(x) + 0.015; v.push(x, h, -HILL.y0, x, h, -HILL.y1); side.push(x, h, -HILL.y0, x, 0, -HILL.y0, x, h, -HILL.y1, x, 0, -HILL.y1); if (i) { const k = i * 2; ix.push(k - 2, k, k - 1, k - 1, k, k + 1); const q = i * 4; si.push(q - 4, q - 3, q, q - 3, q + 1, q, q - 2, q + 2, q - 1, q - 1, q + 2, q + 3); } }
    g.setAttribute('position', new T.Float32BufferAttribute(v, 3)); g.setIndex(ix); g.computeVertexNormals(); const m = new T.Mesh(g, mat(0x7a7c7e, { side: T.DoubleSide })); m.receiveShadow = true; scene.add(m);
    const q = new T.BufferGeometry(); q.setAttribute('position', new T.Float32BufferAttribute(side, 3)); q.setIndex(si); q.computeVertexNormals(); scene.add(new T.Mesh(q, mat(0xc77a4c, { side: T.DoubleSide })));
    const post = mat(0xf2f0e8), rail = mat(0xd8372b);
    for (let i = 0; i < 40; i += 2) for (const y of [HILL.y0 + 0.05, HILL.y1 - 0.05]) { const x = HILL.a + 1 + i, h = hillAt(x), a = Math.atan2(hillAt(x + 1.9) - h, 1.9), m = box(1.95, 0.16, 0.1, i % 4 ? post : rail, x + 0.95, (h + hillAt(x + 1.9)) / 2 + 0.2, -y); m.rotation.z = a; m.castShadow = true; }
    const lx = -4.1, ln = box(0.35, 0.02, 4.6, mat(W), lx, hillAt(lx) + 0.04, -18.5); ln.rotation.z = Math.atan(0.12);
  }
}
