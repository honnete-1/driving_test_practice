// Works without internet after the first visit. Only in the finished version (npm run build): the service worker is made by vite.config.js.
import { save } from './save.js';
const here = import.meta.env.BASE_URL;
// Asks the worker to keep the roads of the chosen area too. The first ones were fetched before the worker was there
export const keepArea = () => navigator.serviceWorker?.controller?.postMessage({ keep: `${here}areas/${save.area}.bin` });
export function offline() {
  if (!import.meta.env.PROD || !('serviceWorker' in navigator)) return;
  navigator.serviceWorker.addEventListener('controllerchange', keepArea);
  navigator.serviceWorker.register(here + 'sw.js').then(keepArea, () => { /* the app also works without it */ });
}
