// Real buildings: footprints and floors come from the area file. Colours, windows and roof shapes are ours.
// Each tile of the city is one mesh, and all walls and roofs share one stack of small pictures, so phones draw it in few calls.
import * as T from 'three';
import { AREA, groundAt } from '../sim/index.js';
import { MIRROR, NIGHT, useSky } from './light.js';

const LAYER = { plaster: 0, brick: 1, office: 2, glass: 3, balcony: 4, iron: 5, tiles: 6, slab: 7, plain: 8, shop: 9 }, PX = 512, U = 256; // PX: sharpness of a picture. U: the size it is drawn in
const C = list => list.map(c => new T.Color(c));
const PAINT = C([0xf1e6cf, 0xf5f2ea, 0xead9ae, 0xe8cba8, 0xdedbd2, 0xf4eee0, 0xcf9a74, 0xf0ddc0]), BRICK = C([0xb4623f, 0xa65a3d, 0xc27a56]), OFFICE = C([0xe8e6de, 0xd3d7d8, 0xcbb99c, 0xf2efe6]), GLASS = C([0x8fbfd6, 0x86bdac, 0xa6c6cc]);
const ROOF = C([0xa85a40, 0x90503c, 0x9aa1a5, 0xb4664a, 0x84483a, 0xa9573c, 0x9b6048, 0xb0aea6]), SLAB = C([0xbdb8ac, 0xa9a69e, 0xc9c1b2]), BASE = new T.Color(0xa79a8a);

// One picture per wall or roof kind. Alpha says how much of the building's own colour shows: walls 1, windows 0
function pictures() {
  const n = Object.keys(LAYER).length, data = new Uint8Array(PX * PX * 4 * n); let s = 5; const rnd = () => (s = (s * 16807) % 2147483647) / 2147483647;
  const draw = (layer, f) => {
    const [c, m] = [0, 1].map(() => { const q = document.createElement('canvas'); q.width = q.height = PX; const k = q.getContext('2d', { willReadFrequently: true }); k.scale(PX / U, PX / U); return k; });
    const R = (x, y, w, h, col, tint = 1) => { c.fillStyle = col; c.fillRect(x, y, w, h); m.fillStyle = `rgb(${tint * 255},0,0)`; m.fillRect(x, y, w, h); };
    R(0, 0, U, U, '#f4f4f4'); f(R); const a = c.getImageData(0, 0, PX, PX).data, b = m.getImageData(0, 0, PX, PX).data;
    for (let y = 0; y < PX; y++) for (let x = 0; x < PX; x++) { const i = (y * PX + x) * 4, o = (layer * PX * PX + (PX - 1 - y) * PX + x) * 4, g = 0.95 + rnd() * 0.05; for (let k = 0; k < 3; k++) data[o + k] = a[i + k] * g; data[o + 3] = b[i]; }
  };
  const pane = (R, x, y, w, h, bars) => { R(x - 7, y - 7, w + 14, h + 14, '#e9e6de', 0.3); R(x, y, w, h, '#2c3a45', 0); R(x, y, w, h * 0.45, '#455a69', 0); R(x + w / 2 - 3, y, 6, h, '#dcd9d0', 0); R(x - 10, y + h + 7, w + 20, 8, '#c9c5bb', 0.5); for (let i = 1; i < bars; i++) R(x + w * i / bars, y, 2, h, '#b9b6ae', 0); };
  draw(LAYER.plaster, R => { R(0, 236, U, 20, '#cfcac0'); pane(R, 34, 66, 84, 98, 6); pane(R, 178, 70, 36, 48, 3); });
  draw(LAYER.brick, R => { R(0, 0, U, U, '#d9cfc4', 0.35); for (let r = 0; r < 40; r++) for (let q = -1; q < 22; q++) { const g = 186 + Math.floor(rnd() * 69); R(q * 11.64 + (r % 2) * 5.8, r * 6.4, 10.7, 5.6, `rgb(${g},${g},${g})`); } pane(R, 34, 66, 84, 98, 6); pane(R, 178, 70, 36, 48, 3); });
  draw(LAYER.office, R => { R(0, 226, U, 30, '#dcdcdc'); R(0, 60, U, 112, '#30424f', 0); R(0, 60, U, 46, '#4c6474', 0); for (let i = 0; i < 4; i++) R(i * 64, 60, 5, 112, '#c4c8ca', 0.2); R(0, 172, U, 8, '#c8c8c8'); });
  draw(LAYER.glass, R => { for (let i = 0; i < 4; i++) { const g = Math.floor(rnd() * 14); R(i * 64, 0, 64, 196, `rgb(${96 + g},${128 + g},${148 + g})`, 0.75); R(i * 64, 0, 64, 70, `rgb(${120 + g},${152 + g},${170 + g})`, 0.75); } R(0, 196, U, 60, '#5b717e', 0.6); for (let i = 0; i < 4; i++) R(i * 64, 0, 5, U, '#d6dadb', 0.1); R(0, 192, U, 6, '#d6dadb', 0.1); });
  draw(LAYER.balcony, R => { R(30, 34, 196, 200, '#8d8a84', 0.7); R(52, 50, 152, 184, '#31404b', 0); R(52, 50, 152, 60, '#4d6170', 0); R(126, 50, 5, 184, '#d8d5cc', 0); R(16, 150, 224, 7, '#5a5f63', 0); for (let i = 0; i < 16; i++) R(18 + i * 14.6, 150, 3, 86, '#5a5f63', 0); R(0, 236, U, 20, '#d8d5cd'); });
  draw(LAYER.iron, R => { for (let i = 0; i < 16; i++) { R(i * 16, 0, 5, U, '#ffffff'); R(i * 16 + 9, 0, 6, U, '#bdbdbd'); } R(0, 250, U, 6, '#a5a5a5'); });
  draw(LAYER.tiles, R => { for (let r = 0; r < 8; r++) { R(0, r * 32, U, 5, '#9c9c9c'); for (let q = 0; q < 8; q++) { const g = 205 + Math.floor(rnd() * 45); R(q * 32 + (r % 2) * 16, r * 32 + 5, 30, 27, `rgb(${g},${g},${g})`); } } });
  draw(LAYER.slab, R => { for (let i = 0; i < 26; i++) { const g = 215 + Math.floor(rnd() * 36); R(rnd() * U, rnd() * U, 20 + rnd() * 50, 12 + rnd() * 40, `rgb(${g},${g},${g})`); } });
  draw(LAYER.plain, R => { R(0, 240, U, 16, '#d6d1c7'); });
  // Shops at street level: wide panes, a coloured awning, and goods behind the glass. No names
  draw(LAYER.shop, R => { R(0, 0, U, U, '#d9d4c8', 0.8); for (const [x, wide, c] of [[8, 112, '#b5452f'], [136, 112, '#2f6f8f']]) { R(x, 74, wide, 160, '#2a3640', 0); R(x, 74, wide, 60, '#3a4c59', 0); R(x + wide * 0.62, 74, 4, 160, '#cfd2d2', 0); for (let i = 0; i < 11; i++) { const g = 60 + rnd() * 90; R(x + 5 + i * 6, 190 - rnd() * 34, 5, 30 + rnd() * 10, `rgb(${g + 30},${g},${g * 0.7})`, 0); } for (let i = 0; i < 7; i++) R(x - 4 + i * (wide + 8) / 7, 48, (wide + 8) / 7, 30, i % 2 ? '#efe9da' : c, 0); R(x - 4, 76, wide + 8, 4, '#5a544a', 0); } R(0, 236, U, 20, '#9d968a', 0.4); R(0, 0, U, 40, '#e8e5dc', 0.9); });
  const t = new T.DataArrayTexture(data, PX, PX, n); Object.assign(t, { colorSpace: T.SRGBColorSpace, wrapS: T.RepeatWrapping, wrapT: T.RepeatWrapping, minFilter: T.LinearMipmapLinearFilter, magFilter: T.LinearFilter, generateMipmaps: true, anisotropy: 4, needsUpdate: true }); return t;
}
let walls = null; // every area uses the same pictures
function wallMaterial() {
  if (walls) return walls; const m = walls = new T.MeshLambertMaterial({ vertexColors: true, side: T.DoubleSide, userData: { keep: true } }), pics = { value: pictures() };
  m.onBeforeCompile = s => {
    s.uniforms.pics = pics; s.uniforms.night = NIGHT; useSky(s);
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute vec3 cell; varying vec3 vCell;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvCell = cell;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nuniform highp sampler2DArray pics; uniform float night; varying vec3 vCell;\n' + MIRROR).replace('#include <color_fragment>', 'vec4 pic = texture(pics, vCell); diffuseColor.rgb *= mix(pic.rgb, pic.rgb * vColor.rgb, pic.a);')
      // Panes are the dark blue parts of the pictures. They mirror the sky, each a little differently, more so when seen from the side
      .replace('#include <opaque_fragment>', `{ float sheet = step(2.5, vCell.z) * step(vCell.z, 3.5), dim = step(pic.a, 0.04) * step(pic.r, pic.b) * step(pic.b, 0.4), m = max(sheet * step(pic.a, 0.8) * 0.85, dim * step(vCell.z, 4.5)); vec2 tile = floor(vCell.xy * vec2(sheet > 0.5 ? 4.0 : 1.0, 1.0)); float w = fract(sin(dot(tile, vec2(41.3, 17.9))) * 9731.7), graze; vec3 seen = mirrored(normalize(normal + (viewMatrix * vec4(0.0, (w - 0.5) * 0.12, 0.0, 0.0)).xyz), normalize(vViewPosition), graze); outgoingLight = mix(outgoingLight, seen * (0.75 + 0.3 * w), m * clamp(0.24 + 0.6 * graze, 0.0, 0.8)); }
#include <opaque_fragment>`)
      // At dusk more than half of the rooms and nearly all shops have a light on
      .replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>
        if (night > 0.5 && vCell.z > 8.5) { float shut = step(0.86, fract(sin(floor(vCell.x * 2.0) * 57.3 + dot(vColor.rgb, vec3(37.7, 91.3, 17.1))) * 9137.1)); totalEmissiveRadiance += (1.0 - shut) * step(pic.a, 0.04) * (pic.rgb * vec3(1.5, 1.2, 0.9) + vec3(0.34, 0.17, 0.05) * step(fract(vCell.y), 0.71) * smoothstep(-0.1, 0.75, fract(vCell.y))); }
        if (night > 0.5 && vCell.z < 4.5) {
          float glassy = step(2.5, vCell.z) * step(vCell.z, 3.5), pane = max(step(pic.a, 0.04) * step(pic.r + 0.01, pic.b) * step(pic.b, 0.25), glassy * step(pic.r + 0.02, pic.b));
          pane *= 1.0 - glassy * step(fract(vCell.y), 0.27); vec2 part = floor(vec2(vCell.x * (glassy > 0.5 ? 4.0 : 2.0), vCell.y)), room = floor(vec2(vCell.x, vCell.y)); float own = fract(sin(dot(part, vec2(61.7, 27.1))) * 7351.3); // own: blinds and lamps differ behind each pane
          float r = fract(sin(dot(room, vec2(12.99, 78.23)) + dot(vColor.rgb, vec3(37.7, 91.3, 17.1))) * 43758.5);
          totalEmissiveRadiance += pane * step(glassy > 0.5 ? 0.34 : 0.45, r) * (fract(r * 17.0) > 0.86 ? vec3(0.3, 0.48, 0.72) : mix(vec3(1.0, 0.36, 0.07), vec3(0.95, 0.55, 0.22), fract(r * 7.0))) * (0.22 + 0.55 * fract(r * 13.0)) * (0.35 + 0.8 * own) * (0.55 + 0.6 * smoothstep(0.25, 1.0, fract(vCell.y)));
        }`);
  };
  return m;
}

export function addBuildings(group) {
  const all = [];
  const { x0, y0, buildings } = AREA, bins = new Map(), material = wallMaterial();
  const bin = (x, y, near) => { const w = near ? 256 : 640, k = near + ',' + Math.floor((x - x0) / w) + ',' + Math.floor((y - y0) / w); if (!bins.has(k)) bins.set(k, { near, pos: [], nor: [], col: [], cell: [], ix: [] }); return bins.get(k); };
  // A flat piece from its corners [x, y, height], each with its place in the picture
  const face = (q, pts, uv, layer, c) => { const [a, b, d, f = b] = pts, o = pts[3] ? b : a, t = pts[3] ? f : d, w = pts[3] ? d : b, ux = w[0] - a[0], uy = w[1] - a[1], uz = w[2] - a[2], vx = t[0] - o[0], vy = t[1] - o[1], vz = t[2] - o[2], n = [uy * vz - uz * vy, uz * vx - ux * vz, ux * vy - uy * vx], l = Math.hypot(...n) || 1, s = q.pos.length / 3; pts.forEach((p, i) => { q.pos.push(p[0], p[2], -p[1]); q.nor.push(n[0] / l, n[2] / l, -n[1] / l); q.col.push(c.r, c.g, c.b); q.cell.push(uv[i][0], uv[i][1], layer); }); for (let i = 2; i < pts.length; i++) q.ix.push(s, s + i - 1, s + i); };

  for (const b of buildings) {
    const { p, floors, style, tone, near } = b, q = bin(p[0][0], p[0][1], near), g = p.map(([x, y]) => groundAt(x, y)), lo = Math.min(...g), hi = Math.max(...g), tall = style >= LAYER.office ? 3.6 : 3, BAY = style >= LAYER.office ? 3.4 : 5, floor = lo + 0.65 * (hi - lo) + 0.15, top = floor + floors * tall;
    const pick = (list, k) => list[Math.floor(tone / k) % list.length], paint = pick(style === LAYER.brick ? BRICK : style === LAYER.glass ? GLASS : style === LAYER.plaster ? PAINT : OFFICE, 1);
    p.forEach((a, i) => {
      const j = (i + 1) % p.length, e = p[j], L = Math.hypot(e[0] - a[0], e[1] - a[1]), bays = L < 1.8 ? L / BAY : Math.max(1, Math.round(L / BAY)), layer = L < 1.8 ? LAYER.plain : style, foot = near ? floor : Math.min(g[i], g[j]) - 0.5, v = (foot - floor) / tall;
      const shops = near && style >= LAYER.office && floors > 1 && L > 5, sill = shops ? floor + tall : foot, w = shops ? 1 : v; // the lowest floor of offices and flats has shops
      if (shops) { const n = Math.max(1, Math.round(L / 7)); face(q, [[...a, floor], [...e, floor], [...e, sill], [...a, sill]], [[0, 0], [n, 0], [n, 1], [0, 1]], LAYER.shop, paint); }
      face(q, [[...a, sill], [...e, sill], [...e, top], [...a, top]], [[0, w], [bays, w], [bays, floors], [0, floors]], layer, paint);
      if (near && Math.min(g[i], g[j]) < floor) { const [ga, ge] = [Math.min(floor, g[i] - 0.4), Math.min(floor, g[j] - 0.4)]; face(q, [[...a, ga], [...e, ge], [...e, floor], [...a, floor]], [[0, 0.2], [L / BAY, 0.2], [L / BAY, 0.9], [0, 0.9]], LAYER.plain, BASE); }
    });
    if (b.sloped) { // the first side is the long one
      const [A, B, , D] = p, L = Math.hypot(B[0] - A[0], B[1] - A[1]), W = Math.hypot(D[0] - A[0], D[1] - A[1]), ux = (B[0] - A[0]) / L, uy = (B[1] - A[1]) / L, vx = (D[0] - A[0]) / W, vy = (D[1] - A[1]) / W, o = near ? 0.55 : 0.3, up = Math.min(W * 0.21, 2.6), hip = tone % 5 < 3 ? Math.min(W * 0.45, L * 0.42) : 0;
      const at = (u, v, z) => [A[0] + ux * u + vx * v, A[1] + uy * u + vy * v, z], e = top - o * up / (W / 2), ridge = top + up, r0 = hip ? hip : -o, r1 = L - r0, layer = tone % 4 ? LAYER.iron : LAYER.tiles, c = pick(ROOF, 3), k = 2.6, side = Math.hypot(W / 2 + o, ridge - e) / k;
      const E = [at(-o, -o, e), at(L + o, -o, e), at(L + o, W + o, e), at(-o, W + o, e)], R0 = at(r0, W / 2, ridge), R1 = at(r1, W / 2, ridge);
      face(q, [E[0], E[1], R1, R0], [[-o / k, 0], [(L + o) / k, 0], [r1 / k, side], [r0 / k, side]], layer, c); face(q, [E[2], E[3], R0, R1], [[-o / k, 0], [(L + o) / k, 0], [(L - r0) / k, side], [(L - r1) / k, side]], layer, c);
      if (hip) { const h = W / 2 / k; face(q, [E[1], E[2], R1], [[-o / k, 0], [(W + o) / k, 0], [h, side]], layer, c); face(q, [E[3], E[0], R0], [[-o / k, 0], [(W + o) / k, 0], [h, side]], layer, c); }
      else { face(q, [at(L, 0, top), at(L, W, top), at(L, W / 2, ridge)], [[0, 0.2], [2, 0.2], [1, 0.8]], LAYER.plain, paint); face(q, [at(0, W, top), at(0, 0, top), at(0, W / 2, ridge)], [[0, 0.2], [2, 0.2], [1, 0.8]], LAYER.plain, paint); }
    } else {
      const c = pick(SLAB, 5), s = q.pos.length / 3, deck = near ? top - 0.1 : top; for (const [x, y] of p) { q.pos.push(x, deck, -y); q.nor.push(0, 1, 0); q.col.push(c.r, c.g, c.b); q.cell.push(x / 6, y / 6, LAYER.slab); }
      for (const [i, j, k] of T.ShapeUtils.triangulateShape(p.map(([x, y]) => new T.Vector2(x, y)), [])) q.ix.push(s + i, s + j, s + k);
      if (near) p.forEach((a, i) => { const e = p[(i + 1) % p.length], L = Math.hypot(e[0] - a[0], e[1] - a[1]); face(q, [[...a, top], [...e, top], [...e, top + 0.8], [...a, top + 0.8]], [[0, 0.5], [L / BAY, 0.5], [L / BAY, 0.8], [0, 0.8]], LAYER.plain, paint); });
    }
  }
  for (const q of bins.values()) {
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(q.pos, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(q.nor, 3)); g.setAttribute('color', new T.Float32BufferAttribute(q.col, 3)); g.setAttribute('cell', new T.Float32BufferAttribute(q.cell, 3)); g.setIndex(q.ix); g.computeBoundingSphere(); g.computeBoundingBox();
    const m = new T.Mesh(g, material); m.castShadow = m.receiveShadow = !!q.near; if (!q.near) m.layers.set(1); group.add(m); all.push(m); // layer 1: too far away for the mirrors
  }
  // Blocks of houses that lie wholly beyond what we can see are not sent to the screen
  return { follow(x, y, far) { for (const m of all) { const { min, max } = m.geometry.boundingBox; m.visible = Math.hypot(Math.max(min.x - x, 0, x - max.x), Math.max(min.z + y, 0, -y - max.z)) < far; } } };
}
