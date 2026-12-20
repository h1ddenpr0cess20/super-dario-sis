import { coat, grainy, pelt } from 'madness-engine/models/skins';

/**
 * The game's sculpted things, each a model definition standing on its
 * origin and facing +z: Mr. Buttons (the bear), the Rug Pull minion, the
 * golden buttons and a tuft of his stuffing. (The coins, rolling and thrown,
 * are madness-engine's own Bitcoin coin: see game/coins.js.)
 */

const ROOT = [['root', null, [0, 0, 0]]];

const FUR = pelt({ over: '#b07a46', under: '#8a5a32', vary: 0.1, freq: 18, strands: 0.3, sfreq: 220, flow: 1 });
const MUZZLE = coat({ over: '#e8cfa8', under: '#d8b88a', vary: 0.05, freq: 24 });

/**
 * Mr. Buttons: a well-loved teddy bear. Round head and round ears, a pale
 * muzzle with a stitched nose, one shiny black eye and one big blue
 * button where the other was lost years ago (hence the name), a red bow
 * at the neck, and a patch sewn on his tummy. Sits up, legs out.
 */
export const teddy = {
  name: 'teddy',
  scale: 1.6,
  cell: 0.004,
  budget: 22000,
  bones: ROOT,
  materials: {
    fur: { roughness: 0.92, sheen: 0.6, sheenColor: '#e8c49a', sheenRoughness: 0.6 },
    cloth: { roughness: 0.85, sheen: 0.3, sheenColor: '#ffb0a0' },
    shiny: { roughness: 0.15, clearcoat: 1 },
    button: { roughness: 0.3, clearcoat: 0.8 },
  },
  sculpt(s) {
    const F = { color: FUR, mat: 'fur', k: 0.02, bump: [0.0016, 140] };
    // The body, sat up; the tummy patch.
    s.ellipsoid([0, 0.085, 0], [0.062, 0.07, 0.054], F);
    s.paint((p) => Math.max(Math.hypot(p[0] + 0.012, p[1] - 0.085) - 0.024, 0.03 - p[2]), '#7a9ac8', 0.003);
    // Legs out in front, with pale pads; arms down the sides.
    for (const m of [1, -1]) {
      s.limb([m * 0.035, 0.04, 0.02], [m * 0.05, 0.03, 0.085], 0.028, 0.026, F);
      s.ellipsoid([m * 0.052, 0.03, 0.108], [0.022, 0.024, 0.008], { color: MUZZLE, mat: 'fur', k: 0.006 });
      s.limb([m * 0.055, 0.125, 0.0], [m * 0.075, 0.07, 0.03], 0.022, 0.02, F);
    }
    // The head: big and round, a muzzle, round ears with pale insides.
    s.sphere([0, 0.19, 0.005], 0.058, F);
    s.ellipsoid([0, 0.175, 0.05], [0.028, 0.022, 0.02], { color: MUZZLE, mat: 'fur', k: 0.012 });
    for (const m of [1, -1]) {
      s.ellipsoid([m * 0.045, 0.24, -0.004], [0.021, 0.021, 0.012], F);
      s.ellipsoid([m * 0.045, 0.238, 0.006], [0.012, 0.012, 0.004], { color: MUZZLE, mat: 'fur', k: 0.004 });
    }
    // The nose, stitched, and the mouth under it.
    s.ellipsoid([0, 0.183, 0.069], [0.011, 0.007, 0.005], { color: '#2a1a14', mat: 'shiny', k: 0.003 });
    s.limb([0, 0.175, 0.07], [0, 0.164, 0.068], 0.0016, 0.0016, { color: '#2a1a14', mat: 'cloth', k: 0.001 });
    // One eye a bead; the other a big blue button with two holes.
    s.sphere([0.022, 0.205, 0.05], 0.0075, { color: '#100c0a', mat: 'shiny', k: 0.002 });
    s.cylinder([-0.023, 0.207, 0.052], 0.012, 0.003, { color: '#4a7ad8', mat: 'button', rot: [Math.PI / 2 - 0.25, 0, 0.3], k: 0.002 });
    for (const m of [1, -1]) s.sphere([-0.023 + m * 0.004, 0.207, 0.0555], 0.0022, { op: 'sub', k: 0.001 });
    // The red bow at his neck.
    const BOW = { color: '#c8283a', mat: 'cloth', k: 0.004 };
    s.sphere([0, 0.14, 0.05], 0.01, BOW);
    for (const m of [1, -1]) s.ellipsoid([m * 0.02, 0.14, 0.046], [0.018, 0.011, 0.006], { ...BOW, rot: [0, 0, m * 0.2] });
  },
};

/**
 * A Rug Pull: a little runner rug with fringed ends that humps along like an
 * inchworm and, when it reaches you, yanks itself out from under you. Two
 * goggle eyes on the front end. Lies flat on the ground, its length along z.
 */
export const rug = {
  name: 'rug',
  scale: 3.2,
  cell: 0.006,
  budget: 12000,
  bones: [['root', null, [0, 0, 0]], ['front', 'root', [0, 0.02, 0.06]], ['back', 'root', [0, 0.02, -0.06]]],
  materials: { cloth: { roughness: 0.95, sheen: 0.4, sheenColor: '#ffd0a0' }, eye: { roughness: 0.1, clearcoat: 1 } },
  sculpt(s) {
    const weave = (p) => {
      const band = Math.abs(Math.sin(p[2] * 60)) > 0.7 ? [0.55, 0.12, 0.08] : Math.abs(p[0]) > 0.11 ? [0.82, 0.6, 0.22] : [0.18, 0.28, 0.5];
      return band;
    };
    const R = { color: weave, mat: 'cloth', k: 0.01 };
    s.box([0, 0.02, 0.07], [0.15, 0.012, 0.08], 0.008, { ...R, bone: 'front' });
    s.box([0, 0.02, -0.07], [0.15, 0.012, 0.08], 0.008, { ...R, bone: 'back' });
    // The fringe at each end.
    for (const [z, bone] of [[0.16, 'front'], [-0.16, 'back']]) {
      for (let i = 0; i < 9; i++) {
        const x = -0.13 + i * 0.0325;
        s.limb([x, 0.02, z * 0.94], [x, 0.012, z * 1.12], 0.004, 0.003, { color: '#f0e4c8', mat: 'cloth', bone, k: 0.002 });
      }
    }
    // The goggle eyes on the front end, looking up.
    for (const m of [1, -1]) {
      s.sphere([m * 0.045, 0.05, 0.11], 0.025, { color: '#f8f6f0', mat: 'eye', bone: 'front', k: 0.01 });
      s.sphere([m * 0.045, 0.06, 0.128], 0.011, { color: '#101010', mat: 'eye', bone: 'front', k: 0.002 });
    }
  },
  animate(k, { time = 0 }) {
    // The inchworm's hump: the middle up, the ends drawn in, and out again.
    const h = Math.max(0, Math.sin(time * 6));
    k.turn('front', -0.7 * h, 0, 0);
    k.turn('back', 0.7 * h, 0, 0);
    k.move('front', 0, 0.05 * h, -0.025 * h);
    k.move('back', 0, 0.05 * h, 0.025 * h);
  },
};

const GOLD = grainy('#f0c040', 0.08, 70);

/** A golden button: four holes, a rim, big as a dinner plate to her. Stands on edge, its face to +z. */
export const button = {
  name: 'button',
  scale: 4,
  cell: 0.004,
  budget: 8000,
  bones: ROOT,
  materials: { gold: { roughness: 0.2, metalness: 1, emissive: '#5a3a00', emissiveIntensity: 1.2 } },
  sculpt(s) {
    const G = { color: GOLD, mat: 'gold', k: 0.004, rot: [Math.PI / 2, 0, 0] };
    s.cylinder([0, 0.09, 0], 0.08, 0.018, G);
    s.torus([0, 0.09, 0.018], 0.062, 0.008, { ...G, op: 'sub' });
    for (const [x, y] of [[1, 1], [1, -1], [-1, 1], [-1, -1]]) s.cylinder([x * 0.02, 0.09 + y * 0.02, 0], 0.009, 0.04, { ...G, op: 'sub', k: 0.002 });
  },
};

/** A tuft of his stuffing: a soft white puff, lost along the trail. */
export const fluff = {
  name: 'fluff',
  scale: 3.2,
  cell: 0.004,
  budget: 4000,
  bones: ROOT,
  materials: { fluff: { roughness: 1, sheen: 1, sheenColor: '#ffffff', sheenRoughness: 0.8 } },
  sculpt(s) {
    const W = { color: coat({ over: '#fbfaf6', under: '#e8e4dc', vary: 0.05 }), mat: 'fluff', k: 0.02, bump: [0.003, 90] };
    s.sphere([0, 0.05, 0], 0.035, W);
    for (const [x, y, z, r] of [[0.03, 0.045, 0.01, 0.024], [-0.028, 0.05, -0.008, 0.026], [0.005, 0.075, 0.012, 0.022], [-0.01, 0.035, 0.03, 0.02], [0.012, 0.04, -0.03, 0.021]]) s.sphere([x, y, z], r, W);
  },
};

export const THINGS = { teddy, rug, button, fluff };
