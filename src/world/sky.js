// Light, sky and clouds. The sun follows the car, the sky follows the camera.
import * as T from 'three';
import { clamp } from '../sim/index.js';

export function addSky({ scene, rnd }) {
  scene.add(new T.HemisphereLight(0xdcefff, 0x7d6a4a, 1.7));
  const sun = new T.DirectionalLight(0xfff0d2, 2.6); sun.castShadow = true; sun.shadow.mapSize.set(1536, 1536);
  Object.assign(sun.shadow.camera, { left: -24, right: 24, top: 24, bottom: -24, near: 1, far: 130 }); sun.shadow.bias = -0.0006; sun.shadow.normalBias = 0.03;
  scene.add(sun, sun.target);
  const sky = new T.Group(); scene.add(sky); // moves with the camera
  {
    const g = new T.SphereGeometry(1500, 24, 14), p = g.attributes.position, c = [], a = new T.Color(0x2f86d6), b = new T.Color(0xdcecf3), k = new T.Color();
    for (let i = 0; i < p.count; i++) { k.copy(b).lerp(a, clamp(p.getY(i) / 700, 0, 1) ** 0.6); c.push(k.r, k.g, k.b); }
    g.setAttribute('color', new T.Float32BufferAttribute(c, 3));
    sky.add(new T.Mesh(g, new T.MeshBasicMaterial({ vertexColors: true, side: T.BackSide, fog: false, depthWrite: false, toneMapped: false })));
    const cm = new T.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.75, fog: false, depthWrite: false }), ball = new T.SphereGeometry(1, 10, 7), cl = new T.InstancedMesh(ball, cm, 70), m = new T.Matrix4();
    for (let i = 0; i < 70; i++) { const t = Math.floor(i / 7) * 0.68 + rnd() * 0.16, r = 1050; m.makeScale(45 + rnd() * 60, 12 + rnd() * 16, 40); m.setPosition(Math.cos(t) * r, 300 + (Math.floor(i / 7) % 3) * 70 + rnd() * 18, Math.sin(t) * r); cl.setMatrixAt(i, m); }
    sky.add(cl);
  }
  return { sun, sky };
}
