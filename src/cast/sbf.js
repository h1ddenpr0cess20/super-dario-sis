import { cloth } from 'madness-classics/characters/person';
import { crewCollar, curls, mixHex } from './looks.js';

/**
 * SBF: the villain. An enormous, untamed mop of dark curls that has not met a
 * comb since the last bull run, wide sleepless eyes with dark rings under
 * them, a stimulant patch on one arm, a rumpled grey tee with his new exchange's logo on it, khaki cargo
 * shorts, white tube socks and scuffed sneakers. Too busy to sleep, too busy
 * to brush his hair, never too busy to start another exchange.
 *
 * In the cast's style: the head big, the build a little soft, the look in a
 * few bold pieces.
 */

const TEE = cloth('#7a7e86', '#565a62');
const SKIN = '#ecc0a0';
const HAIR = cloth('#2a1e16', '#120c08');

export default {
  name: 'sbf',
  scale: 1.4,
  b: 1.0,
  shape: { legs: 0.95, girth: 1.06, head: 1.22 },
  belly: 0.25,
  skin: SKIN,
  look: {
    torso: TEE, sleeve: TEE, cuff: SKIN,
    legs: cloth('#b8a47a', '#8a7a56'), shorts: true, shin: 'skin',
    boot: '#e8e6e0', sole: '#b8b4aa',
  },
  mats: { torso: 'cloth', sleeve: 'cloth', cuff: 'skin', legs: 'cloth', boot: 'leather' },
  face: { eyeColor: '#3a2a1a', brow: '#1a120c', jaw: 1.04, mood: 0, blush: 0.15 },
  extras(s) {
    // The mop: far more of it than anyone needs, standing up and out.
    curls(s, HAIR, { volume: 2.4, drop: 0.09, front: 0.06, seed: 11 });
    curls(s, HAIR, { volume: 1.8, drop: 0.11, front: 0.05, seed: 23 });
    crewCollar(s, cloth('#6a6e76', '#4a4e56'));
    // Sleepless: dark rings under the eyes.
    const eyes = s.eyes ?? [[0.041, 0.668, 0.089], [-0.041, 0.668, 0.089]];
    for (const e of eyes) {
      s.paint((p) => Math.max(Math.hypot((p[0] - e[0]) * 0.9, (p[1] - (e[1] - 0.02)) * 2.2) - 0.022, e[1] - 0.012 - p[1], 0.07 - p[2]), mixHex(SKIN, '#5a3a4a', 0.45), 0.006);
    }
    // White tube socks up the shins, and pockets on the cargo shorts.
    s.part('outer', () => {
      for (const m of [1, -1]) {
        s.cylinder([m * 0.06, 0.085, 0.002], 0.027, 0.04, { color: '#f4f2ee', mat: 'cloth', bone: m > 0 ? 'shinL' : 'shinR', k: 0.006 });
        s.box([m * 0.102, 0.235, 0.01], [0.012, 0.03, 0.026], 0.006, { color: '#a8946a', mat: 'cloth', bone: m > 0 ? 'thighL' : 'thighR', k: 0.006 });
      }
    });
    // His new exchange's logo on the chest: a gold coin with a bear's head
    // cut into it (he has plans for the bear).
    s.paint((p) => Math.max(Math.abs(Math.hypot(p[0], p[1] - 0.45) - 0.028) - 0.006, 0.05 - p[2]), '#e8b83a', 0.003);
    s.paint((p) => Math.max(Math.min(Math.hypot(p[0], p[1] - 0.445) - 0.011, Math.hypot(Math.abs(p[0]) - 0.011, p[1] - 0.458) - 0.005), 0.05 - p[2]), '#e8b83a', 0.003);
    // The stimulant patch on his upper arm, for the all-nighters.
    s.part('kit', () => s.box([0.152, 0.45, 0.0], [0.004, 0.018, 0.018], 0.003, { color: '#f0e8dc', mat: 'plastic', bone: 'armL', k: 0.003 }));
  },
};
