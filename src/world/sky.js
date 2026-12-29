// Light, sky and clouds. The sun follows the car, the sky follows the camera.
import * as T from 'three';
import { clamp } from '../sim/index.js';
import { WET } from './rain.js';
import { NIGHT, SKY, TIMES, lightOf, setEvening } from './light.js';

// Four white heaps with a flat grey foot, painted in one picture
function clouds(pic) {
  return pic(1024, 512, (c, W, H = 512) => {
    let s = 91; const rnd = () => (s = (s * 16807) % 2147483647) / 2147483647;
    for (let i = 0; i < 4; i++) {
      const w = W / 2, h = H / 2, X = (i % 2) * w, Y = (i >> 1) * h, foot = h * 0.74; c.save(); c.beginPath(); c.rect(X, Y, w, h); c.clip(); c.translate(X, Y);
      const puff = (x, y, r, tone, o) => { const g = c.createRadialGradient(x - r * 0.2, y - r * 0.25, r * 0.1, x, y, r); g.addColorStop(0, `rgba(${tone},${o})`); g.addColorStop(0.62, `rgba(${tone},${o * 0.8})`); g.addColorStop(1, `rgba(${tone},0)`); c.fillStyle = g; c.fillRect(x - r, y - r, r * 2, r * 2); };
      const tops = Array.from({ length: 4 }, () => [0.22 + rnd() * 0.56, 0.45 + rnd() * 0.55]), high = x => Math.max(...tops.map(([a, k]) => k * Math.exp(-(((x - a) / 0.13) ** 2)))) * 0.52 + 0.08;
      for (let k = 0; k < 230; k++) { const t = 0.12 + rnd() * 0.76, e = Math.min(1, 5 * Math.min(t - 0.06, 0.94 - t)), up = rnd() ** 0.8 * high(t) * e, r = h * (0.05 + 0.07 * rnd()) * (0.5 + 0.5 * e), v = Math.min(1, up / 0.4), n = Math.round(196 + 59 * v); puff(t * w, foot - up * h - r * 0.4, r, `${n},${Math.min(255, n + 3)},${Math.min(255, n + 9)}`, 0.5); }
      c.restore();
    }
  });
}
function shapeClouds(rnd) {
  const pos = [], uv = [], ix = [], N = 17;
  for (let i = 0; i < N; i++) { const t = (i + rnd() * 0.6) / N * 6.2832, up = [0.17, 0.36, 0.24, 0.52][i % 4] + rnd() * 0.05, R = 1200, w = R * (0.17 + rnd() * 0.12) * (up > 0.4 ? 1.25 : 1), h = w * 0.5, k = Math.floor(rnd() * 4), m = [Math.cos(t) * Math.cos(up) * R, Math.sin(up) * R, Math.sin(t) * Math.cos(up) * R], a = [-Math.sin(t), 0, Math.cos(t)], b = [-Math.cos(t) * Math.sin(up), Math.cos(up), -Math.sin(t) * Math.sin(up)], s = i * 4; for (const [f, g] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) { pos.push(...m.map((v, j) => v + a[j] * f * w + b[j] * g * h)); uv.push(((k % 2) + (f + 1) / 2) / 2, 1 - ((k >> 1) + (1 - g) / 2) / 2); } ix.push(s, s + 2, s + 1, s, s + 3, s + 2); }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2)); g.setIndex(ix); return g;
}

export function addSky({ scene, rnd, pic }) {
  const hemi = new T.HemisphereLight(0xffffff, 0xffffff, 1); scene.add(hemi);
  const sun = new T.DirectionalLight(0xffffff, 1); sun.castShadow = true; sun.shadow.bias = -0.0006; sun.shadow.normalBias = 0.03; sun.shadow.camera.near = 1; sun.shadow.camera.far = 150;
  scene.add(sun, sun.target); const sunAt = new T.Vector3();
  const sky = new T.Group(); scene.add(sky); // moves with the camera
  const g = new T.SphereGeometry(1500, 32, 24), p = g.attributes.position, top = new T.Color(), edge = new T.Color(), glow = new T.Color(), k = new T.Color(), v = new T.Vector3(), w = new T.Vector3(); g.setAttribute('color', new T.Float32BufferAttribute(new Float32Array(p.count * 3), 3));
  sky.add(new T.Mesh(g, new T.MeshBasicMaterial({ vertexColors: true, side: T.BackSide, fog: false, depthWrite: false, toneMapped: false })));
  sky.children[0].renderOrder = -40; const cm = new T.MeshBasicMaterial({ map: clouds(pic), color: 0xffffff, transparent: true, fog: false, depthWrite: false, toneMapped: false, side: T.DoubleSide }), cg = shapeClouds(rnd), cl = new T.Mesh(cg, cm); cl.renderOrder = -38; cl.frustumCulled = false; sky.add(cl);

  { // Stars and a moon for the evening. The moon stands where its light comes from
    const n = 620, at = new Float32Array(n * 3), tone = new Float32Array(n * 3); let s = 53; const r = () => (s = (s * 16807) % 2147483647) / 2147483647;
    for (let i = 0; i < n; i++) { const a = r() * 6.2832, up = 0.1 + 1.35 * r() ** 1.3, b = 0.25 + 0.75 * r() ** 4; at.set([Math.cos(a) * Math.cos(up) * 1300, Math.sin(up) * 1300, Math.sin(a) * Math.cos(up) * 1300], i * 3); tone.set([b * (0.85 + r() * 0.15), b * 0.92, b], i * 3); }
    const sg = new T.BufferGeometry(); sg.setAttribute('position', new T.BufferAttribute(at, 3)); sg.setAttribute('color', new T.BufferAttribute(tone, 3));
    const stars = new T.Points(sg, new T.PointsMaterial({ size: 2, sizeAttenuation: false, vertexColors: true, transparent: true, blending: T.AdditiveBlending, fog: false, depthWrite: false, toneMapped: false })); stars.renderOrder = -39.5; stars.frustumCulled = false;
    const face = pic(256, 256, c => { const halo = c.createRadialGradient(128, 128, 30, 128, 128, 128); halo.addColorStop(0, 'rgba(190,210,255,.5)'); halo.addColorStop(0.35, 'rgba(150,175,240,.14)'); halo.addColorStop(1, 'rgba(120,150,230,0)'); c.fillStyle = halo; c.fillRect(0, 0, 256, 256); c.fillStyle = '#f3f1e6'; c.beginPath(); c.arc(128, 128, 34, 0, 7); c.fill(); c.save(); c.clip(); for (let i = 0; i < 16; i++) { c.fillStyle = `rgba(150,152,160,${0.1 + r() * 0.18})`; c.beginPath(); c.arc(98 + r() * 60, 98 + r() * 60, 3 + r() * 11, 0, 7); c.fill(); } c.restore(); });
    const moon = new T.Mesh(new T.PlaneGeometry(300, 300), new T.MeshBasicMaterial({ map: face, transparent: true, fog: false, depthWrite: false, toneMapped: false })); moon.position.fromArray(TIMES.dusk.sun[2]).normalize().multiplyScalar(1290); moon.lookAt(0, 0, 0); moon.renderOrder = -39.4; moon.frustumCulled = false;
    for (const o of [stars, moon]) { o.userData.evening = true; o.visible = false; sky.add(o); }
  }

  function setTime(name, wet) {
    const t = lightOf(name, wet); NIGHT.value = t.dark ? 1 : 0; WET.value = wet ? 1 : 0;
    hemi.color.set(t.hemi[0]); hemi.groundColor.set(t.hemi[1]); hemi.intensity = t.hemi[2]; sun.color.set(t.sun[0]); sun.intensity = t.sun[1]; sunAt.fromArray(t.sun[2]);
    scene.fog.color.set(t.fog[0]); cm.color.set(t.cloud[0]); cm.opacity = t.cloud[1]; scene.environmentIntensity = t.shine;
    [top, edge, glow].forEach((c, i) => c.set(t.sky[i])); SKY[0].value.copy(top); SKY[1].value.copy(edge); w.set(sunAt.x, 0, sunAt.z).normalize().multiplyScalar(t.dark ? -1 : 1); /* the last daylight, opposite the moon */ const c = g.attributes.color;
    for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i); const up = clamp(v.y / 700, 0, 1), near = clamp((v.x * w.x + v.z * w.z) / 1500, 0, 1) ** 2; k.copy(edge).lerp(glow, near).lerp(top, up ** (0.6 - 0.05 * near)); c.setXYZ(i, k.r, k.g, k.b); }
    c.needsUpdate = true; setEvening(scene, !!t.dark); if (wet) for (const o of sky.children) if (o.userData.evening) o.visible = false; // no stars and no moon in the rain
  }
  return { sun, sky, sunAt, setTime };
}
