// Engine sound, beeps and the spoken teacher.
import { save } from './save.js';

let ac, eng, engG, lp;
export function wake() { if (ac || !save.sound) return; try { ac = new (window.AudioContext || window.webkitAudioContext)(); eng = ac.createOscillator(); const e2 = ac.createOscillator(); eng.type = 'sawtooth'; e2.type = 'triangle'; lp = ac.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 260; engG = ac.createGain(); engG.gain.value = 0; eng.connect(lp); e2.connect(lp); lp.connect(engG); engG.connect(ac.destination); eng.start(); e2.start(); eng.pair = e2; } catch { ac = null; } }
export function beep(f, d = 0.12, v = 0.07) { if (!ac || !save.sound) return; const o = ac.createOscillator(), g = ac.createGain(); o.frequency.value = f; g.gain.setValueAtTime(v, ac.currentTime); g.gain.exponentialRampToValueAtTime(0.0001, ac.currentTime + d); o.connect(g); g.connect(ac.destination); o.start(); o.stop(ac.currentTime + d); }
// The emergency sound of the automated test
export function alarm() { if (!ac || !save.sound) return; for (let i = 0; i < 4; i++) setTimeout(() => beep(i % 2 ? 760 : 1050, 0.24, 0.22), i * 220); }
export function say(t) { const sy = window.speechSynthesis; if (!sy) return; try { sy.cancel(); if (!save.sound) return; const u = new SpeechSynthesisUtterance(t), v = sy.getVoices().find(q => q.lang.toLowerCase().startsWith(save.lang)); if (save.lang === 'rw' && !v) return; if (v) u.voice = v; u.lang = save.lang === 'rw' ? 'rw-RW' : 'en-GB'; u.rate = 0.98; sy.speak(u); } catch { /* captions still show */ } }
// Reads a text aloud when the learner asks for it. Most devices have no Kinyarwanda voice: then there is no button
const voice = () => window.speechSynthesis?.getVoices().find(q => q.lang.toLowerCase().startsWith(save.lang));
export const canRead = () => !!window.speechSynthesis && (save.lang === 'en' || !!voice());
export function read(t) { try { speechSynthesis.cancel(); const u = new SpeechSynthesisUtterance(t), v = voice(); if (v) u.voice = v; u.lang = save.lang === 'rw' ? 'rw-RW' : 'en-GB'; u.rate = 0.95; speechSynthesis.speak(u); } catch { /* the words are on screen */ } }
export function engine(s) {
  if (!engG) return;
  engG.gain.setTargetAtTime(save.sound && s.on ? 0.03 + s.thr * 0.04 : 0, ac.currentTime, 0.05);
  eng.frequency.setTargetAtTime(18 + s.we * 0.32, ac.currentTime, 0.04);
  eng.pair.frequency.setTargetAtTime(36 + s.we * 0.64, ac.currentTime, 0.04);
  lp.frequency.value = 180 + s.we + s.thr * 500;
}
// Rain on the roof: soft noise that never stops while it rains
let rainG;
export function rainSound(on) {
  if (!ac) return; if (on && !rainG) { const b = ac.createBuffer(1, ac.sampleRate * 2, ac.sampleRate), d = b.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * (Math.random() < 0.004 ? 1 : 0.35); const n = ac.createBufferSource(), f = ac.createBiquadFilter(); n.buffer = b; n.loop = true; f.type = 'bandpass'; f.frequency.value = 1500; f.Q.value = 0.4; rainG = ac.createGain(); rainG.gain.value = 0; n.connect(f); f.connect(rainG); rainG.connect(ac.destination); n.start(); }
  if (rainG) rainG.gain.setTargetAtTime(on && save.sound ? 0.05 : 0, ac.currentTime, 0.2);
}
export function quiet() { if (engG) engG.gain.value = 0; rainSound(false); }
