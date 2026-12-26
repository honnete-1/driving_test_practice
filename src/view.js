// Drawing: the renderer, cameras, mirrors and replay rings.
import * as T from 'three';
import { groundAt } from './sim/index.js';
import { LEVELS, firstLevel, lower } from './quality.js';
import { save, w } from './save.js';
import { $, S, el, input } from './state.js';
import { makeWorld } from './world/index.js';
import { TIMES } from './world/light.js';

let ren = null;
try { ren = new T.WebGLRenderer({ canvas: el, antialias: true, powerPreference: 'high-performance' }); } catch { /* shown below */ }
if (!ren) { $('#load').textContent = w.noGl; throw new Error('no webgl'); }
ren.shadowMap.enabled = true; ren.shadowMap.type = T.PCFShadowMap; ren.toneMapping = T.ACESFilmicToneMapping; ren.toneMappingExposure = 0.92; ren.autoClear = false;
export const W3 = makeWorld();
// A simple sky and ground for the car's paint and glass to reflect, one for daylight and one for dusk
const mirrored = {};
function reflections(name) {
  if (mirrored[name]) return mirrored[name]; const [top, edge, glow] = TIMES[name].sky.map(c => new T.Color(c)), dusk = name === 'dusk';
  const s = new T.Scene(), g = new T.SphereGeometry(10, 24, 16), p = g.attributes.position, c = [], k = new T.Color(); for (let i = 0; i < p.count; i++) { const y = p.getY(i) / 10, x = Math.atan2(p.getZ(i), p.getX(i)); if (y > 0.12 + 0.05 * Math.sin(x * 5)) k.copy(edge).lerp(glow, Math.max(0, -Math.cos(x))).lerp(top, Math.min(1, y * 1.3)); else if (y > -0.02) k.set(dusk ? 0x2b2f2c : 0x55683f); else k.set(dusk ? 0x26262b : 0x4c4a45); c.push(k.r, k.g, k.b); }
  g.setAttribute('color', new T.Float32BufferAttribute(c, 3)); s.add(new T.Mesh(g, new T.MeshBasicMaterial({ vertexColors: true, side: T.BackSide }))); const pm = new T.PMREMGenerator(ren); mirrored[name] = pm.fromScene(s, 0.02).texture; pm.dispose(); g.dispose(); return mirrored[name];
}
const cam = new T.PerspectiveCamera(60, 1, 0.06, 1700), calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
cam.layers.enable(1);
let level = save.gfx in LEVELS ? save.gfx : firstLevel(matchMedia('(pointer: coarse)').matches, Math.min(screen.width, screen.height)), Q = LEVELS[level], ratio = 1, VW = 1, VH = 1;
let small = false; const fit = () => { VW = innerWidth; small = document.body.classList.contains('home') && VW <= 900; VH = small ? Math.floor(innerHeight * 0.36) : innerHeight; el.style.height = small ? VH + 'px' : ''; ren.setPixelRatio(ratio); ren.setSize(VW, VH, false); cam.aspect = VW / VH; };
addEventListener('resize', fit); fit();

// Mirrors: each is a small backwards camera, flipped like real glass. They see less far, so the sky is pulled in for them
const flipScene = new T.Scene(), flipCam = new T.OrthographicCamera(-1, 1, 1, -1, 0, 2), flipG = new T.PlaneGeometry(2, 2);
{ const u = flipG.attributes.uv; for (let i = 0; i < u.count; i++) u.setX(i, 1 - u.getX(i)); }
const flipM = new T.MeshBasicMaterial({ toneMapped: false, depthTest: false, fog: false }), flipQ = new T.Mesh(flipG, flipM); flipQ.position.z = -1; flipScene.add(flipQ);
const mirrors = [['#mL', 1.98, 1.05, -1.02, 0.2, 34], ['#mC', 1.3, 1.36, 0, 0, 24], ['#mR', 1.98, 1.05, 1.02, -0.2, 34]].map(([id, x, y, z, yaw, fov]) => ({ el: $(id), x, y, z, yaw, cam: new T.PerspectiveCamera(fov, 2, 0.1, 320), rt: new T.WebGLRenderTarget(4, 2, { type: T.HalfFloatType, samples: 2 }) }));
let mi = 0;
// The same pictures on the car's own mirror glass. Seen from outside the car, the glass is plain
const live = Object.fromEntries(mirrors.map(m => [m.el.id, new T.MeshBasicMaterial({ map: m.rt.texture, fog: false })])), plain = W3.glasses.mL.material;
const glassOn = on => { for (const id in live) W3.glasses[id].material = on ? live[id] : plain; };

// Rings show where mistakes happened, in the replay
const ringG = new T.Group(); W3.scene.add(ringG);
export function rings(f) { ringG.clear(); f.forEach(q => { const m = new T.Mesh(new T.TorusGeometry(1.1, 0.13, 8, 28), new T.MeshBasicMaterial({ color: 0xe02b20 })); m.rotation.x = Math.PI / 2; m.position.set(q.x + 1.2, groundAt(q.x, q.y) + 1.9, -q.y); ringG.add(m); }); }

// Cameras
export const chase = { p: new T.Vector3(), init: false };
const a = new T.Vector3(), b = new T.Vector3();
export function camera(dt) {
  if (small !== (document.body.classList.contains('home') && VW <= 900)) fit();
  const c = W3.car; cam.up.set(0, 1, 0); cam.near = 0.06;
  if (S.mode === 'home' || S.mode === 'done' && !S.run) {
    const t = calm ? 0.6 : 0.6 + Math.sin(S.clock * 0.05) * 0.35, wide = VW > 900; cam.fov = 46; a.set(6 + Math.cos(t) * -30, 9.5, 12 + Math.sin(t) * 26); cam.position.copy(a); b.set(-3, 3.5, -8); cam.lookAt(b); el.style.visibility = 'visible'; if (wide) cam.setViewOffset(VW, VH, -VW * 0.23, 0, VW, VH); else cam.clearViewOffset();
  } else {
    cam.clearViewOffset(); c.updateMatrixWorld();
    if (S.view === 'drive') { const bk = input.back; if ((S.look.t -= dt) < 0) { S.look.yaw *= 0.92; S.look.pitch *= 0.92; } const y = bk ? Math.PI - 0.04 : S.look.yaw; cam.fov = VW > VH ? 66 : 82; a.set(bk ? 0.64 : 0.86, bk ? 1.31 : 1.28, bk ? -0.05 : -0.36); b.set(a.x + Math.cos(y) * 4, a.y - 0.42 + S.look.pitch * -4 + (bk ? 0.1 : 0), a.z - Math.sin(y) * 4); cam.position.copy(c.localToWorld(a)); cam.lookAt(c.localToWorld(b)); }
    else if (S.view === 'chase') { cam.fov = 58; a.set(-5.6, 3.1, 1.6); c.localToWorld(a); if (!chase.init) { chase.p.copy(a); chase.init = true; } chase.p.lerp(a, 1 - Math.exp(-3 * dt)); cam.position.copy(chase.p); b.set(1.6, 0.7, 0); cam.lookAt(c.localToWorld(b)); }
    else { const h = VW > VH ? 21 : 30; cam.fov = 48; b.set(1.2, 0, 0); c.localToWorld(b); cam.position.set(b.x, b.y + h, b.z + 0.5); cam.up.set(0, 0, -1); cam.lookAt(b); }
  }
  cam.updateProjectionMatrix();
}

export function paint() {
  const seen = Q.far / 1700; W3.sky.scale.setScalar(seen); W3.sky.position.copy(cam.position); glassOn(S.mode === 'drive' && S.view === 'drive');
  ren.setScissorTest(false); ren.setViewport(0, 0, VW, VH); ren.clear(); ren.render(W3.scene, cam);
  if (S.mode === 'drive' && S.view === 'drive') {
    const c = W3.car, sh = ren.shadowMap.autoUpdate, turn = mi++ % (3 * (1 + Q.rest)); ren.shadowMap.autoUpdate = false; const cv = W3.cabin.visible; glassOn(false); W3.cabin.visible = false; W3.sky.scale.setScalar(Q.mirror[2] / 1700);
    // One mirror in each picture, on High all three, on Low one in every second picture
    for (const m of Q.all ? mirrors : turn % (1 + Q.rest) ? [] : [mirrors[turn / (1 + Q.rest)]]) { a.set(m.x, m.y, m.z); m.cam.position.copy(c.localToWorld(a)); b.set(m.x - 5, m.y - (m.yaw ? 0.75 : 0.35), m.z - Math.sin(m.yaw) * 5); m.cam.lookAt(c.localToWorld(b)); ren.setRenderTarget(m.rt); ren.clear(); ren.render(W3.scene, m.cam); }
    ren.setRenderTarget(null); W3.cabin.visible = cv; ren.shadowMap.autoUpdate = sh;
    ren.setScissorTest(true); for (const q of mirrors) { const r = q.el.getBoundingClientRect(); if (r.width < 4) continue; ren.setViewport(r.left, VH - r.bottom, r.width, r.height); ren.setScissor(r.left, VH - r.bottom, r.width, r.height); flipM.map = q.rt.texture; ren.render(flipScene, flipCam); } ren.setScissorTest(false);
  }
}

// Graphics level and time of day
export const graphics = () => level;
export function setGraphics(name) {
  level = name; Q = LEVELS[name]; ratio = Math.min(devicePixelRatio || 1, Q.pixels); cam.far = Q.far; const [mw, mh, far] = Q.mirror;
  for (const m of mirrors) { m.rt.setSize(mw, mh); m.cam.far = far; m.cam.updateProjectionMatrix(); } mi = 0; W3.setLevel(Q); fit();
}
export function setLight(name) { W3.scene.environment = reflections(name); ren.toneMappingExposure = TIMES[name].exposure; W3.setLight(name); }
setGraphics(level); setLight(save.time in TIMES ? save.time : 'day');

// Slow device: go one level down. On Low already: draw fewer pixels, once. Returns the new level, or null when nothing the learner should know changed
let least = false;
export function lighter() {
  const next = lower(level); if (next) { setGraphics(next); return next; }
  if (!least) { least = true; ratio = 0.8; fit(); } return null;
}
