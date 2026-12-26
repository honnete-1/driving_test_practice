// Simple people: waiting learners, the teacher, the examiner, riders and pedestrians.
import * as T from 'three';

export function makePeople({ rnd, mat, add, box, cyl }) {
  const shirts = [0x1f6fb5, 0xd9482b, 0xf0b429, 0x2f8f5b, 0x7a3f8f, 0xe8e4da, 0x243b63], skins = [0x5a3825, 0x6d452e, 0x4a2d1d, 0x7c5236];
  function person(o = {}) {
    const g = new T.Group(), sk = mat(o.skin || skins[Math.floor(rnd() * 4)]), sh = mat(o.shirt || shirts[Math.floor(rnd() * 7)]), tr = mat(o.pants || 0x2a3140), legs = [];
    if (!o.seated) for (const k of [-1, 1]) { const l = new T.Group(); l.position.set(0, 0.86, k * 0.09); cyl(0.075, 0.06, 0.84, tr, 0, -0.43, 0, l, 8); box(0.24, 0.08, 0.1, mat(0x1b1b1b), 0.05, -0.83, 0, l); g.add(l); legs.push(l); }
    else for (const k of [-1, 1]) box(0.5, 0.15, 0.16, tr, 0.28, 0.88, k * 0.11, g);
    if (o.shins) for (const k of [-1, 1]) { const q = box(0.13, 0.5, 0.13, tr, 0.58, 0.64, k * 0.11, g); q.rotation.z = 0.25; box(0.25, 0.08, 0.1, mat(0x1b1b1b), 0.71, 0.4, k * 0.11, g); }
    const t = add(new T.CapsuleGeometry(0.17, 0.34, 4, 10), sh, 0, 1.18, 0, g); t.scale.set(0.85, 1, 1.2);
    for (const k of [-1, 1]) { const a = add(new T.CapsuleGeometry(0.05, 0.42, 3, 8), sh, o.seated ? 0.13 : 0, 1.14, k * 0.25, g); a.rotation.z = o.seated ? 0.8 : 0; if (o.seated) add(new T.SphereGeometry(0.055, 8, 6), sk, 0.32, 0.98, k * 0.25, g); }
    if (o.vest) { const v = add(new T.CapsuleGeometry(0.18, 0.26, 4, 10), mat(0xd8f03a), 0, 1.17, 0, g); v.scale.set(0.9, 1, 1.2); const b = cyl(0.2, 0.2, 0.05, mat(0xdfe5e8), 0, 1.12, 0, g, 14); b.scale.set(0.82, 1, 1.1); }
    cyl(0.05, 0.06, 0.1, sk, 0, 1.48, 0, g, 8); const hd = add(new T.SphereGeometry(0.125, 14, 10), sk, 0, 1.62, 0, g); hd.scale.set(1, 1.15, 0.92);
    if (o.cap) { cyl(0.15, 0.13, 0.08, mat(o.cap), 0, 1.74, 0, g, 14); box(0.12, 0.015, 0.18, mat(0x111111), 0.14, 1.705, 0, g); }
    else { const h = add(new T.SphereGeometry(0.13, 12, 8, 0, 6.3, 0, 1.45), mat(0x17110d), -0.01, 1.645, 0, g); h.scale.set(1, 1.1, 0.96); if (o.bun) add(new T.SphereGeometry(0.07, 8, 6), mat(0x17110d), -0.09, 1.79, 0, g); }
    g.traverse(q => { q.castShadow = true; }); g.legs = legs; return g;
  }
  return person;
}
