// The real mountains around an area, for build-area: how high the land stands above the eye in every direction.
// Same free height data as the hills (Copernicus DEM GLO-30), read in a coarse size out to 16 km.
import fs from 'node:fs';
import { fromUrl } from 'geotiff';

export const RINGS = [[2100, 3700], [3700, 6800], [6800, 16000]], AROUND = 720; // metres from the eye, near to far, and how many directions

export async function horizonRaw(file, fresh, [LA, LO], [ex, ey], eye) {
  if (fs.existsSync(file) && !fresh) return JSON.parse(fs.readFileSync(file, 'utf8'));
  const MX = 111320 * Math.cos(LA * Math.PI / 180), MY = 110574, far = RINGS.at(-1)[1] + 400, tiles = new Map();
  const la0 = LA + (ey - far) / MY, la1 = LA + (ey + far) / MY, lo0 = LO + (ex - far) / MX, lo1 = LO + (ex + far) / MX, jobs = [];
  for (let la = Math.floor(la0); la <= Math.floor(la1); la++) for (let lo = Math.floor(lo0); lo <= Math.floor(lo1); lo++) jobs.push((async () => {
    const id = `Copernicus_DSM_COG_10_${la < 0 ? 'S' : 'N'}${String(Math.abs(la)).padStart(2, '0')}_00_${lo < 0 ? 'W' : 'E'}${String(Math.abs(lo)).padStart(3, '0')}_00_DEM`, tif = await fromUrl(`https://copernicus-dem-30m.s3.amazonaws.com/${id}/${id}.tif`);
    const im = await tif.getImage(1), n = im.getWidth(), h = im.getHeight(), c0 = Math.max(0, Math.floor((lo0 - lo) * n) - 2), c1 = Math.min(n, Math.ceil((lo1 - lo) * n) + 2), r0 = Math.max(0, Math.floor((la + 1 - la1) * h) - 2), r1 = Math.min(h, Math.ceil((la + 1 - la0) * h) + 2);
    tiles.set(la + ',' + lo, { n, h, c0, r0, w: c1 - c0, z: await im.readRasters({ window: [c0, r0, c1, r1], interleave: true }) });
  })());
  await Promise.all(jobs);
  const height = (x, y) => { const lon = LO + x / MX, lat = LA + y / MY, la = Math.floor(lat), lo = Math.floor(lon), t = tiles.get(la + ',' + lo), c = Math.min(t.n - 1, Math.floor((lon - lo) * t.n)) - t.c0, r = Math.min(t.h - 1, Math.floor((la + 1 - lat) * t.h)) - t.r0; return t.z[r * t.w + c]; };
  const out = RINGS.map(([a, b]) => Array.from({ length: AROUND }, (_, i) => { const t = i / AROUND * 2 * Math.PI; let top = -1; for (let d = a; d < b; d += 60) top = Math.max(top, (height(ex + Math.cos(t) * d, ey + Math.sin(t) * d) - eye - d * d / 14.6e6) / d); return +Math.atan(top).toFixed(5); })); // the earth's curve hides a little of what is far
  fs.writeFileSync(file, JSON.stringify(out)); return out;
}
