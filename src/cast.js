/**
 * The cast, lined up: Daniela, Mr. Buttons, SBF and the Rug Pull, turning
 * slowly, for looking at them. `?clip=run` poses the people; `?only=sbf` for one.
 */
import * as GFX from 'madness-engine/gfx';
import { createStage } from 'madness-engine/stage';
import { createModel } from 'madness-engine/models/model';
import { paintSky } from 'madness-classics/textures/skies/haze';
import { paintRoom } from 'madness-classics/textures/rooms/studio';
import { MODELS, detailOf } from './cast/index.js';
import { loadModels } from './loader.js';
import { rollingCoin } from './game/coins.js';

const q = new URLSearchParams(location.search);
const host = document.getElementById('game');
const stage = await createStage(host, { sky: paintSky(), room: paintRoom(), label: 'super-dario-sis cast', lens: { distance: 7, fov: 36 } });
await loadModels();
const LINEUP = [['daniela', 'Daniela'], ['teddy', 'Mr. Buttons'], ['sbf', 'SBF'], ['rug', 'Rug Pull'], ['coin', 'Memecoin']]
  .filter(([id]) => !q.get('only') || q.get('only').split(',').includes(id));
const floor = new GFX.Mesh(new GFX.PlaneGeometry(40, 40), new GFX.MeshStandardMaterial({ color: new GFX.Color('#4a4458'), roughness: 0.9 }));
floor.rotation.x = -Math.PI / 2;
floor.receiveShadow = true;
stage.scene.add(floor);
const gap = 1.25, shown = [];
LINEUP.forEach(([id, name], i) => {
  const x = (i - (LINEUP.length - 1) / 2) * gap;
  if (id === 'coin') {
    const c = rollingCoin(GFX);
    c.group.position.set(x, 0, 0);
    stage.scene.add(c.group);
    shown.push({ coin: c });
  } else {
    const m = createModel(GFX, MODELS[id], { detail: detailOf(id) });
    m.group.position.set(x, 0, 0);
    stage.scene.add(m.group);
    shown.push({ m, id });
  }
  document.getElementById('names').insertAdjacentHTML('beforeend', `<span>${name}</span>`);
});
stage.target.set(0, 0.6, 0);
stage.view.yaw = stage.view.aim.yaw = Number(q.get('yaw') ?? 0);
stage.view.pitch = stage.view.aim.pitch = Number(q.get('pitch') ?? 0.2);
stage.view.zoom = stage.view.aim.zoom = Number(q.get('zoom') ?? (LINEUP.length > 2 ? 0.9 : 0.35));
let time = 0;
const clip = q.get('clip') ?? 'idle';
stage.run((dt) => {
  time += dt;
  for (const s of shown) {
    if (s.coin) { s.coin.group.rotation.y = time * 0.6; continue; }
    if (s.id === 'daniela' || s.id === 'sbf') s.m.pose({ clip, t: (time % 1.5) / 1.5, time, speed: 1 });
    else if (s.id === 'rug') s.m.pose({ clip: 'crawl', time });
    else s.m.pose({ clip: 'idle', time });
    if (q.has('spin')) s.m.group.rotation.y = time * 0.5;
  }
});
globalThis.cast = { stage, ready: true };
