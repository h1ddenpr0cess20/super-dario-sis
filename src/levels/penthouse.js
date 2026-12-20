import { line, mood, mover, plat, ring } from './kit.js';

/**
 * World 3: The Bahamas Penthouse. At sunset over turquoise water, the trail
 * ends where you'd expect: a penthouse on the islands. Across the beach and
 * the dock, over floating carpets that pull away the moment you trust them,
 * up the tower on lifts and slabs of marble, and onto the roof, where SBF
 * is waiting with Mr. Buttons in his cargo shorts.
 */
export const penthouse = {
  id: 'penthouse',
  name: 'The Bahamas Penthouse',
  world: 'World 3',
  blurb: 'Sunset, sea and one very tired man with a lot of tokens. Mr. Buttons is up there.',
  start: [0, 0, 2],
  killY: -1.5,
  water: -0.6,
  music: 'penthouse',
  boxes: [
    plat(0, 6, 0, 12, 16, { kind: 'sand', h: 3 }),
    // The dock: planks with gaps.
    plat(0, 17.5, 0.3, 1.8, 3, { kind: 'wood', h: 1 }),
    plat(0, 22, 0.3, 1.8, 4, { kind: 'wood', h: 1 }),
    plat(0, 27.5, 0.3, 3, 4, { kind: 'wood', h: 1 }),
    // The second island, a beach hut with a button on its roof.
    plat(0, 54, 2, 12, 12, { kind: 'sand', h: 4 }),
    plat(4, 56, 4.4, 2.6, 2.6, { kind: 'hut', h: 2.4 }),
    // Up the tower.
    plat(0, 63, 3.5, 3, 3, { kind: 'marble', h: 1 }),
    plat(0, 74, 7.5, 6, 6, { kind: 'marble', h: 1 }),
    plat(0, 101, 10, 7, 10, { kind: 'marble', h: 1 }),
    plat(-7.5, 100, 10.5, 2, 2, { kind: 'marble', h: 1 }),
    // The roof: the arena.
    plat(0, 123, 16, 26, 26, { kind: 'roof3', h: 16 }),
  ],
  movers: [
    mover([[0, 3.5, 67], [0, 7.5, 67]], 3, 3, { period: 5 }),
    mover([[-4, 9.5, 92], [4, 9.5, 92]], 3, 3, { period: 4.5 }),
    mover([[6, 12, 106], [6, 16, 106]], 2.5, 2.5, { period: 5, kind: 'mover' }),
  ],
  crumbles: [
    plat(0, 33, 0.9, 2.6, 2.6, { kind: 'carpet', h: 0.3 }),
    plat(0, 37, 1.3, 2.6, 2.6, { kind: 'carpet', h: 0.3 }),
    plat(0, 41, 1.7, 2.6, 2.6, { kind: 'carpet', h: 0.3 }),
    plat(0, 45, 2.0, 2.6, 2.6, { kind: 'carpet', h: 0.3 }),
    plat(0, 80, 8.0, 2.6, 2.6, { kind: 'carpet', h: 0.3 }),
    plat(0, 84, 8.5, 2.6, 2.6, { kind: 'carpet', h: 0.3 }),
    plat(0, 88, 9.0, 2.6, 2.6, { kind: 'carpet', h: 0.3 }),
    plat(-5, 100, 10.2, 2.2, 2.2, { kind: 'carpet', h: 0.3 }),
  ],
  springs: [[0, 10, 105]],
  fans: [],
  fluff: [
    ...line([0, 0.6, 3], [0, 0.6, 12], 5),
    ...line([0, 1, 16.5], [0, 1, 29], 7, 0.6),
    ...line([0, 1.8, 33], [0, 2.8, 45], 6, 0.5),
    ...ring(0, 2.7, 52, 2.5, 8),
    ...line([0, 4.3, 63], [0, 8.3, 67], 4),
    ...line([0, 8.8, 80], [0, 9.8, 88], 5, 0.6),
    ...line([-3, 10.3, 92], [3, 10.3, 92], 4),
    ...line([0, 12, 105], [0, 17, 109], 5),
  ],
  buttons: [[4, 4.5, 56], [-7.5, 10.6, 100], [6, 16.8, 106]],
  rugs: [
    { at: [-3, 2, 50], to: [3, 2, 58] },
    { at: [-2, 7.5, 72], to: [2, 7.5, 76] },
  ],
  coins: [
    { at: [-5, 2, 54], to: [5, 2, 54], speed: 4 },
  ],
  checkpoints: [[0, 2, 50], [0, 10, 98], [0, 16, 111]],
  goal: null,
  boss: { at: [0, 16, 124], arena: { x0: -13, x1: 13, z0: 110, z1: 136, top: 16 }, trigger: 112 },
  signs: [
    { at: [0, 0.9, 31], r: 2.5, text: 'Those carpets pull away a moment after you land. Keep moving.' },
    { at: [0, 16, 111], r: 3, text: 'SBF is here. Stomp him when he trips over his own feet.' },
  ],
  deco: { trees: [[-4.5, 0, 1], [4.5, 0, 3], [-4, 0, 11], [-4.5, 2, 51], [-4, 2, 58], [11, 16, 112], [-11, 16, 112], [11, 16, 134], [-11, 16, 134]], palms: true, vents: [], lamps: [] },
  mood: mood({
    name: 'Bahamas sunset',
    hemi: ['#ffd8b8', '#5a4a6a', 1.25], key: ['#ffc890', 1.4],
    sky: { sky: ['#2a1a5a', '#6a2a7a', '#d8506a', '#ff9a4a', '#ffd880'], horizon: 'strip', skyline: '#3a2050', glow: '#ff7a3a' },
    room: { colors: ['#ff9a4a', '#2ad0c8', '#ffd880'], ceiling: '#6a2a7a' },
  }),
  palette: { ground: '#2ab8c8' },
};
