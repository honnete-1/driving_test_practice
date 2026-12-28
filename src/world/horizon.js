// Kigali's real mountains on the horizon. The outline comes from the free height data in the area file, seen from the middle of the area.
// Three rings stand one behind the other and move with the sky. By day they carry forest and many small roofs in the haze, at dusk the lights of the houses. The roofs, the forest and the towers of downtown are ours.
import * as T from 'three';
import { NIGHT } from './light.js';

const W = 1024, ROW = 128, ROWS = 8, FAR = 1380, SPAN = 0.0873; // one picture row covers 5 degrees from the ridge down
const seeded = s => () => (s = (s * 16807) % 2147483647) / 2147483647;

// Rows from the top: near, middle and far hills, then their lights, then towers and the lights of the towers
function picture() {
  const cv = document.createElement('canvas'); cv.width = W; cv.height = ROW * ROWS; const c = cv.getContext('2d'), rnd = seeded(41); c.fillStyle = '#000'; c.fillRect(0, 0, W, cv.height);
  for (let r = 0; r < 3; r++) {
    const y0 = r * ROW, l0 = (r + 3) * ROW; c.save(); c.beginPath(); c.rect(0, y0, W, ROW); c.clip(); const g = c.createLinearGradient(0, y0, 0, y0 + ROW); g.addColorStop(0, '#46603a'); g.addColorStop(0.35, '#5a7142'); g.addColorStop(1, '#64783f'); c.fillStyle = g; c.fillRect(0, y0, W, ROW);
    const town = (x, y) => 0.5 + 0.3 * Math.sin(x * 0.0368 + r) * Math.cos(y * 0.07) + 0.25 * Math.sin(x * 0.0123 + 2 * r + 1); // the pattern fits at both ends
    for (let i = 0; i < 2600; i++) { const x = rnd() * W, y = rnd() * ROW, d = 1.5 + rnd() * (3.5 - r); c.fillStyle = `rgba(${36 + rnd() * 26},${62 + rnd() * 30},${34 + rnd() * 16},.8)`; c.beginPath(); c.ellipse(x, y0 + y, d, d * 0.7, 0, 0, 7); c.fill(); }
    c.restore(); const n = [4200, 4200, 700][r], k = [1, 0.62, 0.45][r];
    for (let i = 0; i < n; i++) { const x = rnd() * W, y = 5 + (i / n) * (ROW - 9), s = (0.7 + 0.5 * y / ROW) * k; if (rnd() > town(x, y) * (0.35 + 0.75 * Math.min(1, y / 26))) continue; const w = (4.6 + rnd() * 4) * s, h = 3.8 * s, v = rnd(); c.fillStyle = v < 0.76 ? `rgb(${186 + rnd() * 44},${96 + rnd() * 30},${62 + rnd() * 22})` : v < 0.88 ? '#aab0b0' : '#dcd5c6'; c.fillRect(x, y0 + y, w, h * 0.55); c.fillStyle = `rgb(${222 + rnd() * 26},${200 + rnd() * 26},${172 + rnd() * 26})`; c.fillRect(x + 0.4, y0 + y + h * 0.55, w - 0.8, h * 0.45); if (rnd() < 0.42) { const q = 120 + rnd() * 135; c.fillStyle = rnd() < 0.75 ? `rgb(${q},${q * 0.72},${q * 0.4})` : `rgb(${q * 0.85},${q * 0.92},${q})`; c.fillRect(x + w / 2, l0 + y, 1.5, 1.3); } }
  }
  for (let i = 0; i < 8; i++) { // eight towers: green or blue glass, pale frames
    const x = i * 128, y = 6 * ROW, z = 7 * ROW, glass = ['#6fa79c', '#7fa9bf', '#5f8fae', '#b9b3a4'][i % 4], frame = ['#e2dfd6', '#d8d3c6', '#cfd6d8', '#e9e4d8'][i % 4]; c.fillStyle = frame; c.fillRect(x, y, 128, ROW);
    for (let r = 0; r < 14; r++) for (let q = 0; q < 6; q++) { if (i % 4 === 2 || q % 3 < 2) { c.fillStyle = glass; c.globalAlpha = 0.75 + rnd() * 0.25; c.fillRect(x + 6 + q * 20, y + 4 + r * 9, 18, 6); c.globalAlpha = 1; } if (rnd() < 0.45) { c.fillStyle = `rgb(255,${180 + rnd() * 50},${90 + rnd() * 80})`; c.fillRect(x + 6 + q * 20, z + 4 + r * 9, 18, 6); } }
  }
  const t = new T.CanvasTexture(cv); Object.assign(t, { colorSpace: T.SRGBColorSpace, wrapS: T.RepeatWrapping, anisotropy: 4 }); return t;
}

let look = null; // every area uses the same picture
export function makeHorizon({ d, head }) {
  const STEP = 2, N = head.directions, sky = d.sky, pos = [], uv = [], hz = [], ix = [], point = (a, e, r, u, v, haze, lights) => { pos.push(Math.cos(a) * r, Math.tan(e) * r, -Math.sin(a) * r); uv.push(u, 1 - v / ROWS); hz.push(haze, lights / ROWS); };
  const HAZE = [0.36, 0.6, 0.8], towers = () => {
    if (!head.downtown) return; const dir = Math.atan2(head.downtown[1], head.downtown[0]), rnd = seeded(77), km = Math.hypot(...head.downtown), list = [[0, 105, 26, 2], [0.012, 62, 34, 0]]; for (let i = 0; i < 30; i++) list.push([(rnd() + rnd() - 1) * 0.17, 18 + rnd() ** 2 * 62, 20 + rnd() * 26, Math.floor(rnd() * 8)]);
    for (const [off, high, wide, kind] of list) { const a = dir + off, w = wide / km / 2, k = Math.floor(((a / 6.28318 + 1) % 1) * N), foot = sky[N + k] / 1e4 - 0.004, s = pos.length / 3; for (const [q, z] of [[1, 0], [-1, 0], [-1, 1], [1, 1]]) point(a + q * w, foot + z * (high / km + 0.004), FAR - 32, (kind + 0.5 - q * 0.47) / 8, 6.97 - z * 0.94, 0.58, 1); ix.push(s, s + 1, s + 2, s, s + 2, s + 3); }
  };
  for (const r of [2, 1, 0]) { // far to near
    const R = FAR - 40 + r * 14, s = pos.length / 3, low = -0.12; for (let i = 0; i <= N; i += STEP) { const a = i / N * 2 * Math.PI, top = sky[r * N + i % N] / 1e4, u = i / N * 8; for (let k = 0; k < 3; k++) point(a, [top, Math.min(low, top - SPAN), -0.7][k], R, u, r + (k ? 0.985 : 0.015), k > 1 ? 1 : HAZE[r] * (k ? 1.1 : 1), 3); if (i) { const q = s + i / STEP * 3; for (const j of [0, 1]) ix.push(q - 3 + j, q - 2 + j, q + 1 + j, q - 3 + j, q + 1 + j, q + j); } }
    if (r === 1) towers();
  }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2)); g.setAttribute('hz', new T.Float32BufferAttribute(hz, 2)); g.setIndex(ix);
  const m = look ||= new T.MeshBasicMaterial({ map: picture(), side: T.DoubleSide, depthWrite: false, depthTest: false, userData: { keep: true } });
  m.onBeforeCompile = s => {
    s.uniforms.night = NIGHT; s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute vec2 hz; varying vec2 vHz;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvHz = hz;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nuniform float night; varying vec2 vHz;').replace('#include <fog_fragment>', 'gl_FragColor.rgb = mix(gl_FragColor.rgb * mix(1.0, 0.34, night), fogColor, vHz.x * mix(1.0, 0.72, night)) + night * texture2D(map, vMapUv - vec2(0.0, vHz.y)).rgb * (1.05 - vHz.x);');
  };
  const o = new T.Mesh(g, m); o.renderOrder = -39; o.frustumCulled = false; return o;
}
