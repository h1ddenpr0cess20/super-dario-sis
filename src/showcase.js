import { createModel, createStatic } from 'madness-engine/models/model';
import { PEOPLE, detailOf } from './cast/index.js';
import { THINGS } from './cast/things.js';
import { blockMesh } from './game/world.js';
import { mission } from './levels/mission.js';
import { penthouse } from './levels/penthouse.js';
import { serverfarm } from './levels/serverfarm.js';

/**
 * The little scenes behind the menus and the story: Daniela (and Mr.
 * Buttons, and SBF) on a block of ground, the camera turning slowly round
 * them.
 *
 *   title    Daniela and Mr. Buttons on the plaza
 *   map      the same, on a roof in the morning
 *   office   Daniela at her desk, Mr. Buttons on it
 *   gone     the desk, no bear, a napkin
 *   sbf      SBF, on the roof in the Bahamas, Mr. Buttons in hand
 *   trail    a line of stuffing out the window, Daniela running
 *   ending   Daniela hugging Mr. Buttons, SBF flat on his back behind her
 */
const SCENES = {
  title: { mood: mission.mood, ground: 'grass', daniela: { clip: 'idle', at: [-0.5, 0, 0], yaw: 0.4 }, bear: { at: [0.6, 0.9, 0.1], yaw: -0.3, on: 'crate' }, orbit: 0.06, view: { pitch: 0.18, zoom: 0.48, target: [0, 0.9, 0] } },
  map: { mood: serverfarm.mood, ground: 'floor', daniela: { clip: 'idle', at: [0, 0, 0], yaw: 0 }, orbit: 0.1, view: { pitch: 0.3, zoom: 0.6, target: [0, 0.8, 0] } },
  office: { mood: mission.mood, ground: 'stone', desk: true, daniela: { clip: 'idle', at: [-0.9, 0, 0.6], yaw: 0.9 }, bear: { at: [0.2, 0.8, 0], yaw: 0.2 }, orbit: 0.04, view: { pitch: 0.25, zoom: 0.5, target: [0, 0.8, 0] } },
  gone: { mood: mission.mood, ground: 'stone', desk: true, napkin: true, daniela: { clip: 'talk', think: 1, at: [-0.9, 0, 0.6], yaw: 0.9 }, orbit: 0.04, view: { pitch: 0.3, zoom: 0.48, target: [0, 0.8, 0] } },
  sbf: { mood: penthouse.mood, ground: 'roof3', sbf: { clip: 'taunt', at: [0, 0, 0], yaw: 0 }, bear: { at: [0.62, 1.95, 0.1], yaw: 0.4 }, orbit: 0.08, view: { pitch: 0.15, zoom: 0.6, target: [0, 1, 0] } },
  trail: { mood: mission.mood, ground: 'roof', daniela: { clip: 'run', at: [0, 0, 0], yaw: 0 }, fluff: true, orbit: 0.05, view: { pitch: 0.25, zoom: 0.65, target: [0, 0.8, 1] } },
  ending: { mood: penthouse.mood, ground: 'roof3', daniela: { clip: 'hug', at: [0, 0, 0.6], yaw: 0 }, bear: { at: [0, 0.6, 0.85], yaw: 0, scale: 0.8 }, sbf: { clip: 'ko', t: 1, at: [0.8, 0, -1.6], yaw: 2.4 }, orbit: 0.05, view: { pitch: 0.2, zoom: 0.55, target: [0, 0.8, 0] } },
};

export function createShowcase(GFX, stage, name) {
  const def = SCENES[name] ?? SCENES.title;
  const group = new GFX.Group();
  const posed = [];
  group.add(blockMesh(GFX, { x0: -5, x1: 5, z0: -5, z1: 5, y0: -3, y1: 0, kind: def.ground }));
  const std = (c, o = {}) => new GFX.MeshStandardMaterial({ color: new GFX.Color(c), roughness: 0.7, ...o });
  if (def.desk) {
    const top = new GFX.Mesh(new GFX.BoxGeometry(1.8, 0.08, 0.9), std('#c89a6a'));
    top.position.set(0.2, 0.76, 0);
    group.add(top);
    for (const [x, z] of [[-0.6, -0.38], [1, -0.38], [-0.6, 0.38], [1, 0.38]]) {
      const leg = new GFX.Mesh(new GFX.BoxGeometry(0.06, 0.74, 0.06), std('#5a4a3a'));
      leg.position.set(x, 0.37, z);
      group.add(leg);
    }
    const mug = new GFX.Mesh(new GFX.CylinderGeometry(0.06, 0.05, 0.12, 16), std('#d97757'));
    mug.position.set(0.85, 0.86, 0.15);
    const laptop = new GFX.Mesh(new GFX.BoxGeometry(0.5, 0.02, 0.34), std('#b8bcc4', { metalness: 0.6, roughness: 0.3 }));
    laptop.position.set(-0.3, 0.81, 0.05);
    group.add(mug, laptop);
  }
  if (def.napkin) {
    const napkin = new GFX.Mesh(new GFX.BoxGeometry(0.28, 0.01, 0.28), std('#fff8d8'));
    napkin.position.set(0.25, 0.81, 0.05);
    napkin.rotation.y = 0.3;
    group.add(napkin);
  }
  if (def.bear?.on === 'crate') {
    const crate = blockMesh(GFX, { x0: 0.25, x1: 0.95, z0: -0.25, z1: 0.45, y0: 0, y1: 0.9, kind: 'crate' });
    group.add(crate);
  }
  if (def.bear) {
    const bear = createStatic(GFX, THINGS.teddy);
    bear.position.set(...def.bear.at);
    bear.rotation.y = def.bear.yaw ?? 0;
    if (def.bear.scale) bear.scale.multiplyScalar(def.bear.scale);
    group.add(bear);
  }
  if (def.fluff) {
    for (let i = 0; i < 9; i++) {
      const f = createStatic(GFX, THINGS.fluff);
      f.position.set(Math.sin(i * 0.8) * 0.4, 0.15, 1.2 + i * 0.7);
      group.add(f);
    }
  }
  for (const who of ['daniela', 'sbf']) {
    const o = def[who];
    if (!o) continue;
    const m = createModel(GFX, PEOPLE[who], { detail: detailOf(who) });
    m.group.position.set(...o.at);
    m.group.rotation.y = o.yaw ?? 0;
    group.add(m.group);
    posed.push({ m, o });
  }
  stage.scene.add(group);
  stage.setMood(def.mood);
  const v = def.view;
  stage.target.set(...v.target);
  stage.view.pitch = stage.view.aim.pitch = v.pitch;
  stage.view.zoom = stage.view.aim.zoom = v.zoom;
  let time = 0;
  const yaw0 = Math.PI * 0.85;
  stage.view.yaw = stage.view.aim.yaw = yaw0;
  return {
    update(dt) {
      time += dt;
      stage.view.yaw = stage.view.aim.yaw = yaw0 + Math.sin(time * def.orbit * 4) * 0.5;
      for (const { m, o } of posed) m.pose({ clip: o.clip, t: o.t ?? 1, time: time * (o.clip === 'run' ? 1 : 1), think: o.think ?? 0, talk: 0, speed: 1 });
    },
    dispose() { stage.scene.remove(group); },
  };
}
