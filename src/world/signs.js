// Road signs and yard boards, drawn on small canvases.
import * as T from 'three';
import { groundAt } from '../sim/index.js';

// The sign pictures, and a function that plants one. Used by the yard and by the real roads.
export function signMaker({ mat, cyl, pic }, parent) {
  const sign = (x, y, face, f, h = 2.3, w = 0.8, ht = 0.8) => { const g = new T.Group(); cyl(0.035, 0.035, h, mat(0x9aa0a4), 0, h / 2, 0, g, 8); const m = new T.Mesh(new T.PlaneGeometry(w, ht), new T.MeshBasicMaterial({ map: pic(256, 256 * ht / w, f), transparent: true, alphaTest: 0.4, side: T.DoubleSide })); m.material.userData.dusk = 0.55; m.material.forceSinglePass = true; m.material.onBeforeCompile = s => { s.fragmentShader = s.fragmentShader.replace('#include <alphatest_fragment>', '#include <alphatest_fragment>\nif (!gl_FrontFacing) diffuseColor.rgb = vec3(0.2, 0.21, 0.22);'); }; m.material.customProgramCacheKey = () => 'sign'; /* plain grey from behind */ m.position.set(0, h + ht / 2 - 0.15, 0.05); g.add(m); g.position.set(x, groundAt(x, y), -y); g.rotation.y = face; parent.add(g); };
  const circ = (c, fill, edge) => { c.beginPath(); c.arc(128, 128, 118, 0, 7); c.fillStyle = edge; c.fill(); c.beginPath(); c.arc(128, 128, 90, 0, 7); c.fillStyle = fill; c.fill(); };
  const txt = (c, s, x, y, px, col) => { c.fillStyle = col; c.font = `800 ${px}px Overpass, Arial, sans-serif`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(s, x, y); };
  const S = {
    limit: c => { circ(c, '#fff', '#c8201f'); txt(c, '40', 128, 136, 112, '#111'); },
    stop: c => { c.beginPath(); for (let i = 0; i < 8; i++) c.lineTo(128 + 122 * Math.cos((i + 0.5) * Math.PI / 4), 128 + 122 * Math.sin((i + 0.5) * Math.PI / 4)); c.closePath(); c.fillStyle = '#c8201f'; c.fill(); c.lineWidth = 8; c.strokeStyle = '#fff'; c.stroke(); txt(c, 'STOP', 128, 134, 76, '#fff'); },
    give: c => { const t = (k, col) => { c.beginPath(); c.moveTo(12 + k * 1.7, 26 + k); c.lineTo(244 - k * 1.7, 26 + k); c.lineTo(128, 232 - k * 2); c.closePath(); c.fillStyle = col; c.fill(); }; t(0, '#c8201f'); t(24, '#fff'); },
    zebra: c => { c.fillStyle = '#1557a6'; c.fillRect(8, 8, 240, 240); c.fillStyle = '#fff'; c.beginPath(); c.moveTo(128, 34); c.lineTo(224, 214); c.lineTo(32, 214); c.fill(); c.strokeStyle = c.fillStyle = '#111'; c.lineWidth = 13; c.lineCap = 'round'; c.beginPath(); c.arc(130, 96, 11, 0, 7); c.fill(); c.beginPath(); c.moveTo(130, 116); c.lineTo(126, 150); c.lineTo(146, 186); c.moveTo(126, 150); c.lineTo(104, 186); c.moveTo(130, 122); c.lineTo(152, 142); c.moveTo(130, 122); c.lineTo(108, 142); c.stroke(); },
    ring: c => { circ(c, '#1557a6', '#1557a6'); c.strokeStyle = c.fillStyle = '#fff'; c.lineWidth = 20; for (let i = 0; i < 3; i++) { const a = i * 2.094; c.beginPath(); c.arc(128, 128, 60, a, a - 1.35, true); c.stroke(); c.save(); c.translate(128 + 60 * Math.cos(a - 1.4), 128 + 60 * Math.sin(a - 1.4)); c.rotate(a - 1.4 - Math.PI / 2); c.beginPath(); c.moveTo(-4, -26); c.lineTo(34, 0); c.lineTo(-4, 26); c.fill(); c.restore(); } }
  };
  return { sign, S, txt };
}

export function addSigns(kit) {
  const { sign, S, txt } = signMaker(kit, kit.scene);
  const faceS = 0, faceE = Math.PI / 2, faceW = -Math.PI / 2;
  const sx = -46.52; // the old loop around the yard
  sign(-2, -51.4, faceW, S.limit); sign(69.2, -22, faceS, S.limit); sign(69.2, -8.2, faceS, S.zebra); sign(69.2, 24, faceS, S.ring); sign(69.2, 28.4, faceS, S.give); sign(sx - 0.6, 51.2, faceE, S.stop);
  const board = (x, y, face, a, b) => sign(x, y, face, (c, w, h) => { c.fillStyle = '#0d4a8f'; c.fillRect(0, 0, w, h); c.lineWidth = 5; c.strokeStyle = '#fff'; c.strokeRect(6, 6, w - 12, h - 12); txt(c, a, w / 2, h * (b ? 0.36 : 0.54), 34, '#fff'); if (b) txt(c, b, w / 2, h * 0.7, 23, '#ffd23e'); }, 2.2, 3, 1.05);
  board(9, -21.6, faceS + Math.PI, 'PARKING', ''); board(9.5, 14.7, faceS, 'T-CROSS', ''); board(-17, 22.3, faceS, 'DÉMARRAGE', ''); board(-18, -9.3, faceS, 'REVERSE', 'gusubira inyuma'); board(80, 52, faceW, 'KIGALI', 'Kicukiro · Nyarugenge');
}
