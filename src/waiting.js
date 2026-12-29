// Exam day: the waiting area. The officer calls one person after another, and the learner answers when it is their turn.
// How it goes in the real yards is not written down anywhere we know of, so the app calls this part practice.
import { w } from './save.js';
import { $, S } from './state.js';
import { beep, say } from './sound.js';
import { esc } from './hud.js';
import { card } from './results.js';

const OTHERS = ['Aline', 'Eric', 'Diane', 'Patrick', 'Solange', 'Olivier']; // invented
const EVERY = 3400; // milliseconds between two names
let timer = 0, list = [], at = -1, me = '', then = null, early = false;
const stop = () => { clearInterval(timer); timer = 0; };
export function openWaiting(next) {
  stop(); then = next; at = -1; early = false; S.mode = 'wait'; document.body.className = 'waiting'; const z = w.wait;
  card(`<h2>${esc(z.title)}</h2><p>${esc(z.intro)}</p><label class="wname">${esc(z.name)} <input id="wname" maxlength="20" autocomplete="off" value="${esc(me)}"></label><p><small>${esc(z.nameN)}</small></p>
    <div class="row"><button class="main" data-w="sit">${esc(z.sit)}</button><button data-w="skip">${esc(z.skip)}</button><button data-a="home">${esc(w.home)}</button></div>`);
}
function sit() {
  me = $('#wname').value.trim(); const mine = me || w.wait.number, before = OTHERS.filter(n => n.toLowerCase() !== me.toLowerCase()).sort(() => Math.random() - 0.5).slice(0, 2 + Math.floor(Math.random() * 2));
  list = [...before, mine]; at = -1; timer = setInterval(call, EVERY); draw(); setTimeout(() => { if (timer && at < 0) call(); }, 900);
}
function call() {
  if (S.mode !== 'wait') return stop();
  if (at < list.length - 1) at++; early = false; // the last name is the learner's: it is called again until they answer
  beep(880, 0.12, 0.05); say(list[at]); draw();
}
function draw() {
  const z = w.wait; card(`<h2>${esc(at < 0 ? z.listen : `${z.calls}: ${list[at]}`)}</h2><p role="status">${esc(early ? z.notYou : z.answer)}</p>
    <div class="row"><button class="main" data-w="me">${esc(z.me)}</button><button data-w="skip">${esc(z.skip)}</button><button data-a="home">${esc(w.home)}</button></div>`);
}
$('#card').addEventListener('click', e => {
  const b = e.target.closest('button'), d = b?.dataset.w; if (!d) return;
  if (d === 'sit') sit(); else if (d === 'me' && at < list.length - 1) { early = true; draw(); } else { stop(); then(); }
});
