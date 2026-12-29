// Small pictures for the buttons and for the lamps on the dashboard, drawn by us in a box of 24 by 24.
// fill: painted solid. Otherwise only the line is drawn
export const ICON = {
  left: { fill: true, d: 'M10 4 2 12l8 8v-5h12V9H10z' },
  right: { fill: true, d: 'M14 4l8 8-8 8v-5H2V9h12z' },
  hazard: { d: 'M12 3 22 20H2zM12 9l5 8.5H7z' },
  lights: { d: 'M13 5v14c5 0 8.5-3 8.5-7S18 5 13 5zM10 6.5 3 4.5M10 12H2.5M10 17.5l-7 2' },
  wipe: { d: 'M2.5 9c5.5-5 13.5-5 19 0l-3.5 6.5c-3-2.700-9-2.700-12 0zM12 20 7.5 8.5' },
  horn: { d: 'M3 10v4h4l10 5V5L7 10zM20.5 9v6' },
  belt: { d: 'M12 2.5a2.5 2.5 0 1 0 .1 0zM6.5 21.5V15c0-4 2-6 5.5-6s5.5 2 5.5 6v6.5M8 10.5l9 9' },
  hand: { d: 'M12 6a6 6 0 1 0 .1 0zM12 9v3.5M12 14.5v.6M4.5 5.5c-3 4-3 9 0 13M19.5 5.5c3 4 3 9 0 13' },
  engine: { d: 'M12 2.5v9M7 5.5a8 8 0 1 0 10 0' },
  back: { d: 'M4.5 13a7.5 7.5 0 1 0 2.5-6.5M7 2.5v4.5h4.5' },
  names: { d: 'M8.5 9a3.600 3.600 0 1 1 5.5 3c-1.5 1-2 1.600-2 3M12 18v.6M12 1.5a10.5 10.5 0 1 0 .1 0z' },
  battery: { d: 'M2.5 8h19v11h-19zM5.5 8V5h3.5v3M15 8V5h3.5v3M5.5 13.5h4M14.5 13.5h4M16.5 11.5v4' },
  'k-start': { d: 'M5 21.5V3M5 4h13l-3.5 4 3.5 4H5' }, 'k-slope': { d: 'M2 19h20L15 7h-3zM12 7 2 19' }, 'k-zigzag': { d: 'M4 21 18 16 6 11l12-5-4-3.5' }, 'k-ring': { d: 'M12 4.500a7.5 7.5 0 1 0 7.3 9.200M19.3 13.700l-3.3-1M19.3 13.700l1.5-3.200M12 10.500a1.5 1.5 0 1 0 .1 0z' }, 'k-park': { d: 'M8 21V3.500h5.500a5 5 0 0 1 0 10H8' }, 'k-brake': { d: 'M12 3.500a8.5 8.5 0 1 0 .1 0zM12 7.500v5.500M12 16v.5' }, 'k-tee': { d: 'M3 5.500h18M12 5.500V21' }, 'k-gear': { d: 'M5 4v16M12 4v16M19 4v8M5 12h14' }, 'k-finish': { d: 'M5 21.500V3M5 4h14v9H5M9.7 4v9M14.3 4v9M5 8.500h14' },
  oil: { d: 'M2 9h5l3 3h5l6-3-4 9H7V9M10.5 12V8.5h4M21.5 13v2' }
};
export const icon = k => { const { d, fill } = ICON[k]; return `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${d}" ${fill ? 'fill="currentColor"' : 'fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"'}/></svg>`; };
// The same picture on a canvas, with its middle at x, y
export function drawIcon(c, k, x, y, size, colour) {
  const { d, fill } = ICON[k], p = new Path2D(d); c.save(); c.translate(x - size / 2, y - size / 2); c.scale(size / 24, size / 24); c.lineWidth = 2.2; c.lineCap = c.lineJoin = 'round'; c.fillStyle = c.strokeStyle = colour; if (fill) c.fill(p); else c.stroke(p); c.restore();
}
