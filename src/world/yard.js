// Yard wall, shelter and the people waiting there.
export function addYard({ scene, rnd, mat, box }, person) {
  const wall = mat(0xe9dcc2), cap = mat(0xb5532f);
  for (const [w, d, x, y] of [[88, 0.25, 0, 26.3], [36, 0.25, -26, -26.3], [36, 0.25, 26, -26.3], [0.25, 52, -44.3, 0], [0.25, 52, 44.3, 0]]) { box(w, 1.5, d, wall, x, 0.75, -y).castShadow = true; box(w + 0.15, 0.12, d + 0.15, cap, x, 1.55, -y); }
  box(9, 0.14, 3.4, cap, -34, 2.7, 21.6); for (const a of [-38, -30]) for (const b of [20.2, 23]) box(0.12, 2.7, 0.12, mat(0x4b5a66), a, 1.35, b); box(7.4, 0.1, 0.5, mat(0x8a5a33), -34, 0.5, 22.6);
  for (let i = 0; i < 6; i++) { const p = person({ bun: i % 2 }); p.position.set(-37 + i * 1.2, 0, 21.4 + (i % 3) * 0.5); p.rotation.y = 1.2 + rnd() * 0.8; scene.add(p); }
  { const o = person({ shirt: 0x24495c, vest: true, cap: 0x24495c }); o.position.set(-26, 0, 13); o.rotation.y = -2.36; /* he looks at the people who wait */ scene.add(o); }
}
