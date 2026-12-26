// The learner's car: body, cabin, and the people inside.
import * as T from 'three';

export function makeOwnCar({ scene, mat, add, box, cyl }, person, carBody) {
  const car = carBody(0xd7dde0, true); scene.add(car);
  // Cabin
  const cabin = new T.Group(); car.add(cabin);
  const dk = mat(0x4a525b), seat = mat(0x5b6875), rim = mat(0x20262c);
  box(2.7, 0.03, 1.58, mat(0x343b43), 0.78, 1.0, 0, cabin); box(1.74, 0.02, 1.3, new T.MeshBasicMaterial({ color: 0x9d9a90 }), 0.7, 1.435, 0, cabin); for (const k of [-1, 1]) box(1.9, 0.1, 0.05, seat, 0.75, 1.01, k * 0.8, cabin);
  box(0.4, 0.14, 1.52, dk, 1.98, 0.97, 0, cabin); box(0.2, 0.08, 0.4, mat(0x2b3238), 1.86, 1.05, -0.36, cabin);
  for (const k of [-1, 1]) { box(0.14, 0.62, 0.46, seat, 0.42, 1.0, k * 0.36, cabin).rotation.z = 0.15; box(0.1, 0.16, 0.24, seat, 0.35, 1.38, k * 0.36, cabin); box(0.5, 0.12, 0.46, seat, 0.72, 0.9, k * 0.36, cabin); }
  box(0.13, 0.5, 1.3, seat, -0.2, 1.0, 0, cabin).rotation.z = 0.2;
  const wheelG = new T.Group(), spin = new T.Group(); wheelG.position.set(1.56, 1.02, -0.36); wheelG.rotation.y = -Math.PI / 2; wheelG.add(spin); spin.rotation.order = 'ZXY'; const tilt = new T.Group(); wheelG.remove(spin); wheelG.add(tilt); tilt.rotation.x = -0.38; tilt.add(spin);
  add(new T.TorusGeometry(0.185, 0.016, 10, 40), rim, 0, 0, 0, spin); cyl(0.055, 0.055, 0.03, dk, 0, 0, 0, spin, 16).rotation.x = Math.PI / 2; box(0.35, 0.026, 0.014, rim, 0, 0, 0, spin); box(0.026, 0.18, 0.014, dk, 0, -0.09, 0, spin); box(0.03, 0.03, 0.04, mat(0xf2c21c), 0, 0.185, 0, spin); cabin.add(wheelG);
  const lever = new T.Group(); lever.position.set(1.42, 0.92, 0); cyl(0.012, 0.012, 0.2, mat(0xb8bfc4), 0, 0.1, 0, lever, 8); add(new T.SphereGeometry(0.035, 12, 8), mat(0x111417), 0, 0.21, 0, lever); cabin.add(lever);
  const teacher = person({ seated: true, shirt: 0xf0b429, skin: 0x5f3d29 }), officer = person({ seated: true, shirt: 0x24495c, vest: true, cap: 0x24495c, skin: 0x4a2d1d }), driver = person({ seated: true, shirt: 0xe9e4d8, skin: 0x6d452e });
  for (const [p, z] of [[teacher, 0.36], [officer, 0.36], [driver, -0.36]]) { p.scale.setScalar(0.8); p.position.set(0.62, 0.05, z); cabin.add(p); }
  const clip = box(0.02, 0.07, 0.09, mat(0xc8201f), 1.0, 0.95, -0.12, cabin); // belt buckle
  const strap = box(0.02, 0.62, 0.05, mat(0x20262b), 0.83, 1.08, -0.36, cabin); strap.rotation.set(0.75, 0, 0.1);
  return { car, cabin, spin, lever, teacher, officer, driver, clip, strap };
}
