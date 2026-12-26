// Car bodies, motos and buses.
import * as T from 'three';

export function makeVehicles({ mat, add, box, cyl }, person) {
  const UP = new T.Vector3(0, 1, 0);
  function profile(pts, w, m, bevel = 0.06) { const s = new T.Shape(); pts.forEach(([x, y], i) => i ? s.lineTo(x, y) : s.moveTo(x, y)); s.closePath(); const g = new T.ExtrudeGeometry(s, { depth: w - bevel * 2, bevelEnabled: true, bevelSize: bevel, bevelThickness: bevel, bevelSegments: 3 }); g.translate(0, 0, -w / 2 + bevel); const q = new T.Mesh(g, m); q.castShadow = true; return q; }
  function carBody(color, own) {
    const g = new T.Group(), paint = new T.MeshPhongMaterial({ color, shininess: 90, specular: 0x777777 }), dark = mat(0x1c2024), chrome = mat(0xc9d0d4), wheels = [];
    g.add(profile([[-0.66, 0.34], [3.2, 0.3], [3.23, 0.62], [3.0, 0.78], [2.15, 0.92], [-0.6, 0.94], [-0.69, 0.7]], 1.7, paint));
    const glassM = new T.MeshPhongMaterial({ color: 0x9fc4d6, transparent: true, opacity: own ? 0.16 : 0.75, shininess: 120, side: T.DoubleSide, depthWrite: false });
    const roofM = paint, q = (a, b, c, d, m) => { const v = new T.BufferGeometry(); v.setAttribute('position', new T.Float32BufferAttribute([...a, ...b, ...c, ...a, ...c, ...d], 3)); v.computeVertexNormals(); const o = new T.Mesh(v, m); g.add(o); return o; };
    const A = 2.18, Bx = 1.5, Cx = -0.05, Dx = -0.58, lo = 0.95, hi = 1.45, wl = 0.8, wh = 0.62;
    q([A, lo, -wl], [A, lo, wl], [Bx, hi, wh], [Bx, hi, -wh], glassM); q([Dx, lo, wl], [Dx, lo, -wl], [Cx, hi, -wh], [Cx, hi, wh], glassM);
    for (const k of [-1, 1]) q([A, lo, k * wl], [Bx, hi, k * wh], [Cx, hi, k * wh], [Dx, lo, k * wl], glassM);
    const roof = box(Bx - Cx + 0.1, 0.06, wh * 2 + 0.08, roofM, (Bx + Cx) / 2, hi + 0.03, 0, g); roof.castShadow = true;
    const rod = (a, b, r = 0.032, m = paint) => { const u = new T.Vector3(...a), v = new T.Vector3(...b), o = new T.Mesh(new T.CylinderGeometry(r, r, u.distanceTo(v), 6), m); o.position.copy(u).add(v).multiplyScalar(0.5); o.quaternion.setFromUnitVectors(UP, v.sub(u).normalize()); o.castShadow = true; g.add(o); };
    for (const k of [-1, 1]) { rod([A, lo, k * wl], [Bx, hi, k * wh]); rod([Dx, lo, k * wl], [Cx, hi, k * wh], 0.05); rod([0.72, lo, k * wl], [0.72, hi, k * wh], 0.03, dark); box(0.1, 0.06, 0.16, dark, 1.98, 0.98, k * 0.9, g); box(0.07, 0.13, 0.2, paint, 1.98, 1.04, k * 1.0, g); box(0.05, 0.12, 0.34, new T.MeshBasicMaterial({ color: 0xfdf6dc }), 3.24, 0.64, k * 0.6, g); }
    box(0.04, 0.1, 0.5, dark, 3.28, 0.5, 0, g); box(0.03, 0.11, 0.5, mat(0xf2c21c), -0.76, 0.52, 0, g);
    g.blink = {}; g.stop = []; for (const k of [-1, 1]) { const m = new T.MeshBasicMaterial({ color: 0x7a1512 }); box(0.04, 0.14, 0.26, m, -0.76, 0.76, k * 0.62, g); g.stop.push(m); const b = new T.MeshBasicMaterial({ color: 0x9a5a14 }); box(0.05, 0.09, 0.12, b, -0.76, 0.62, k * 0.7, g); box(0.05, 0.08, 0.12, b, 3.24, 0.52, k * 0.76, g); g.blink[k] = b; }
    for (const [x, z] of [[0, -0.76], [0, 0.76], [2.5, -0.76], [2.5, 0.76]]) { const h = new T.Group(), sp = new T.Group(); h.position.set(x, 0.29, z); h.add(sp); const t = cyl(0.29, 0.29, 0.2, mat(0x17191b), 0, 0, 0, sp, 20); t.rotation.x = Math.PI / 2; const r = cyl(0.17, 0.17, 0.215, chrome, 0, 0, 0, sp, 6); r.rotation.x = Math.PI / 2; g.add(h); wheels.push({ h, sp, front: x > 1 }); }
    g.wheels = wheels; return g;
  }
  function moto() { const g = new T.Group(), k = mat(0x181a1c), r = mat(0xc8201f); for (const x of [-0.6, 0.6]) { const w = add(new T.TorusGeometry(0.27, 0.06, 8, 20), k, x, 0.33, 0, g); w.castShadow = true; } box(0.8, 0.16, 0.2, r, 0.05, 0.72, 0, g).castShadow = true; box(0.6, 0.08, 0.22, k, -0.25, 0.84, 0, g); box(0.4, 0.3, 0.2, mat(0x777f85), 0, 0.45, 0, g); box(0.05, 0.05, 0.6, k, 0.48, 1.0, 0, g); const p = person({ seated: true, shirt: 0xd8372b }); p.scale.setScalar(0.92); p.position.set(-0.12, 0.08, 0); g.add(p); add(new T.SphereGeometry(0.16, 12, 9), r, -0.12, 1.6, 0, g); return g; }
  function bus() { const g = new T.Group(), w = mat(0xf3f3ef), y = mat(0x2f8f5b); box(4.8, 1.55, 1.8, w, 1.4, 1.25, 0, g).castShadow = true; box(4.84, 0.22, 1.84, y, 1.4, 0.95, 0, g); box(4.4, 0.55, 1.84, mat(0x33454f), 1.3, 1.55, 0, g); box(0.05, 0.6, 1.6, mat(0x33454f), 3.82, 1.5, 0, g); for (const x of [0, 2.9]) for (const z of [-0.8, 0.8]) cyl(0.33, 0.33, 0.22, mat(0x15181a), x, 0.33, z, g).rotation.x = Math.PI / 2; g.children.forEach(c => c.position.x -= 0.6); return g; }
  return { carBody, moto, bus };
}
