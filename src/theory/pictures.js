// Pictures for the theory questions, drawn by us in a box of 100 by 100.
// The words of the 2002 decree give the shape and colour of each group. We have not seen its annexes with the drawings,
// so the symbols follow the signs used in most countries. An instructor must compare them with the real Rwandan signs.
import { BEAMS } from './beams.js';
import { JUNCTIONS } from './junctions.js';
import { PLACES } from './places.js';
import { SCENES } from './scenes.js';

const RED = '#c8201f', BLUE = '#1557a6', INK = '#14181c';
const tri = (inside = '') => `<path d="M50 7 95 86H5z" fill="${RED}" stroke="${RED}" stroke-width="8" stroke-linejoin="round"/><path d="M50 21 82 78H18z" fill="#fff"/>${inside}`;
const disc = (fill, edge, inside = '') => `<circle cx="50" cy="50" r="46" fill="${edge}"/><circle cx="50" cy="50" r="${edge === fill ? 46 : 36}" fill="${fill}"/>${inside}`;
const arrow = turn => `<g transform="rotate(${turn} 50 50)"><path d="M50 18 72 44H58v36H42V44H28z" fill="#fff"/></g>`;
const car = (x, col) => `<path d="M${x} 62v-9l4-2 3-9h12l3 9 4 2v9h-4v4h-5v-4h-8v4h-5v-4z" fill="${col}"/>`;
const bar = turn => `<path d="M24 24 76 76" stroke="${RED}" stroke-width="9" transform="rotate(${turn} 50 50)"/>`;
const word = (t, y, size, col) => `<text x="50" y="${y}" text-anchor="middle" font-family="Overpass,Arial,sans-serif" font-weight="800" font-size="${size}" fill="${col}">${t}</text>`;
const lamps = (on, extra = '') => `<rect x="33" y="3" width="34" height="94" rx="9" fill="${INK}"/>${[['r', '#ff3b30', 19], ['y', '#ffc21a', 50], ['g', '#2fd366', 81]].map(([k, c, y]) => `<circle cx="50" cy="${y}" r="12" fill="${on === k ? c : '#3b434a'}"/>`).join('')}${extra}`;
const oct = r => Array.from({ length: 8 }, (_, i) => { const a = (i + 0.5) * Math.PI / 4; return `${(50 + r * Math.cos(a)).toFixed(1)},${(50 + r * Math.sin(a)).toFixed(1)}`; }).join(' ');

// alt says what the picture looks like for someone who cannot see it, without giving the answer away. REVIEW: all rw texts
export const PICTURES = {
  ...JUNCTIONS, ...SCENES, ...PLACES, ...BEAMS,
  danger: { svg: tri(), alt: { en: 'White triangle with a red border, point up', rw: 'Mpandeshatu yera izengurutswe n’umutuku, isonga ireba hejuru' } },
  works: { svg: tri(`<g fill="none" stroke="${INK}" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"><path d="M47 46 40 58l6 6-3 11M40 58l-8 16M46 48l8 9 8 1M50 53l13 17"/></g><circle cx="50" cy="39" r="4.500" fill="${INK}"/><path d="M58 76c2-9 14-9 16 0z" fill="${INK}"/>`), alt: { en: 'White triangle with a red border. Inside, a person with a shovel', rw: 'Mpandeshatu yera izengurutswe n’umutuku. Harimo umuntu ufite igitiyo' } },
  distance: { svg: `<g transform="translate(16 0) scale(.68)">${tri()}</g><rect x="22" y="68" width="56" height="26" rx="2" fill="#fff" stroke="${INK}" stroke-width="3"/>${word('100 m', 87, 17, INK)}`, alt: { en: 'White triangle with a red border. Below it, a small plate that says 100 m', rw: 'Mpandeshatu yera izengurutswe n’umutuku. Munsi yayo hari icyapa gito cyanditseho 100 m' } },
  give: { svg: `<g transform="rotate(180 50 48)">${tri()}</g>`, alt: { en: 'White triangle with a red border, point down', rw: 'Mpandeshatu yera izengurutswe n’umutuku, isonga ireba hasi' } },
  stop: { svg: `<polygon points="${oct(49)}" fill="#fff"/><polygon points="${oct(46)}" fill="${RED}"/>${word('STOP', 60, 29, '#fff')}`, alt: { en: 'Red sign with eight sides and the word STOP', rw: 'Icyapa gitukura cy’impande umunani cyanditseho STOP' } },
  noentry: { svg: disc(RED, RED, '<rect x="18" y="41" width="64" height="18" fill="#fff"/>'), alt: { en: 'Red disc with a white bar across the middle', rw: 'Uruziga rutukura rurimo umurongo wera utambitse' } },
  closed: { svg: disc('#fff', RED), alt: { en: 'White disc with a red border and nothing inside', rw: 'Uruziga rwera ruzengurutswe n’umutuku, nta kintu kirimo' } },
  overtake: { svg: disc('#fff', RED, car(21, RED) + car(52, INK)), alt: { en: 'White disc with a red border. Inside, a red car on the left and a black car on the right', rw: 'Uruziga rwera ruzengurutswe n’umutuku. Harimo imodoka itukura ibumoso n’umukara iburyo' } },
  weight: { svg: disc('#fff', RED, word('5 t', 62, 35, INK)), alt: { en: 'White disc with a red border and the text 5 t', rw: 'Uruziga rwera ruzengurutswe n’umutuku rwanditseho 5 t' } },
  nopark: { svg: disc(BLUE, RED, bar(0)), alt: { en: 'Blue disc with a red border and one red line across it', rw: 'Uruziga rw’ubururu ruzengurutswe n’umutuku, rurimo umurongo umwe utukura' } },
  nostop: { svg: disc(BLUE, RED, bar(0) + bar(90)), alt: { en: 'Blue disc with a red border and two red lines that cross', rw: 'Uruziga rw’ubururu ruzengurutswe n’umutuku, rurimo imirongo ibiri itukura inyuranamo' } },
  ahead: { svg: disc(BLUE, BLUE, arrow(0)), alt: { en: 'Blue disc with a white arrow pointing up', rw: 'Uruziga rw’ubururu rurimo akarangacyerekezo kera kareba hejuru' } },
  pass: { svg: disc(BLUE, BLUE, arrow(-135)), alt: { en: 'Blue disc with a white arrow pointing down to the left', rw: 'Uruziga rw’ubururu rurimo akarangacyerekezo kera kareba hasi ibumoso' } },
  green: { svg: lamps('g'), alt: { en: 'Traffic light with green on', rw: 'Itara ryo mu muhanda ryaka icyatsi kibisi' } },
  yellow: { svg: lamps('y'), alt: { en: 'Traffic light with yellow on', rw: 'Itara ryo mu muhanda ryaka umuhondo' } },
  redarrow: { svg: lamps('r', `<rect x="69" y="66" width="29" height="30" rx="7" fill="${INK}"/><path d="M73 78h11v-7l11 10-11 10v-7H73z" fill="#2fd366"/>`), alt: { en: 'Traffic light with red on and a green arrow to the right', rw: 'Itara ryo mu muhanda ryaka umutuku, n’akarangacyerekezo k’icyatsi kareba iburyo' } },
  flash: { svg: `<rect x="27" y="27" width="46" height="46" rx="12" fill="${INK}"/><circle cx="50" cy="50" r="16" fill="#ffc21a"/><path d="M50 4v13M50 83v13M4 50h13M83 50h13M17 17l9 9M74 74l9 9M83 17l-9 9M26 74l-9 9" stroke="#e39a00" stroke-width="5" stroke-linecap="round"/>`, alt: { en: 'One yellow light that flashes', rw: 'Itara rimwe ry’umuhondo rimyatsa' } }
};
// Scenes get round corners, signs do not
const framed = k => k !== 'limit' && (k in JUNCTIONS || k in SCENES || k in PLACES || k in BEAMS);
export const picture = (k, lang) => `<svg${framed(k) ? ' class="above"' : ''} viewBox="0 0 100 100" role="img" aria-label="${PICTURES[k].alt[lang]}">${PICTURES[k].svg}</svg>`;
