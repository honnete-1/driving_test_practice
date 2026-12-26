import { defineConfig } from 'vite';

export default defineConfig({
  base: './', // works from any folder when we put it online
  server: { port: 5173, strictPort: true },
  preview: { port: 4173 },
  build: { chunkSizeWarningLimit: 700 } // Three.js alone is about 500 kB before compression
});
