import { adopt, hasBake } from 'madness-engine/models/model';
import { MODELS, detailOf } from './cast/index.js';
import { unpack } from './bakes.js';

/**
 * Gets every model baked before play: from the files `npm run bake` made
 * (public/bakes), or, for any that is missing, sculpted in a worker. As
 * Dario Kart loads its drivers. `onProgress` hears 0 to 1.
 */
export async function loadModels({ onProgress = () => {}, base = import.meta.env?.BASE_URL ?? '/' } = {}) {
  const names = Object.keys(MODELS);
  let done = 0;
  const tick = () => onProgress(++done / names.length);
  let worker = null;
  const waiting = new Map();
  const sculpt = (name) => new Promise((resolve, reject) => {
    if (!worker) {
      worker = new Worker(new URL('./bake.worker.js', import.meta.url), { type: 'module' });
      worker.onmessage = ({ data }) => { waiting.get(data.name)?.resolve(data.data); waiting.delete(data.name); };
      worker.onerror = (e) => { for (const w of waiting.values()) w.reject(e); waiting.clear(); };
    }
    waiting.set(name, { resolve, reject });
    worker.postMessage({ name, detail: detailOf(name) });
  });
  await Promise.all(names.map(async (name) => {
    const def = MODELS[name], detail = detailOf(name);
    if (hasBake(def, detail)) return tick();
    let data = null;
    try {
      const res = await fetch(`${base}bakes/${name}.bin`);
      if (res.ok) data = unpack(await res.arrayBuffer());
    } catch { /* no file: sculpt it */ }
    if (!data) data = await sculpt(name);
    adopt(def, detail, data);
    tick();
  }));
  worker?.terminate();
}
