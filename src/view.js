// Drawing: the renderer, cameras, mirrors and replay rings.
import * as T from 'three';
import { groundAt } from './sim/index.js';
import { LEVELS, firstLevel, lower } from './quality.js';
import { save, w } from './save.js';
import { $, S, el, input } from './state.js';
import { makeWorld } from './world/index.js';
import { MODELS } from './world/models.js';
import { lightOf } from './world/light.js';

let ren = null;
try { ren = new T.WebGLRenderer({ canvas: el, antialias: true, powerPreference: 'high-performance' }); } catch { /* shown below */ }
if (!ren) { $('#load').textContent = w.noGl; throw new Error('no webgl'); }
ren.shadowMap.enabled = true; ren.shadowMap.type = T.PCFShadowMap; ren.toneMapping = T.ACESFilmicToneMapping; ren.toneMappingExposure = 0.92; ren.autoClear = false;
export const W3 = makeWorld();
// A simple sky and ground for the car's paint and glass to reflect, one for daylight and one for dusk
const mirrored = {};
function reflections(time, wet) {
  const name = time + !!wet, light = lightOf(time, wet); if (mirrored[name]) return mirrored[name]; const [top, edge, glow] = light.sky.map(c => new T.Color(c)), dusk = !!light.dark;
  const s = new T.Scene(), g = new T.SphereGeometry(10, 24, 16), p = g.attributes.position, c = [], k = new T.Color(); for (let i = 0; i < p.count; i++) { const y = p.getY(i) / 10, x = Math.atan2(p.getZ(i), p.getX(i)); if (y > 0.12 + 0.05 * Math.sin(x * 5)) k.copy(edge).lerp(glow, Math.max(0, -Math.cos(x))).lerp(top, Math.min(1, y * 1.3)); else if (y > -0.02) k.set(dusk ? 0x2b2f2c : 0x55683f); else k.set(dusk ? 0x26262b : 0x4c4a45); c.push(k.r, k.g, k.b); }
  g.setAttribute('color', new T.Float32BufferAttribute(c, 3)); s.add(new T.Mesh(g, new T.MeshBasicMaterial({ vertexColors: true, side: T.BackSide }))); const pm = new T.PMREMGenerator(ren); mirrored[name] = pm.fromScene(s, 0.02).texture; pm.dispose(); g.dispose(); return mirrored[name];
}
const cam = new T.PerspectiveCamera(60, 1, 0.06, 1700), calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
cam.layers.enable(1);
let level = save.gfx in LEVELS ? save.gfx : firstLevel(matchMedia('(pointer: coarse)').matches, Math.min(screen.width, screen.height)), Q = LEVELS[level], ratio = 1, VW = 1, VH = 1;
W3.setCar(save.car in MODELS ? save.car : 'hatch');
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
const EYE = [0.86, 1.28, -0.36], aside = () => Math.max(0, Math.min(0.13, (VW / VH - 1) * 0.2));
export const chase = { p: new T.Vector3(), init: false };
const a = new T.Vector3(), b = new T.Vector3();
export function camera(dt) {
  if (small !== (document.body.classList.contains('home') && VW <= 900)) fit();
  const c = W3.car; cam.up.set(0, 1, 0); cam.near = 0.06;
  if (S.mode === 'wait') { // sitting under the roof of the waiting area, with the officer and the cars in front
    cam.fov = VW > VH ? 46 : 66; cam.position.set(-35, 1.55, 21.9); cam.lookAt(-24.5 + (calm ? 0 : Math.sin(S.clock * 0.25) * 1.2), VW > VH ? 0.6 : -0.6, 11); if (VW > VH) cam.setViewOffset(VW, VH, 0, VH * 0.1, VW, VH); else cam.clearViewOffset(); el.style.visibility = 'visible';
  } else if (S.mode === 'home' || S.mode === 'done' && !S.run) {
    const t = calm ? 0.62 : 0.62 + Math.sin(S.clock * 0.16) * 0.5, wide = VW > 900; cam.fov = 40; c.updateMatrixWorld(); a.set(1.27 + Math.cos(t) * 6.6, 1.75, -Math.sin(t) * 6.6); cam.position.copy(c.localToWorld(a)); b.set(1.27, 0.95, 0); cam.lookAt(c.localToWorld(b)); // a slow look at the chosen car
     el.style.visibility = 'visible'; if (wide) cam.setViewOffset(VW, VH, -VW * 0.23, 0, VW, VH); else cam.clearViewOffset();
  } else {
    cam.clearViewOffset(); c.updateMatrixWorld();
    if (S.tour) { // looking at one part of the car
      const p = W3.own.parts[S.tour.id], k = S.tour.eye ? 1 - Math.exp(-5 * dt) : 1; S.tour.eye ||= new T.Vector3(...p.eye); S.tour.look ||= new T.Vector3(...p.at); S.tour.eye.lerp(a.set(...p.eye), k); S.tour.look.lerp(b.set(...p.at), k); cam.fov = VW > VH ? 50 : 62; cam.setViewOffset(VW, VH, 0, VH * 0.14, VW, VH); cam.position.copy(c.localToWorld(a.copy(S.tour.eye))); cam.lookAt(c.localToWorld(b.copy(S.tour.look)));
    } else if (S.view === 'drive') { const bk = input.back; if ((S.look.t -= dt) < 0) { S.look.yaw *= 0.92; S.look.pitch *= 0.92; } const y = bk ? Math.PI - 0.04 : S.look.yaw; const tallScreen = VW <= VH; cam.fov = tallScreen ? 82 : 62; a.set(bk ? 0.64 : EYE[0], (bk ? 1.31 : EYE[1]) + W3.own.lift, bk ? -0.05 : EYE[2]); b.set(a.x + Math.cos(y) * 4, a.y - (bk ? 0.32 : tallScreen ? 1 : 0.56) + S.look.pitch * -4, a.z - Math.sin(y) * 4); if (!bk && !tallScreen) cam.setViewOffset(VW, VH, VW * aside(), 0, VW, VH); // the wheel stands left of the middle, so the gear lever and the right mirror are in the picture too
      cam.position.copy(c.localToWorld(a)); cam.lookAt(c.localToWorld(b)); }
    else if (S.view === 'chase') { if ((S.look.t -= dt) < 0) { S.look.yaw *= 0.95; S.look.pitch *= 0.95; } const y = S.look.yaw, f = VW > VH ? 1 : 1.35; cam.fov = 58; a.set(1.3 - Math.cos(y - 0.23) * 7 * f, Math.max(0.7, 3.1 + S.look.pitch * 5), -Math.sin(y - 0.23) * 7 * f); c.localToWorld(a); if (!chase.init) { chase.p.copy(a); chase.init = true; } chase.p.lerp(a, 1 - Math.exp(-(Math.abs(y) > 0.03 ? 12 : 3) * dt)); cam.position.copy(chase.p); b.set(1.6, 0.7, 0); cam.lookAt(c.localToWorld(b)); }
    else { const h = VW > VH ? 21 : 30; cam.fov = 48; b.set(1.2, 0, 0); c.localToWorld(b); cam.position.set(b.x, b.y + h, b.z + 0.5); cam.up.set(0, 0, -1); cam.lookAt(b); }
  }
  cam.updateProjectionMatrix(); cam.updateMatrixWorld();
}

// Where a point of the car is on the screen, in pixels
export function spotOnScreen(p) { b.set(...p); W3.car.localToWorld(b).project(cam); return { x: (b.x + 1) / 2 * VW, y: (1 - b.y) / 2 * VH }; }
// The middle and the size of the steering wheel: the real one from the driver's seat, a drawn one from outside
let seat = [0, 0, 0], seatKey = '';
export function wheelSpot() {
  if (S.view !== 'drive') { const r = Math.min(74, VH * 0.17); return VW > VH ? [VW * 0.37, VH - r * 1.12 - 14, r] : [VW / 2, VH - 210 - r * 1.12, r]; }
  const key = VW + ',' + VH + W3.own.lift; if (key !== seatKey && !input.back && Math.abs(S.look.yaw) + Math.abs(S.look.pitch) < 0.001) { seatKey = key; const l = W3.own.lift, m = spotOnScreen([1.545, 0.995 + l, -0.36]), e = spotOnScreen([1.545, 0.995 + l, -0.36 + W3.own.radius]); seat = [m.x, m.y, Math.hypot(e.x - m.x, e.y - m.y)]; }
  return seat;
}

export function paint() {
  const seen = Q.far / 1700; W3.sky.scale.setScalar(seen); W3.sky.position.copy(cam.position); if (W3.weather.rain.visible) W3.weather.follow(cam.position, S.clock, S.run ? S.run.car : { th: 0, v: 0 }, S.mode === 'drive' && S.view === 'drive'); glassOn(S.mode === 'drive' && S.view === 'drive');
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
export function setLight(name, wet) { W3.scene.environment = reflections(name, wet); ren.toneMappingExposure = lightOf(name, wet).exposure; W3.setLight(name, wet); }
setGraphics(level); setLight(save.time, save.rain);

// Slow device: go one level down. On Low already: draw fewer pixels, once. Returns the new level, or null when nothing the learner should know changed
let least = false;
export function lighter() {
  const next = lower(level); if (next) { setGraphics(next); return next; }
  if (!least) { least = true; ratio = 0.8; fit(); } return null;
}
