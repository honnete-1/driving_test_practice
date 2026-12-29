// What we remember on this device, and the words in the chosen language.
import { AREAS } from './areas.js';
import { WORDS } from './strings.js';

export const save = { lang: 'en', auto: false, help: 'show', best: {}, sound: true, time: 'day', gfx: null, car: 'hatch', area: 'kcc', signs: {}, study: {} }; // signs: the theory questions of every topic, { id: right or not }. study: how many parts of each study lesson are done
try { Object.assign(save, JSON.parse(localStorage.getItem('kigali-drive') || '{}')); } catch { /* storage can be off */ }
if (!(save.area in AREAS)) save.area = 'kcc';
if (!save.signs || typeof save.signs !== 'object') save.signs = {};
if (!save.study || typeof save.study !== 'object') save.study = {};
export const keep = () => { try { localStorage.setItem('kigali-drive', JSON.stringify(save)); } catch { /* fine */ } };
export let w = WORDS[save.lang];
export function setLang(lang) { save.lang = lang; w = WORDS[lang]; }
