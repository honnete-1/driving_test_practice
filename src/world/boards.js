// All signs beside the real roads, joined into two shapes: the faces, and the posts with the backs.
// Every picture shares one canvas, so forty signs cost the phone two draw calls.
import * as T from 'three';
import { AREA, groundAt } from '../sim/index.js';

const W = 2048;
export const DISTRICT = { KG: 'Gasabo', KN: 'Nyarugenge', KK: 'Kicukiro' }; // the second letter of a Kigali street code is its district

export function boardMaker() {
  const H = new Set(AREA.head.plates.flatMap(p => p.n.map(([name]) => name))).size > 40 ? 2048 : 1024; // busy parts of the city have many street names
  const canvas = document.createElement('canvas'); canvas.width = W; canvas.height = H; const c = canvas.getContext('2d'), cells = new Map(), pen = { x: 0, y: 0, row: 0 };
  const face = { pos: [], uv: [], ix: [] }, iron = { pos: [], nor: [], ix: [] };
  // Draws a picture once; the same key uses it again
  const cell = (key, w, h, f) => { if (cells.has(key)) return cells.get(key); if (pen.x + w > W) { pen.x = 0; pen.y += pen.row; pen.row = 0; } if (pen.y + h > H) throw new Error('no room for more signs'); c.save(); c.translate(pen.x, pen.y); c.beginPath(); c.rect(0, 0, w, h); c.clip(); f(c, w, h); c.restore(); const o = [(pen.x + 1) / W, 1 - (pen.y + h - 1) / H, (pen.x + w - 1) / W, 1 - (pen.y + 1) / H]; pen.x += w; pen.row = Math.max(pen.row, h); cells.set(key, o); return o; };
  const push = (q, pts, n) => { const s = q.pos.length / 3; for (const p of pts) { q.pos.push(...p); if (n) q.nor.push(...n); } q.ix.push(s, s + 1, s + 2, s, s + 2, s + 3); };
  const post = (x, y, h, r = 0.035) => { const z = groundAt(x, y) - 0.3; for (let i = 0; i < 6; i++) { const [a, b] = [i, i + 1].map(k => k * Math.PI / 3), p = (t, u) => [x + Math.cos(t) * r, z + u, -y + Math.sin(t) * r], m = (a + b) / 2; push(iron, [p(b, 0), p(a, 0), p(a, h + 0.3), p(b, h + 0.3)], [Math.cos(m), 0, Math.sin(m)]); } };
  // turn: which way the face looks, as an angle from three.js +z. low: height of the lower edge above the ground at the post
  const board = (x, y, turn, uv, w, h, low, out = 0.05, back = true) => { const z = groundAt(x, y) + low, n = [Math.sin(turn), 0, Math.cos(turn)], r = [Math.cos(turn), 0, -Math.sin(turn)], at = (a, b, o) => [x + r[0] * a + n[0] * o, z + b, -y + r[2] * a + n[2] * o]; push(face, [at(-w / 2, 0, out), at(w / 2, 0, out), at(w / 2, h, out), at(-w / 2, h, out)]); face.uv.push(uv[0], uv[1], uv[2], uv[1], uv[2], uv[3], uv[0], uv[3]); if (back) { const e = w * 0.03; push(iron, [at(w / 2 - e, e, out - 0.012), at(-w / 2 + e, e, out - 0.012), at(-w / 2 + e, h - e, out - 0.012), at(w / 2 - e, h - e, out - 0.012)], [-n[0], 0, -n[2]]); } };
  const finish = group => {
    const make = (q, m) => { const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(q.pos, 3)); if (q.uv) g.setAttribute('uv', new T.Float32BufferAttribute(q.uv, 2)); if (q.nor) g.setAttribute('normal', new T.Float32BufferAttribute(q.nor, 3)); g.setIndex(q.ix); g.computeBoundingSphere(); const o = new T.Mesh(g, m); group.add(o); return o; };
    const map = new T.CanvasTexture(canvas); map.colorSpace = T.SRGBColorSpace; map.anisotropy = 8;
    const lit = new T.MeshBasicMaterial({ map, alphaTest: 0.4 }); lit.userData.dusk = 0.55; make(face, lit); make(iron, new T.MeshLambertMaterial({ color: 0x9aa0a4 }));
  };
  return { cell, post, board, finish };
}

// Street names from the map. The look of the plate and the place of the post are ours
export function addPlates({ cell, post, board }, txt) {
  for (const { x, y, n } of AREA.head.plates) {
    const px = x + AREA.x0 - AREA.head.x0; post(px, y, 2.95);
    n.forEach(([name, th], i) => {
      const uv = cell('street ' + name, 256, 96, (c, w, h) => { c.fillStyle = '#fbfaf5'; c.fillRect(0, 0, w, h); c.lineWidth = 4; c.strokeStyle = '#2b3036'; c.strokeRect(4, 4, w - 8, h - 8); txt(c, name, w / 2, h * 0.4, 46, '#14181c'); txt(c, DISTRICT[name.slice(0, 2)] || 'Kigali', w / 2, h * 0.8, 22, '#4a525b'); });
      for (const k of [0, Math.PI]) board(px, y, th + k, uv, 0.96, 0.36, 2.55 - i * 0.4, 0.045, false); // the plate lies along its own street
    });
  }
}
// Green direction signs. White on dark green follows the Rwandan draft standard DRS 312:2023, 7.5.4. Where they stand is ours
export function addGuides({ cell, post, board }, txt, at) {
  for (const { s, lines } of AREA.head.guides) {
    const q = at(s), side = 4.7, x = q.x + Math.sin(q.th) * side, y = q.y - Math.cos(q.th) * side, turn = q.th - Math.PI / 2, h = 0.3 + lines.length * 0.48, w = 2.3, rx = Math.sin(q.th), ry = -Math.cos(q.th);
    const uv = cell('guide ' + JSON.stringify(lines), 512, Math.round(512 * h / w), (c, W2, H2) => {
      c.fillStyle = '#0b5a3a'; c.fillRect(0, 0, W2, H2); c.lineWidth = 7; c.strokeStyle = '#fff'; c.strokeRect(9, 9, W2 - 18, H2 - 18); const row = (H2 - 40) / lines.length;
      lines.forEach(([way, name], i) => { const y0 = 20 + row * (i + 0.5), right = way === 'right'; c.save(); c.translate(right ? W2 - 66 : 66, y0); c.rotate({ left: 0, ahead: Math.PI / 2, right: Math.PI }[way]); c.fillStyle = '#fff'; c.beginPath(); c.moveTo(-36, 0); c.lineTo(-4, -30); c.lineTo(-4, -10); c.lineTo(34, -10); c.lineTo(34, 10); c.lineTo(-4, 10); c.lineTo(-4, 30); c.fill(); c.restore(); txt(c, name, W2 / 2 + (right ? -36 : 36), y0 + 4, 70, '#fff'); });
    });
    for (const k of [-0.8, 0.8]) post(x + rx * k, y + ry * k, 2.1 + h * 0.9); board(x, y, turn, uv, w, h, 2.1, 0.06);
  }
}
