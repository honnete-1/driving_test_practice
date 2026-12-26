// What is happening now. Every screen reads and changes this one object.
export const $ = q => document.querySelector(q), el = $('#gl');
export const S = { run: null, exam: null, replay: null, tour: null, mode: 'home', view: 'drive', paths: {}, clock: 0, look: { yaw: 0, pitch: 0, t: 0 }, shownPh: -1, coachKey: null, toastT: 0, trailS: -99 };
export const input = { up: 0, down: 0, l: 0, r: 0, c: 0, f: 0, back: 0, gasP: null, brkP: null, cluP: null };
