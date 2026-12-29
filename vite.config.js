import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { defineConfig } from 'vite';

// After building: writes sw.js with the list of files, so that the app opens without internet. See tools/sw.js
function offline() {
  let out = 'dist';
  return { name: 'offline', apply: 'build', configResolved(c) { out = path.resolve(c.root, c.build.outDir); }, closeBundle() {
    const list = dir => fs.readdirSync(path.join(out, dir), { withFileTypes: true }).flatMap(f => f.isDirectory() ? list(path.posix.join(dir, f.name)) : [path.posix.join(dir, f.name)]), all = list('').filter(f => f !== 'sw.js').sort();
    const hash = names => { const h = crypto.createHash('sha256'); for (const n of names) h.update(n).update(fs.readFileSync(path.join(out, n))); return h.digest('hex').slice(0, 10); }, roads = all.filter(f => f.startsWith('areas/')), app = all.filter(f => !roads.includes(f) && f !== 'index.html');
    const text = fs.readFileSync(new URL('./tools/sw.js', import.meta.url), 'utf8').replace('/*FILES*/[]', JSON.stringify(['./', ...app.map(f => './' + f)])).replace('/*VERSION*/', hash([...app, 'index.html'])).replace('/*ROADS*/', hash(roads));
    fs.writeFileSync(path.join(out, 'sw.js'), text);
  } };
}

export default defineConfig({
  base: './', // works from any folder when we put it online
  plugins: [offline()],
  server: { port: 5173, strictPort: true },
  preview: { port: 4173 },
  // Three.js in a file of its own: it changes rarely, so a returning learner does not download it again
  build: { chunkSizeWarningLimit: 800, rolldownOptions: { output: { codeSplitting: { groups: [{ name: 'three', test: /node_modules[\\/]three/ }] } } } }
});
