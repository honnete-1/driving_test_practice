// Everything you see: yard, roads, hills, city, car, people. Plan (x, y) maps to three.js (x, height, -y).
function makeWorld(T) {
  const scene = new T.Scene(), FOG = 0xc4dcea;
  scene.fog = new T.Fog(FOG, 160, 1050);
  let seed = 7; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const mat = (c, o) => new T.MeshLambertMaterial(Object.assign({ color: c }, o));
  const add = (g, m, x, y, z, p = scene) => { const q = new T.Mesh(g, m); q.position.set(x, y, z); p.add(q); return q; };
  const box = (w, h, d, m, x, y, z, p) => add(new T.BoxGeometry(w, h, d), m, x, y, z, p);
  const cyl = (r1, r2, h, m, x, y, z, p, n = 12) => add(new T.CylinderGeometry(r1, r2, h, n), m, x, y, z, p);

  // Light and sky
  scene.add(new T.HemisphereLight(0xdcefff, 0x7d6a4a, 1.7));
  const sun = new T.DirectionalLight(0xfff0d2, 2.6); sun.castShadow = true; sun.shadow.mapSize.set(1536, 1536);
  Object.assign(sun.shadow.camera, { left: -24, right: 24, top: 24, bottom: -24, near: 1, far: 130 }); sun.shadow.bias = -0.0006; sun.shadow.normalBias = 0.03;
  scene.add(sun, sun.target);
  {
    const g = new T.SphereGeometry(1500, 24, 14), p = g.attributes.position, c = [], a = new T.Color(0x2f86d6), b = new T.Color(0xdcecf3), k = new T.Color();
    for (let i = 0; i < p.count; i++) { k.copy(b).lerp(a, clamp(p.getY(i) / 700, 0, 1) ** 0.6); c.push(k.r, k.g, k.b); }
    g.setAttribute('color', new T.Float32BufferAttribute(c, 3));
    scene.add(new T.Mesh(g, new T.MeshBasicMaterial({ vertexColors: true, side: T.BackSide, fog: false, depthWrite: false, toneMapped: false })));
    const cm = new T.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.75, fog: false, depthWrite: false }), ball = new T.SphereGeometry(1, 10, 7), cl = new T.InstancedMesh(ball, cm, 70), m = new T.Matrix4();
    for (let i = 0; i < 70; i++) { const t = Math.floor(i / 7) * 0.68 + rnd() * 0.16, r = 1050; m.makeScale(45 + rnd() * 60, 12 + rnd() * 16, 40); m.setPosition(Math.cos(t) * r, 300 + (Math.floor(i / 7) % 3) * 70 + rnd() * 18, Math.sin(t) * r); cl.setMatrixAt(i, m); }
    scene.add(cl);
  }

  // Terrain: Kigali's hills around a flat test area
  const wave = (x, y) => 0.5 + 0.25 * Math.sin(x * 0.0085 + 1.3) * Math.cos(y * 0.0073) + 0.25 * Math.sin((x + y) * 0.0052 + 0.6);
  const land = (x, y) => { const d = Math.hypot(Math.max(Math.abs(x) - 104, 0), Math.max(Math.abs(y) - 84, 0)); return smooth(0, 420, d) * (25 + 125 * wave(x, y)); };
  {
    const n = 110, g = new T.PlaneGeometry(2400, 2400, n, n), p = g.attributes.position, c = [], A = new T.Color(0x5f8f3c), B = new T.Color(0x3c6f38), D = new T.Color(0xa86038), k = new T.Color();
    for (let i = 0; i < p.count; i++) {
      const warp = v => Math.sign(v) * 1200 * Math.pow(Math.abs(v) / 1200, 1.7), x = warp(p.getX(i)), y = warp(p.getY(i)), h = land(x, y);
      p.setXYZ(i, x, h - 0.35, -y); k.copy(A).lerp(B, wave(y, x)); if (Math.sin(x * 0.045) * Math.cos(y * 0.04) > 0.72) k.lerp(D, 0.55); c.push(k.r, k.g, k.b);
    }
    g.setAttribute('color', new T.Float32BufferAttribute(c, 3)); g.computeVertexNormals();
    const t = new T.Mesh(g, new T.MeshLambertMaterial({ vertexColors: true, side: T.DoubleSide })); t.renderOrder = -30; scene.add(t);
  }
  // Flat layers are painted in order without depth, so lines never flicker
  let layer = -29; const flat = (shape, color, o = {}) => { const g = new T.ShapeGeometry(shape, 16); g.rotateX(-Math.PI / 2); const m = new T.Mesh(g, mat(color, { depthWrite: false, transparent: false, ...o })); m.renderOrder = layer += 0.02; m.receiveShadow = true; scene.add(m); return m; };
  const rect = (x0, y0, x1, y1) => { const s = new T.Shape(); s.moveTo(x0, y0); s.lineTo(x1, y0); s.lineTo(x1, y1); s.lineTo(x0, y1); s.closePath(); return s; };
  const rrect = (a, b, r, S = T.Shape) => { const s = new S(); s.moveTo(-a + r, -b); s.lineTo(a - r, -b); s.absarc(a - r, -b + r, r, -Math.PI / 2, 0); s.lineTo(a, b - r); s.absarc(a - r, b - r, r, 0, Math.PI / 2); s.lineTo(-a + r, b); s.absarc(-a + r, b - r, r, Math.PI / 2, Math.PI); s.lineTo(-a, -b + r); s.absarc(-a + r, -b + r, r, Math.PI, 1.5 * Math.PI); return s; };
  const disc = (x, y, r) => { const s = new T.Shape(); s.absarc(x, y, r, 0, 6.2832); return s; };
  const W = 0xf4f1e6, ASPH = 0x55585c, PAVE = 0xb9a48c;
  flat(rect(-108, -88, 108, 88), 0x68963f);
  const ring = (a, b, r, c, d, q, col) => { const s = rrect(a, b, r); s.holes.push(rrect(c, d, q, T.Path)); flat(s, col); };
  ring(68.5, 50.5, 14.5, 55.5, 37.5, 2, PAVE); flat(disc(62, 44, 17), PAVE);
  flat(rect(60, 37.5, 108, 50.5), PAVE); flat(rect(55.5, 40, 68.5, 88), PAVE); flat(rect(-108, 37.5, -56, 50.5), PAVE);
  ring(66, 48, 12, 58, 40, 4, ASPH); flat(disc(62, 44, 14), ASPH);
  flat(rect(62, 40, 108, 48), ASPH); flat(rect(58, 44, 66, 88), ASPH); flat(rect(-108, 40, -58, 48), ASPH);
  // Yard
  flat(rect(-44, -26, 44, 26), 0xa9643e); flat(rect(-41, -23.5, 41, 24), 0x6a6c6e);
  const seg = (x0, y0, x1, y1, w = 0.12, c = W) => { const d = Math.hypot(x1 - x0, y1 - y0), a = (x1 - x0) / d * w / 2, b = (y1 - y0) / d * w / 2, s = new T.Shape(); s.moveTo(x0 - b, y0 + a); s.lineTo(x1 - b, y1 + a); s.lineTo(x1 + b, y1 - a); s.lineTo(x0 + b, y0 - a); s.closePath(); return s; };
  const lines = [], L = (...a) => lines.push(seg(...a));
  const many = (list, col) => { const g = new T.ShapeGeometry(list, 6); g.rotateX(-Math.PI / 2); const m = new T.Mesh(g, mat(col, { depthWrite: false })); m.renderOrder = layer += 0.02; m.receiveShadow = true; scene.add(m); };
  const frame = b => { L(b.x0, b.y0, b.x1, b.y0); L(b.x1, b.y0, b.x1, b.y1); L(b.x0, b.y0, b.x0, b.y1); };
  frame(BAY); L(-20, BAY.y1, BAY.x0, BAY.y1); L(BAY.x1, BAY.y1, 24, BAY.y1); L(-20, -11.8, 24, -11.8);
  frame({ x0: TBAY.x0, x1: TBAY.x1, y0: TBAY.y1, y1: TBAY.y0 }); L(-16, 7.5, 8, 7.5); L(11, 7.5, 26, 7.5); L(-16, 0.6, 26, 0.6);
  L(REV.x0, REV.y + REV.w, REV.x1, REV.y + REV.w); L(REV.x0, REV.y - REV.w, REV.x1, REV.y - REV.w); L(REV.x0, REV.y - REV.w, REV.x0, REV.y + REV.w); L(-25.5, REV.y - REV.w, -25.5, REV.y + REV.w, 0.1);
  // Road markings
  for (let s = 0; s < 400; s += 6) for (const [a, b, c, d] of [[-52, -44, 1, 0], [62, -34, 0, 1], [40, 44, -1, 0], [-62, 34, 0, -1]]) { const len = c ? (a < 0 ? 104 : 90) : (a > 0 ? 62 : 68); if (s + 3 < len) L(a + c * s, b + d * s, a + c * (s + 3), b + d * (s + 3)); }
  for (let s = 78; s < 106; s += 6) { L(s, 44, s + 3, 44); if (s < 86) L(62, s - 16, 62, s - 13); L(-s + 8, 44, -s + 5, 44); }
  for (let x = 58.5; x < 66; x += 1) lines.push(rect(x, -5.6, x + 0.5, -2.4));
  L(62.2, -7.4, 65.8, -7.4, 0.3); for (let x = 62.3; x < 65.6; x += 0.9) L(x, 29.4, x + 0.5, 29.4, 0.35);
  const sx = at(ROUTE, MARK.stop).x; L(sx, 44.2, sx, 47.8, 0.4); L(-34, -47.8, -34, -44.2, 0.25);
  many(lines, W);
  flat(disc(62, 44, 7.2), 0xe8e2d2); flat(disc(62, 44, 6.7), 0x5d9440);

  // Terrain-following road stubs
  const strip = (pts, w, col, up) => { const v = [], ix = []; pts.forEach(([x, y], i) => { const [a, b] = i < pts.length - 1 ? [pts[i], pts[i + 1]] : [pts[i - 1], pts[i]], d = Math.hypot(b[0] - a[0], b[1] - a[1]), nx = -(b[1] - a[1]) / d * w, ny = (b[0] - a[0]) / d * w, h = land(x, y) + up; v.push(x + nx, h, -y - ny, x - nx, h, -y + ny); if (i) { const k = i * 2; ix.push(k - 2, k - 1, k, k - 1, k + 1, k); } }); const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(v, 3)); g.setIndex(ix); g.computeVertexNormals(); scene.add(new T.Mesh(g, mat(col, { side: T.DoubleSide }))); };
  const run = (x0, y0, dx, dy) => Array.from({ length: 60 }, (_, i) => [x0 + dx * i * 6 + dy * Math.sin(i * 0.12) * 26, y0 + dy * i * 6 + dx * Math.sin(i * 0.12) * 26]);
  for (const [a, b, c, d] of [[106, 44, 1, 0], [62, 86, 0, 1], [-106, 44, -1, 0]]) strip(run(a, b, c, d), 4, ASPH, 0.5);

  // The hill for démarrage
  {
    const pts = [], n = 60, g = new T.BufferGeometry(), v = [], ix = [], side = [], si = [];
    for (let i = 0; i <= n; i++) { const x = HILL.a + (HILL.d - HILL.a) * i / n, h = hillAt(x) + 0.015; v.push(x, h, -HILL.y0, x, h, -HILL.y1); side.push(x, h, -HILL.y0, x, 0, -HILL.y0, x, h, -HILL.y1, x, 0, -HILL.y1); if (i) { const k = i * 2; ix.push(k - 2, k, k - 1, k - 1, k, k + 1); const q = i * 4; si.push(q - 4, q - 3, q, q - 3, q + 1, q, q - 2, q + 2, q - 1, q - 1, q + 2, q + 3); } }
    g.setAttribute('position', new T.Float32BufferAttribute(v, 3)); g.setIndex(ix); g.computeVertexNormals(); const m = new T.Mesh(g, mat(0x7a7c7e, { side: T.DoubleSide })); m.receiveShadow = true; scene.add(m);
    const q = new T.BufferGeometry(); q.setAttribute('position', new T.Float32BufferAttribute(side, 3)); q.setIndex(si); q.computeVertexNormals(); scene.add(new T.Mesh(q, mat(0xc77a4c, { side: T.DoubleSide })));
    const post = mat(0xf2f0e8), rail = mat(0xd8372b);
    for (let i = 0; i < 40; i += 2) for (const y of [HILL.y0 + 0.05, HILL.y1 - 0.05]) { const x = HILL.a + 1 + i, h = hillAt(x), a = Math.atan2(hillAt(x + 1.9) - h, 1.9), m = box(1.95, 0.16, 0.1, i % 4 ? post : rail, x + 0.95, (h + hillAt(x + 1.9)) / 2 + 0.2, -y); m.rotation.z = a; m.castShadow = true; }
    const lx = -4.1, ln = box(0.35, 0.02, 4.6, mat(W), lx, hillAt(lx) + 0.04, -18.5); ln.rotation.z = Math.atan(0.12);
  }

  // Signs drawn on canvas
  const pic = (w, h, f) => { const c = document.createElement('canvas'); c.width = w; c.height = h; f(c.getContext('2d'), w, h); const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 4; return t; };
  const sign = (x, y, face, f, h = 2.3, w = 0.8, ht = 0.8) => { const g = new T.Group(); cyl(0.035, 0.035, h, mat(0x9aa0a4), 0, h / 2, 0, g, 8); const m = new T.Mesh(new T.PlaneGeometry(w, ht), new T.MeshBasicMaterial({ map: pic(256, 256 * ht / w, f), transparent: true, alphaTest: 0.4, side: T.DoubleSide })); m.position.set(0, h + ht / 2 - 0.15, 0.05); g.add(m); g.position.set(x, 0, -y); g.rotation.y = face; scene.add(g); };
  const circ = (c, fill, edge) => { c.beginPath(); c.arc(128, 128, 118, 0, 7); c.fillStyle = edge; c.fill(); c.beginPath(); c.arc(128, 128, 90, 0, 7); c.fillStyle = fill; c.fill(); };
  const txt = (c, s, x, y, px, col) => { c.fillStyle = col; c.font = `800 ${px}px Overpass, Arial, sans-serif`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(s, x, y); };
  const S = {
    limit: c => { circ(c, '#fff', '#c8201f'); txt(c, '40', 128, 136, 112, '#111'); },
    stop: c => { c.beginPath(); for (let i = 0; i < 8; i++) c.lineTo(128 + 122 * Math.cos((i + 0.5) * Math.PI / 4), 128 + 122 * Math.sin((i + 0.5) * Math.PI / 4)); c.closePath(); c.fillStyle = '#c8201f'; c.fill(); c.lineWidth = 8; c.strokeStyle = '#fff'; c.stroke(); txt(c, 'STOP', 128, 134, 76, '#fff'); },
    give: c => { const t = (k, col) => { c.beginPath(); c.moveTo(12 + k * 1.7, 26 + k); c.lineTo(244 - k * 1.7, 26 + k); c.lineTo(128, 232 - k * 2); c.closePath(); c.fillStyle = col; c.fill(); }; t(0, '#c8201f'); t(24, '#fff'); },
    zebra: c => { c.fillStyle = '#1557a6'; c.fillRect(8, 8, 240, 240); c.fillStyle = '#fff'; c.beginPath(); c.moveTo(128, 34); c.lineTo(224, 214); c.lineTo(32, 214); c.fill(); c.strokeStyle = c.fillStyle = '#111'; c.lineWidth = 13; c.lineCap = 'round'; c.beginPath(); c.arc(130, 96, 11, 0, 7); c.fill(); c.beginPath(); c.moveTo(130, 116); c.lineTo(126, 150); c.lineTo(146, 186); c.moveTo(126, 150); c.lineTo(104, 186); c.moveTo(130, 122); c.lineTo(152, 142); c.moveTo(130, 122); c.lineTo(108, 142); c.stroke(); },
    ring: c => { circ(c, '#1557a6', '#1557a6'); c.strokeStyle = c.fillStyle = '#fff'; c.lineWidth = 20; for (let i = 0; i < 3; i++) { const a = i * 2.094; c.beginPath(); c.arc(128, 128, 60, a, a - 1.35, true); c.stroke(); c.save(); c.translate(128 + 60 * Math.cos(a - 1.4), 128 + 60 * Math.sin(a - 1.4)); c.rotate(a - 1.4 - Math.PI / 2); c.beginPath(); c.moveTo(-4, -26); c.lineTo(34, 0); c.lineTo(-4, 26); c.fill(); c.restore(); } }
  };
  const faceS = 0, faceE = Math.PI / 2, faceW = -Math.PI / 2;
  sign(-2, -51.4, faceW, S.limit); sign(69.2, -22, faceS, S.limit); sign(69.2, -8.2, faceS, S.zebra); sign(69.2, 24, faceS, S.ring); sign(69.2, 28.4, faceS, S.give); sign(sx - 0.6, 51.2, faceE, S.stop);
  const board = (x, y, face, a, b) => sign(x, y, face, (c, w, h) => { c.fillStyle = '#0d4a8f'; c.fillRect(0, 0, w, h); c.lineWidth = 5; c.strokeStyle = '#fff'; c.strokeRect(6, 6, w - 12, h - 12); txt(c, a, w / 2, h * (b ? 0.36 : 0.54), 34, '#fff'); if (b) txt(c, b, w / 2, h * 0.7, 23, '#ffd23e'); }, 2.2, 3, 1.05);
  board(9, -21.6, faceS + Math.PI, 'PARKING', ''); board(9.5, 14.7, faceS, 'T-CROSS', ''); board(-17, 22.3, faceS, 'DÉMARRAGE', ''); board(-18, -9.3, faceS, 'REVERSE', 'gusubira inyuma'); board(80, 52, faceW, 'KIGALI', 'Kicukiro · Nyarugenge');

  // Yard wall, shelter, waiting people
  const wall = mat(0xe9dcc2), cap = mat(0xb5532f);
  for (const [w, d, x, y] of [[88, 0.25, 0, 26.3], [36, 0.25, -26, -26.3], [36, 0.25, 26, -26.3], [0.25, 52, -44.3, 0], [0.25, 52, 44.3, 0]]) { box(w, 1.5, d, wall, x, 0.75, -y).castShadow = true; box(w + 0.15, 0.12, d + 0.15, cap, x, 1.55, -y); }
  const shirts = [0x1f6fb5, 0xd9482b, 0xf0b429, 0x2f8f5b, 0x7a3f8f, 0xe8e4da, 0x243b63], skins = [0x5a3825, 0x6d452e, 0x4a2d1d, 0x7c5236];
  function person(o = {}) {
    const g = new T.Group(), sk = mat(o.skin || skins[Math.floor(rnd() * 4)]), sh = mat(o.shirt || shirts[Math.floor(rnd() * 7)]), tr = mat(o.pants || 0x2a3140), legs = [];
    if (!o.seated) for (const k of [-1, 1]) { const l = new T.Group(); l.position.set(0, 0.86, k * 0.09); cyl(0.075, 0.06, 0.84, tr, 0, -0.43, 0, l, 8); box(0.24, 0.08, 0.1, mat(0x1b1b1b), 0.05, -0.83, 0, l); g.add(l); legs.push(l); }
    else for (const k of [-1, 1]) box(0.5, 0.15, 0.16, tr, 0.28, 0.88, k * 0.11, g);
    const t = add(new T.CapsuleGeometry(0.17, 0.34, 4, 10), sh, 0, 1.18, 0, g); t.scale.set(0.85, 1, 1.2);
    for (const k of [-1, 1]) { const a = add(new T.CapsuleGeometry(0.05, 0.42, 3, 8), sh, o.seated ? 0.13 : 0, 1.14, k * 0.25, g); a.rotation.z = o.seated ? 0.8 : 0; if (o.seated) add(new T.SphereGeometry(0.055, 8, 6), sk, 0.32, 0.98, k * 0.25, g); }
    if (o.vest) { const v = add(new T.CapsuleGeometry(0.18, 0.26, 4, 10), mat(0xd8f03a), 0, 1.17, 0, g); v.scale.set(0.9, 1, 1.2); const b = cyl(0.2, 0.2, 0.05, mat(0xdfe5e8), 0, 1.12, 0, g, 14); b.scale.set(0.82, 1, 1.1); }
    cyl(0.05, 0.06, 0.1, sk, 0, 1.48, 0, g, 8); const hd = add(new T.SphereGeometry(0.125, 14, 10), sk, 0, 1.62, 0, g); hd.scale.set(1, 1.15, 0.92);
    if (o.cap) { cyl(0.15, 0.13, 0.08, mat(o.cap), 0, 1.74, 0, g, 14); box(0.12, 0.015, 0.18, mat(0x111111), 0.14, 1.705, 0, g); }
    else { const h = add(new T.SphereGeometry(0.13, 12, 8, 0, 6.3, 0, 1.45), mat(0x17110d), -0.01, 1.645, 0, g); h.scale.set(1, 1.1, 0.96); if (o.bun) add(new T.SphereGeometry(0.07, 8, 6), mat(0x17110d), -0.09, 1.79, 0, g); }
    g.traverse(q => { q.castShadow = true; }); g.legs = legs; return g;
  }
  box(9, 0.14, 3.4, cap, -34, 2.7, 21.6); for (const a of [-38, -30]) for (const b of [20.2, 23]) box(0.12, 2.7, 0.12, mat(0x4b5a66), a, 1.35, b); box(7.4, 0.1, 0.5, mat(0x8a5a33), -34, 0.5, 22.6);
  for (let i = 0; i < 6; i++) { const p = person({ bun: i % 2 }); p.position.set(-37 + i * 1.2, 0, 21.4 + (i % 3) * 0.5); p.rotation.y = 1.2 + rnd() * 0.8; scene.add(p); }
  { const o = person({ shirt: 0x24495c, vest: true, cap: 0x24495c }); o.position.set(-24, 0, 11); o.rotation.y = 0.6; scene.add(o); }

  // City: houses on the hills, shops by the road, towers downtown, trees
  const M = new T.Matrix4(), Q = new T.Quaternion(), UP = new T.Vector3(0, 1, 0), P = new T.Vector3(), Z = new T.Vector3(), C = new T.Color();
  const inst = (g, m, n) => { const q = new T.InstancedMesh(g, m, n); q.count = 0; q.frustumCulled = false; scene.add(q); return (x, h, y, a, w, t, d, c) => { M.compose(P.set(x, h, -y), Q.setFromAxisAngle(UP, a), Z.set(w, t, d)); q.setMatrixAt(q.count, M); if (c !== undefined) q.setColorAt(q.count, C.set(c)); q.count++; }; };
  const unit = new T.BoxGeometry(1, 1, 1), pyr = new T.CylinderGeometry(0, 0.78, 1, 4, 1); pyr.rotateY(Math.PI / 4);
  const walls = inst(unit, mat(0xffffff), 1900), roofs = inst(pyr, mat(0xffffff), 1500), glass = inst(unit, mat(0xffffff), 1800);
  const wc = [0xf0e4cc, 0xe6d2ad, 0xd9b98c, 0xf5efe2, 0xc98d63, 0xe9e2d6], rc = [0xb4512e, 0xa3472a, 0x8d5a45, 0x6f8797, 0xc05f36, 0x4f6d80];
  const pick = a => a[Math.floor(rnd() * a.length)];
  const roadNear = (x, y) => (Math.abs(y - 44) < 34 && Math.abs(x) > 60) || (Math.abs(x - 62) < 34 && y > 40);
  for (let i = 0; i < 1050; i++) {
    const t = rnd() * 6.283, r = 125 + 560 * rnd() ** 1.3, x = Math.cos(t) * r * 1.05, y = Math.sin(t) * r;
    if (roadNear(x, y) || (Math.abs(x) < 112 && Math.abs(y) < 92)) continue;
    const w = 7 + rnd() * 5, d = 6 + rnd() * 4, h = 3 + (rnd() < 0.2 ? 3 : 0), a = Math.round(rnd() * 4) * 0.4, g = land(x, y);
    walls(x, g + h / 2 - 1, y, a, w, h + 2, d, pick(wc)); roofs(x, g + h + 0.8, y, a, w * 1.05, 1.9, d * 1.08, pick(rc));
    if (r < 330) { glass(x, g + 1.5, y, a, w * 0.62, 1, d + 0.12, 0x39505c); glass(x, g + 1.5, y, a, w + 0.12, 1, d * 0.5, 0x39505c); }
  }
  const shop = (x, y, a, w, d, h, c) => { walls(x, h / 2, y, a, w, h, d, c); walls(x, h + 0.15, y, a, w + 0.7, 0.3, d + 0.7, pick(rc)); for (let f = 0; f < h / 3 - 0.4; f++) { glass(x, f * 3 + 1.6, y, a, w * 0.86, 1.5, d + 0.14, f ? 0x4a6878 : 0x2e3f49); glass(x, f * 3 + 1.6, y, a, w + 0.14, 1.5, d * 0.7, 0x4a6878); } glass(x, 2.85, y, a, w + 0.2, 0.5, d + 0.3, pick([0x1f6fb5, 0xd9482b, 0xf0b429, 0x2f8f5b])); };
  for (let x = -92; x < 104; x += 15) shop(x + rnd() * 3, -63 - rnd() * 4, 0, 11, 9, pick([3.6, 6.6, 6.6, 9.6]), pick(wc));
  for (let y = -44; y < 28; y += 15) { shop(82 + rnd() * 4, y, 0, 9, 11, pick([3.6, 6.6, 9.6, 12.6]), pick(wc)); shop(-82 - rnd() * 4, y, 0, 9, 11, pick([3.6, 6.6, 6.6]), pick(wc)); }
  for (let x = -48; x < 46; x += 15) shop(x, 65 + rnd() * 4, 0, 11, 9, pick([3.6, 6.6, 9.6]), pick(wc));
  for (let i = 0; i < 46; i++) { // downtown on its ridge, north-west
    const x = -430 + (rnd() - 0.5) * 260, y = 390 + (rnd() - 0.5) * 170, h = 22 + rnd() ** 2 * 85, w = 14 + rnd() * 14, g = land(x, y), c = pick([0xd8dee0, 0xb9c7cf, 0xe6ddcd, 0x8fa7b5]);
    walls(x, g + h / 2 - 5, y, 0.3, w, h + 10, w, c); for (let k = 4; k < h; k += 5) glass(x, g + k, y, 0.3, w + 0.5, 2.6, w + 0.5, 0x4b6f86);
  }
  const trunk = inst(new T.CylinderGeometry(0.5, 0.7, 1, 6), mat(0x6b4a30), 900), leaf = inst(new T.IcosahedronGeometry(1, 1), mat(0xffffff, { flatShading: true }), 1700), greens = [0x3d7a35, 0x4c8c3a, 0x2f6a36, 0x6a9c3f];
  const tree = (x, y, k = 1) => { const g = land(x, y), h = (3 + rnd() * 2.5) * k; trunk(x, g + h / 2, y, 0, 0.35 * k, h, 0.35 * k); leaf(x, g + h + 0.8 * k, y, rnd() * 3, 2 * k, 1.8 * k, 2 * k, pick(greens)); leaf(x + 0.9 * k, g + h + 1.7 * k, y + 0.5, rnd() * 3, 1.4 * k, 1.3 * k, 1.4 * k, pick(greens)); };
  for (let x = -50; x < 52; x += 10) { tree(x, -53.5); tree(x + 4, 34); if (x < 40) tree(x, 53.8); }
  for (let y = -34; y < 24; y += 10) { tree(72, y + 3); tree(-71.5, y); tree(52, y); tree(-51.5, y + 5); }
  for (let i = 0; i < 480; i++) { const t = rnd() * 6.283, r = 120 + 420 * rnd(), x = Math.cos(t) * r, y = Math.sin(t) * r; if (!roadNear(x, y) && (Math.abs(x) > 112 || Math.abs(y) > 92)) tree(x, y, 1 + rnd() * 0.7); }
  const palm = (x, y) => { const h = 5.4; cyl(0.13, 0.2, h, mat(0x8a6b48), x, h / 2, -y, scene, 7).castShadow = true; const lm = mat(0x3f8a3a, { side: T.DoubleSide }); for (let i = 0; i < 9; i++) { const g = new T.PlaneGeometry(2.6, 0.45, 4, 1), p = g.attributes.position; for (let k = 0; k < p.count; k++) { const u = p.getX(k) + 1.3; p.setZ(k, 0.28 * u - 0.24 * u * u); p.setX(k, u); p.setY(k, p.getY(k) * (1 - u / 3)); } g.rotateX(-Math.PI / 2); g.computeVertexNormals(); const m = add(g, lm, x, h, -y); m.rotation.y = i * 0.698; m.castShadow = true; } };
  palm(62, 44); palm(59.5, 46); palm(64.4, 42); palm(-47, -31); palm(47, -31); palm(-47, 30); palm(47, 30);
  // Street lamps
  for (let x = -40; x < 50; x += 22) { cyl(0.06, 0.09, 6, mat(0x7c868d), x, 3, 50.2, scene, 6); box(0.1, 0.08, 1.6, mat(0x7c868d), x, 6, 49.5); }

  // Vehicles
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

  function moto() { const g = new T.Group(), k = mat(0x181a1c), r = mat(0xc8201f); for (const x of [-0.6, 0.6]) { const w = add(new T.TorusGeometry(0.27, 0.06, 8, 20), k, x, 0.33, 0, g); w.castShadow = true; } box(0.8, 0.16, 0.2, r, 0.05, 0.72, 0, g).castShadow = true; box(0.6, 0.08, 0.22, k, -0.25, 0.84, 0, g); box(0.4, 0.3, 0.2, mat(0x777f85), 0, 0.45, 0, g); box(0.05, 0.05, 0.6, k, 0.48, 1.0, 0, g); const p = person({ seated: true, shirt: 0xd8372b }); p.scale.setScalar(0.92); p.position.set(-0.12, 0.08, 0); g.add(p); add(new T.SphereGeometry(0.16, 12, 9), r, -0.12, 1.6, 0, g); return g; }
  function bus() { const g = new T.Group(), w = mat(0xf3f3ef), y = mat(0x2f8f5b); box(4.8, 1.55, 1.8, w, 1.4, 1.25, 0, g).castShadow = true; box(4.84, 0.22, 1.84, y, 1.4, 0.95, 0, g); box(4.4, 0.55, 1.84, mat(0x33454f), 1.3, 1.55, 0, g); box(0.05, 0.6, 1.6, mat(0x33454f), 3.82, 1.5, 0, g); for (const x of [0, 2.9]) for (const z of [-0.8, 0.8]) cyl(0.33, 0.33, 0.22, mat(0x15181a), x, 0.33, z, g).rotation.x = Math.PI / 2; g.children.forEach(c => c.position.x -= 0.6); return g; }
  const pool = { moto: [moto(), moto()], car: [carBody(0x1f6fb5), carBody(0xb8322a)], bus: [bus()] };
  Object.values(pool).flat().forEach(g => { g.visible = false; scene.add(g); });
  const walker = person({ shirt: 0x7a3f8f, bun: true, pants: 0xe0a93b }); walker.visible = false; scene.add(walker);

  // Poles and cones
  const poles = {}, stripe = pic(16, 64, c => { for (let i = 0; i < 4; i++) { c.fillStyle = i % 2 ? '#fff' : '#d8372b'; c.fillRect(0, i * 16, 16, 16); } });
  for (const id in POLES) poles[id] = POLES[id].map(([x, y]) => { const g = new T.Group(); if (id === 'reverse') { cyl(0.03, 0.17, 0.62, mat(0xe8571f), 0, 0.31, 0, g, 14); cyl(0.082, 0.112, 0.14, mat(0xffffff), 0, 0.35, 0, g, 14); box(0.36, 0.03, 0.36, mat(0xe8571f), 0, 0.02, 0, g); } else { cyl(0.032, 0.032, 1.5, new T.MeshLambertMaterial({ map: stripe }), 0, 0.75, 0, g, 10); cyl(0.13, 0.15, 0.06, dk, 0, 0.03, 0, g, 14); } g.children.forEach(c => c.castShadow = true); g.position.set(x, 0, -y); scene.add(g); return g; });

  // Guide ribbon and target marker
  const ribbonM = new T.MeshBasicMaterial({ color: 0xffd23e, transparent: true, opacity: 0.75, depthWrite: false, side: T.DoubleSide }); let ribbon = null;
  function guide(pts) { if (ribbon) { scene.remove(ribbon); ribbon.geometry.dispose(); ribbon = null; } if (!pts || pts.length < 2) return; const v = [], ix = []; pts.forEach(([x, y], i) => { const a = pts[Math.max(0, i - 1)], b = pts[Math.min(pts.length - 1, i + 1)], d = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, nx = -(b[1] - a[1]) / d * 0.09, ny = (b[0] - a[0]) / d * 0.09, h = groundAt(x, y) + 0.04; v.push(x + nx, h, -y - ny, x - nx, h, -y + ny); if (i && Math.floor(i / 5) % 2 === 0) { const k = i * 2; ix.push(k - 2, k - 1, k, k - 1, k + 1, k); } }); const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(v, 3)); g.setIndex(ix); ribbon = new T.Mesh(g, ribbonM); scene.add(ribbon); }

  const v3 = new T.Vector3();
  function placeCar(x, y, th, steer) { const h = groundAt(x, y), hf = groundAt(x + Math.cos(th) * 2.5, y + Math.sin(th) * 2.5); car.position.set(x, h, -y); car.rotation.set(0, th, 0); car.rotateZ(Math.atan2(hf - h, 2.5)); spin.rotation.z = -steer * 7.8 * -1; car.wheels.forEach(w => { if (w.front) w.h.rotation.y = steer * CAR.maxSteer; }); sun.target.position.copy(car.position); sun.position.copy(car.position).add(v3.set(28, 52, 30)); }
  function sync(r, view, t, exam) {
    const s = r.car; placeCar(s.x, s.y, s.th, s.steer);
    car.wheels.forEach(w => { w.sp.rotation.z -= s.v / 0.29 / 60; });
    lever.rotation.set({ R: 0.25, N: 0, 1: -0.2, 2: -0.2, 3: 0.05 }[s.gear] || 0, 0, { 1: -0.25, 3: -0.25, 2: 0.25, R: 0.25, D: 0.2, P: -0.3 }[s.gear] || 0);
    const on = t % 0.8 < 0.45; for (const k of [-1, 1]) car.blink[k].color.set(s.ind === -k && on ? 0xffb02e : 0x9a5a14); car.stop.forEach(m => m.color.set(s.brk > 0.05 ? 0xff3b2f : 0x7a1512));
    clip.material.color.set(s.belt ? 0x2f8f5b : 0xc8201f); strap.visible = s.belt && view !== 'drive'; driver.visible = view !== 'drive'; teacher.visible = !exam; officer.visible = !!exam;
    for (const id in poles) poles[id].forEach((g, i) => { const d = id === r.id && r.down.has(i); g.rotation.z += ((d ? 1.5 : 0) - g.rotation.z) * 0.2; });
    const used = { moto: 0, car: 0, bus: 0 }; Object.values(pool).flat().forEach(g => { g.visible = false; });
    for (const n of r.npcs) { const g = pool[n.k][used[n.k]++]; if (!g || n.s <= 0 || n.x === undefined) continue; g.visible = true; const o = n.k === 'car' ? 1.3 : 0; g.position.set(n.x - Math.cos(n.th) * o, 0, -(n.y - Math.sin(n.th) * o)); g.rotation.y = n.th; }
    if (r.ped) { walker.visible = true; walker.position.set(r.ped.x, 0, -r.ped.y); walker.rotation.y = Math.PI; walker.legs.forEach((l, i) => { l.rotation.z = r.ped.on ? Math.sin(t * 8 + i * Math.PI) * 0.45 : 0; }); } else walker.visible = false;
  }
  return { scene, car, sun, sync, guide, placeCar, cabin };
}
