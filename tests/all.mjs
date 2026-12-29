// Runs every test. They do not need each other, so they run side by side.
import { spawn } from 'node:child_process';
import { AREAS } from '../src/areas.js';

const jobs = [['lessons'], ...Object.keys(AREAS).map(a => ['area', a]), ['site', 'manual'], ['site', 'automatic'], ['site', 'mistakes'], ['car'], ['looks'], ['theory']], started = Date.now(); let failed = 0;
async function worker() {
  for (let job; (job = jobs.shift());) await new Promise(done => {
    const [name, ...more] = job; let out = ''; const p = spawn(process.execPath, [`tests/${name}.test.js`, ...more]); p.stdout.on('data', d => { out += d; }); p.stderr.on('data', d => { out += d; });
    p.on('close', code => { if (code) { failed++; console.log(out); } console.log(code ? 'FAILED' : 'passed', job.join(' ')); done(); });
  });
}
await Promise.all([1, 2, 3, 4].map(worker));
console.log(failed ? `\n${failed} tests failed.` : `\nEverything passes (${Math.round((Date.now() - started) / 1000)} s).`); process.exit(failed ? 1 : 0);
