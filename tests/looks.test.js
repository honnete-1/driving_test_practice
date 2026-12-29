// Checks the graphics levels and the times of day. No graphics needed.
import { LEVELS, NAMES, firstLevel, lower } from '../src/quality.js';
import { TIMES, lightOf } from '../src/world/light.js';
import { WORDS } from '../src/strings.js';

const bad = [], check = (ok, what) => { console.log((ok ? 'ok   ' : 'FAIL ') + what); if (!ok) bad.push(what); };
const [low, mid, high] = NAMES.map(n => LEVELS[n]), up = k => low[k] <= mid[k] && mid[k] <= high[k];
check(['pixels', 'shadow', 'reach', 'far', 'trees', 'shade', 'flowers', 'lamps', 'detail'].every(up) && low.mirror.every((v, i) => v <= mid.mirror[i] && mid.mirror[i] <= high.mirror[i]), 'each graphics level shows at least as much as the one below it');
check(NAMES.every(n => LEVELS[n].mirror[2] >= 150 && LEVELS[n].detail >= 200), 'every level shows mirrors, lines and kerbs far enough to drive by');
check(firstLevel(true, 390) === 'low' && firstLevel(true, 800) === 'medium' && firstLevel(false, 760) === 'medium', 'phones start on Low, tablets and computers on Medium');
check(lower('high') === 'medium' && lower('medium') === 'low' && lower('low') === null, 'a slow device goes down one level at a time');
check(Object.keys(TIMES).join() === 'day,rain,dusk,night' && ['sky', 'hemi', 'sun', 'fog', 'cloud', 'shine', 'exposure'].every(k => Object.values(TIMES).every(t => t[k] !== undefined)) && ['day', 'dusk', 'night'].every(t => lightOf(t, true).fog[2] < lightOf(t, false).fog[2] && lightOf(t, true).rain) && Object.values(TIMES).every(t => t.sun[2][1] > 0), 'daylight, rain, dusk and night are complete, with the sun above the ground');
check(['en', 'rw'].every(l => [...NAMES, ...Object.keys(TIMES), 'time', 'gfx', 'gfxN', 'duskN', 'slow'].every(k => WORDS[l][k])), 'every choice has a name in both languages');
if (bad.length) { console.error('\nFAILED:\n- ' + bad.join('\n- ')); process.exit(1); }
console.log('\nThe looks pass.');
