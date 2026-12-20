import { line, mood, mover, plat, ring } from './kit.js';

/**
 * World 1: Mission Street. A bright San Francisco morning over the office
 * park and its rooftops, where the trail of stuffing starts. Laid out to
 * teach: run and jump across the plaza, double jump a gap, stomp the first
 * Rug Pulls, ride a moving platform, bounce off a beanbag up to the roofs,
 * and a golden button tucked away for each of the three new moves.
 */
export const mission = {
  id: 'mission',
  name: 'Mission Street',
  world: 'World 1',
  blurb: 'The trail of stuffing starts at the office. Out the window, over the roofs.',
  start: [0, 0, 2],
  killY: -10,
  music: 'mission',
  boxes: [
    // The plaza, and steps up to the first roof.
    plat(0, 6, 0, 12, 16, { kind: 'grass', h: 3 }),
    plat(0, 17, 0.8, 4, 3, { kind: 'stone' }),
    plat(0, 20.5, 1.6, 3.5, 3, { kind: 'stone' }),
    plat(0, 24, 2.4, 3, 3, { kind: 'stone' }),
    // The first roof, with Rug Pulls on it; a gap to double jump.
    plat(0, 33, 2.4, 8, 10, { kind: 'roof', h: 6 }),
    plat(0, 49.5, 3, 9, 12, { kind: 'roof', h: 6 }),
    // A tall stack of crates on it, a golden button on top (double jump).
    plat(-3, 51, 5.6, 1.8, 1.8, { kind: 'crate', h: 2.6 }),
    // Across on the moving platform; the second roof, a checkpoint.
    plat(0, 74, 3, 8, 12, { kind: 'roof', h: 6 }),
    // Stepping stones up.
    plat(2, 83, 3.5, 2.2, 2.2, { kind: 'stone' }),
    plat(-2, 87, 4.0, 2.2, 2.2, { kind: 'stone' }),
    plat(2, 91, 4.5, 2.2, 2.2, { kind: 'stone' }),
    plat(-2, 95, 5.0, 2.2, 2.2, { kind: 'stone' }),
    // The beanbag's platform, the high roof above it, and a ledge off to the side.
    plat(0, 99.5, 5, 6, 5, { kind: 'roof', h: 4 }),
    plat(0, 110, 10, 7, 10, { kind: 'roof', h: 5 }),
    plat(7, 108, 10.4, 2.4, 2.4, { kind: 'stone' }),
    // The long roof down, a ledge hidden under its far end, and the end of the level.
    plat(0, 122, 9, 7, 14, { kind: 'roof', h: 5 }),
    plat(-6.5, 126, 5.5, 3, 4, { kind: 'stone' }),
    plat(0, 136, 8, 10, 10, { kind: 'grass', h: 4 }),
  ],
  movers: [
    mover([[0, 3, 59.5], [0, 3, 66]], 3, 3, { period: 5 }),
  ],
  springs: [[0, 5, 101], [-6.5, 5.5, 126.5]],
  fluff: [
    ...line([0, 0.6, 3], [0, 0.6, 12], 6),
    ...line([0, 1.6, 17], [0, 3.2, 24], 4, 0.4),
    ...line([0, 3, 29], [0, 3, 36], 5),
    ...line([0, 3.4, 39], [0, 3.6, 44], 5, 1.4),
    ...ring(2.5, 3.7, 50, 1.4, 6),
    ...line([0, 3.8, 59.5], [0, 3.8, 66], 4),
    ...line([2, 4.3, 83], [-2, 5.8, 95], 7, 0.8),
    ...line([0, 7, 101], [0, 11, 106], 5),
    ...line([0, 9.6, 117], [0, 9.6, 128], 6),
    ...ring(0, 8.7, 136, 2, 8),
  ],
  buttons: [[-3, 5.7, 51], [7, 10.5, 108], [-6.5, 5.6, 125]],
  rugs: [
    { at: [-2, 2.4, 32], to: [2, 2.4, 35] },
    { at: [2, 3, 46], to: [-2, 3, 46] },
    { at: [0, 9, 118], to: [0, 9, 125] },
    { at: [2, 9, 126], to: [-2, 9, 120] },
  ],
  coins: [],
  fans: [],
  crumbles: [],
  checkpoints: [[0, 3, 72], [0, 10, 108]],
  goal: [0, 8, 138],
  signs: [
    { at: [0, 0, 6], r: 4, text: 'Run with WASD or the arrows. Space jumps.' },
    { at: [0, 2.4, 33], r: 4, text: 'Rug Pulls! Jump on them before they pull the floor out from under you.' },
    { at: [0, 2.4, 37], r: 2.5, text: 'Press jump again in the air to double jump.' },
    { at: [0, 3, 49], r: 3, text: 'A golden button up there. Mr. Buttons lost three in every world.' },
    { at: [0, 5, 99], r: 2.5, text: 'Land on the beanbag to bounce. Hold jump to go higher.' },
    { at: [0, 10, 112], r: 3, text: 'In the air, Shift (or K) ground-pounds. It flattens anything.' },
  ],
  deco: { trees: [[-4.5, 0, 0], [4.5, 0, 0], [-4.5, 0, 11], [4.5, 0, 11], [-3.5, 8, 133], [3.5, 8, 133]], vents: [[3, 2.4, 30], [-3, 3, 46], [3, 3, 77], [-2.5, 9, 116]], lamps: [[-5, 0, 6], [5, 0, 6]] },
  mood: mood({
    name: 'Mission morning',
    hemi: ['#dcecff', '#6a7a48', 1.3], key: ['#fff2d8', 1.45],
    sky: { sky: ['#2a62c4', '#3d7fd6', '#6ea4e2', '#a9cbec', '#f2efe6'], horizon: 'city', skyline: '#8aa0b8', glow: '#fff0d0' },
    room: { colors: ['#9cc4ea', '#f4efe6', '#7aa84e', '#e8d0a0'], ceiling: '#6ea4e2' },
  }),
  palette: { ground: '#9ab0c8' },
};
