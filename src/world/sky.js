// Light, sky and clouds. The sun follows the car, the sky follows the camera.
import * as T from 'three';
import { clamp } from '../sim/index.js';
import { NIGHT, TIMES, setEvening } from './light.js';

export function addSky({ scene, rnd }) {
  const hemi = new T.HemisphereLight(0xffffff, 0xffffff, 1); scene.add(hemi);
  const sun = new T.DirectionalLight(0xffffff, 1); sun.castShadow = true; sun.shadow.bias = -0.0006; sun.shadow.normalBias = 0.03; sun.shadow.camera.near = 1; sun.shadow.camera.far = 150;
  scene.add(sun, sun.target); const sunAt = new T.Vector3();
  const sky = new T.Group(); scene.add(sky); // moves with the camera
  const g = new T.SphereGeometry(1500, 32, 24), p = g.attributes.position, top = new T.Color(), edge = new T.Color(), glow = new T.Color(), k = new T.Color(), v = new T.Vector3(), w = new T.Vector3(); g.setAttribute('color', new T.Float32BufferAttribute(new Float32Array(p.count * 3), 3));
  sky.add(new T.Mesh(g, new T.MeshBasicMaterial({ vertexColors: true, side: T.BackSide, fog: false, depthWrite: false, toneMapped: false })));
  const cm = new T.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.75, fog: false, depthWrite: false }), ball = new T.SphereGeometry(1, 10, 7), cl = new T.InstancedMesh(ball, cm, 70), m = new T.Matrix4();
  for (let i = 0; i < 70; i++) { const t = Math.floor(i / 7) * 0.68 + rnd() * 0.16, r = 1050; m.makeScale(45 + rnd() * 60, 12 + rnd() * 16, 40); m.setPosition(Math.cos(t) * r, 300 + (Math.floor(i / 7) % 3) * 70 + rnd() * 18, Math.sin(t) * r); cl.setMatrixAt(i, m); }
  sky.add(cl);

  function setTime(name) {
    const t = TIMES[name]; NIGHT.value = name === 'dusk' ? 1 : 0;
    hemi.color.set(t.hemi[0]); hemi.groundColor.set(t.hemi[1]); hemi.intensity = t.hemi[2]; sun.color.set(t.sun[0]); sun.intensity = t.sun[1]; sunAt.fromArray(t.sun[2]);
    scene.fog.color.set(t.fog[0]); cm.color.set(t.cloud[0]); cm.opacity = t.cloud[1]; scene.environmentIntensity = t.shine;
    [top, edge, glow].forEach((c, i) => c.set(t.sky[i])); w.set(sunAt.x, 0, sunAt.z).normalize(); const c = g.attributes.color;
    for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i); const up = clamp(v.y / 700, 0, 1), near = clamp((v.x * w.x + v.z * w.z) / 1500, 0, 1) ** 2; k.copy(edge).lerp(glow, near).lerp(top, up ** (0.6 - 0.05 * near)); c.setXYZ(i, k.r, k.g, k.b); }
    c.needsUpdate = true; setEvening(scene, name === 'dusk');
  }
  return { sun, sky, sunAt, setTime };
}
