// Runs every test. They do not need each other, so they run side by side.
// On a computer that is short of memory a test can stop halfway: that one runs again alone. Fewer at the same time: AT_ONCE=1 npm test
import { spawn } from 'node:child_process';
import { AREAS } from '../src/areas.js';

const jobs = [['lessons'], ...Object.keys(AREAS).map(a => ['area', a]), ...Object.keys(AREAS).map(a => ['free', a]), ['site', 'manual'], ['site', 'automatic'], ['site', 'mistakes'], ['car'], ['looks'], ['theory']], again = [], started = Date.now(); let failed = 0;
const run = job => new Promise(done => {
  const [name, ...more] = job; let out = ''; const p = spawn(process.execPath, [`tests/${name}.test.js`, ...more]); p.stdout.on('data', d => { out += d; }); p.stderr.on('data', d => { out += d; });
  p.on('close', code => done({ code, out }));
});
async function worker(list, last) {
  for (let job; (job = list.shift());) {
    const { code, out } = await run(job);
    if (code && !last && /out of memory/i.test(out)) { console.log('not enough memory, later again:', job.join(' ')); again.push(job); continue; }
    if (code) { failed++; console.log(out); } console.log(code ? 'FAILED' : 'passed', job.join(' '));
  }
}
await Promise.all(Array.from({ length: Number(process.env.AT_ONCE) || 4 }, () => worker(jobs, false)));
await worker(again, true);
console.log(failed ? `\n${failed} tests failed.` : `\nEverything passes (${Math.round((Date.now() - started) / 1000)} s).`); process.exit(failed ? 1 : 0);
