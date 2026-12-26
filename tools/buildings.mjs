// Real buildings for build-area: where they stand, and how many floors they have.
// Footprints: Overture Maps (OpenStreetMap + Google + Microsoft). Heights: Google Open Buildings 2.5D, 2023.
import fs from 'node:fs';
import { fromUrl } from 'geotiff';
import { asyncBufferFromUrl, parquetMetadataAsync, parquetReadObjects } from 'hyparquet';
import { compressors } from 'hyparquet-compressors';

const json = async u => { const r = await fetch(u); if (!r.ok) throw new Error(`${u}: ${r.status}`); return r.json(); };
const inside = (p, x, y) => { let k = false; for (let i = 0, j = p.length - 1; i < p.length; j = i++) if ((p[i][1] > y) !== (p[j][1] > y) && x < (p[j][0] - p[i][0]) * (y - p[i][1]) / (p[j][1] - p[i][1]) + p[i][0]) k = !k; return k; };

// Latitude and longitude to UTM metres, the grid the height map uses
export function utm(lat, lon, zone) {
  const e2 = 0.00669437999, la = lat * Math.PI / 180, ep = e2 / (1 - e2), NN = 6378137 / Math.sqrt(1 - e2 * Math.sin(la) ** 2), T = Math.tan(la) ** 2, C = ep * Math.cos(la) ** 2, A = (lon - (zone * 6 - 183)) * Math.PI / 180 * Math.cos(la);
  const M = 6378137 * ((1 - e2 / 4 - 3 * e2 ** 2 / 64 - 5 * e2 ** 3 / 256) * la - (3 * e2 / 8 + 3 * e2 ** 2 / 32 + 45 * e2 ** 3 / 1024) * Math.sin(2 * la) + (15 * e2 ** 2 / 256 + 45 * e2 ** 3 / 1024) * Math.sin(4 * la));
  return [500000 + 0.9996 * NN * (A + (1 - T + C) * A ** 3 / 6 + (5 - 18 * T + T * T + 72 * C - 58 * ep) * A ** 5 / 120), (lat < 0 ? 1e7 : 0) + 0.9996 * (M + NN * Math.tan(la) * (A * A / 2 + (5 - T + 9 * C + 4 * C * C) * A ** 4 / 24 + (61 - 58 * T + T * T + 600 * C - 330 * ep) * A ** 6 / 720))];
}

async function footprints([w, s, e, n]) {
  const root = 'https://stac.overturemaps.org/', release = (await json(root + 'catalog.json')).latest, base = `${root}${release}/buildings/building/collection.json`;
  const links = (await json(base)).links.filter(l => l.rel === 'item'), files = [], out = [];
  for (let i = 0; i < links.length; i += 40) await Promise.all(links.slice(i, i + 40).map(async l => { const it = await json(new URL(l.href, base)), b = it.bbox; if (b[0] < e && b[2] > w && b[1] < n && b[3] > s) files.push(Object.values(it.assets).map(a => a.href).find(h => h.startsWith('https') && h.includes('.parquet'))); }));
  for (const url of files) {
    const file = await asyncBufferFromUrl({ url }), metadata = await parquetMetadataAsync(file); let rowStart = 0;
    for (const g of metadata.row_groups) {
      const rowEnd = rowStart + Number(g.num_rows), stat = k => g.columns.find(c => c.meta_data.path_in_schema.join('.') === 'bbox.' + k).meta_data.statistics;
      if (stat('xmin').min_value < e && stat('xmax').max_value > w && stat('ymin').min_value < n && stat('ymax').max_value > s) for (const r of await parquetReadObjects({ file, metadata, compressors, rowStart, rowEnd, columns: ['bbox', 'geometry', 'sources', 'num_floors', 'class'] })) {
        const b = r.bbox; if (b.xmin > e || b.xmax < w || b.ymin > n || b.ymax < s) continue;
        const ring = r.geometry.type === 'Polygon' ? r.geometry.coordinates[0] : r.geometry.coordinates[0][0];
        out.push({ from: r.sources[0].dataset.split(' ')[0], id: r.sources[0].record_id || '', floors: Number(r.num_floors) || 0, kind: r.class || '', ring });
      }
      rowStart = rowEnd;
    }
  }
  return { release, list: out };
}

export async function buildingsRaw(file, fresh, box, tile) {
  if (fs.existsSync(file) && !fresh) return JSON.parse(fs.readFileSync(file, 'utf8'));
  const [w, s, e, n] = box, [found, tif] = await Promise.all([footprints(box), fromUrl(tile.url)]);
  let im = null; for (let i = 0; i < await tif.getImageCount(); i++) { const q = await tif.getImage(i); if (q.getWidth() === tile.size / 2) im = q; } // the 2 m version
  const [x0, y1] = utm(n, w, tile.zone), [x1, y0] = utm(s, e, tile.zone), W = im.getWidth(), c0 = Math.max(0, Math.floor((x0 - tile.x) / 2) - 20), r0 = Math.max(0, Math.floor((tile.y - y1) / 2) - 20), c1 = Math.min(W, Math.ceil((x1 - tile.x) / 2) + 20), r1 = Math.min(W, Math.ceil((tile.y - y0) / 2) + 20);
  const d = await im.readRasters({ window: [c0, r0, c1, r1], samples: [1, 2] }), step = 1.5 / 111000;
  for (const b of found.list) { // height: three quarters of the roof is lower than this. seen: how sure Google is that a building stands there
    const xs = b.ring.map(p => p[0]), ys = b.ring.map(p => p[1]), v = []; let seen = 0;
    for (let x = Math.min(...xs) + step / 2; x < Math.max(...xs); x += step) for (let y = Math.min(...ys) + step / 2; y < Math.max(...ys); y += step) if (inside(b.ring, x, y)) { const [E, N] = utm(y, x, tile.zone), c = Math.floor((E - tile.x) / 2) - c0, r = Math.floor((tile.y - N) / 2) - r0; if (c >= 0 && r >= 0 && c < d.width && r < d.height) { v.push(d[0][r * d.width + c]); seen += d[1][r * d.width + c]; } }
    if (v.length) { v.sort((p, q) => p - q); b.high = +v[Math.floor(v.length * 0.75)].toFixed(1); b.seen = +(seen / v.length).toFixed(2); }
  }
  fs.writeFileSync(file, JSON.stringify(found)); return found;
}

// Floors: counted ones first. The satellite reads low houses about 2 m too high and tall blocks more, checked against 1,044 counted buildings.
export function floorsOf(b, area) {
  if (b.floors) return Math.min(b.floors, 25);
  if (!(b.seen > 0.35)) return 1;
  const f = b.high < 7.5 ? 1 : b.high < 10 ? 2 : b.high < 14 ? 3 : Math.round(b.high / 4.5);
  return Math.min(f, area < 90 ? 2 : area < 200 ? 3 : 12);
}

export const areaOf = p => p.reduce((s, a, i) => { const b = p[(i + 1) % p.length]; return s + a[0] * b[1] - b[0] * a[1]; }, 0) / 2;
// The smallest turned rectangle around a shape, anticlockwise, starting along its longer side
export function rectOf(p) {
  let best = null;
  for (let i = 0; i < p.length; i++) {
    const a = p[i], b = p[(i + 1) % p.length], l = Math.hypot(b[0] - a[0], b[1] - a[1]); if (l < 0.3) continue;
    const c = (b[0] - a[0]) / l, s = (b[1] - a[1]) / l, u = p.map(q => q[0] * c + q[1] * s), v = p.map(q => -q[0] * s + q[1] * c), u0 = Math.min(...u), u1 = Math.max(...u), v0 = Math.min(...v), v1 = Math.max(...v), A = (u1 - u0) * (v1 - v0);
    if (!best || A < best.A) best = { A, r: [[u0, v0], [u1, v0], [u1, v1], [u0, v1]].map(([x, y]) => [x * c - y * s, x * s + y * c]), wide: u1 - u0 >= v1 - v0 };
  }
  if (best && !best.wide) best.r.push(best.r.shift());
  return best;
}
// Drops points that hardly change the shape
export function simple(p, tol) {
  let q = p.filter((a, i) => { const b = p[(i + 1) % p.length]; return Math.hypot(a[0] - b[0], a[1] - b[1]) > 0.25; });
  for (let again = true; again && q.length > 4;) { again = false; let low = tol, k = -1; q.forEach((b, i) => { const a = q[(i + q.length - 1) % q.length], c = q[(i + 1) % q.length], l = Math.hypot(c[0] - a[0], c[1] - a[1]) || 1, d = Math.abs((c[0] - a[0]) * (b[1] - a[1]) - (c[1] - a[1]) * (b[0] - a[0])) / l; if (d < low) { low = d; k = i; } }); if (k >= 0) { q.splice(k, 1); again = true; } }
  return areaOf(q) < 0 ? q.reverse() : q;
}
