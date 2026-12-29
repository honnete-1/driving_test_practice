// The plain shapes that road signs are made of, in a box of 100 by 100. pictures.js and symbols.js put them together.
export const RED = '#c8201f', BLUE = '#1557a6', INK = '#14181c';
export const tri = (inside = '') => `<path d="M50 7 95 86H5z" fill="${RED}" stroke="${RED}" stroke-width="8" stroke-linejoin="round"/><path d="M50 21 82 78H18z" fill="#fff"/>${inside}`;
export const disc = (fill, edge, inside = '') => `<circle cx="50" cy="50" r="46" fill="${edge}"/><circle cx="50" cy="50" r="${edge === fill ? 46 : 36}" fill="${fill}"/>${inside}`;
export const arrow = turn => `<g transform="rotate(${turn} 50 50)"><path d="M50 18 72 44H58v36H42V44H28z" fill="#fff"/></g>`;
export const car = (x, col) => `<path d="M${x} 62v-9l4-2 3-9h12l3 9 4 2v9h-4v4h-5v-4h-8v4h-5v-4z" fill="${col}"/>`;
export const bar = turn => `<path d="M24 24 76 76" stroke="${RED}" stroke-width="9" transform="rotate(${turn} 50 50)"/>`;
export const word = (t, y, size, col) => `<text x="50" y="${y}" text-anchor="middle" font-family="Overpass,Arial,sans-serif" font-weight="800" font-size="${size}" fill="${col}">${t}</text>`;
export const lamps = (on, extra = '') => `<rect x="33" y="3" width="34" height="94" rx="9" fill="${INK}"/>${[['r', '#ff3b30', 19], ['y', '#ffc21a', 50], ['g', '#2fd366', 81]].map(([k, c, y]) => `<circle cx="50" cy="${y}" r="12" fill="${on === k ? c : '#3b434a'}"/>`).join('')}${extra}`;
export const oct = r => Array.from({ length: 8 }, (_, i) => { const a = (i + 0.5) * Math.PI / 4; return `${(50 + r * Math.cos(a)).toFixed(1)},${(50 + r * Math.sin(a)).toFixed(1)}`; }).join(' ');
