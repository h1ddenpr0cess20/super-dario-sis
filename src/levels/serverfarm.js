import { line, mood, mover, plat, ring } from './kit.js';

/**
 * World 2: The Server Farm. The trail leads into a datacenter at night: aisles
 * of humming racks, cold air blowing up through the floor grates, lifts and
 * shuttles moving between the rows, and the first Memecoins, rolling up and
 * down the aisles at anyone in the way.
 */
export const serverfarm = {
  id: 'serverfarm',
  name: 'The Server Farm',
  world: 'World 2',
  blurb: 'Stuffing in the cooling vents. Somebody came through here in a hurry.',
  start: [0, 0, 2],
  killY: -10,
  music: 'serverfarm',
  boxes: [
    plat(0, 5, 0, 10, 14, { kind: 'floor', h: 2 }),
    // The aisle: a floor between two walls of racks.
    plat(0, 24, 0, 6, 24, { kind: 'floor', h: 2 }),
    plat(-4, 24, 3.2, 2, 24, { kind: 'rack', h: 4 }),
    plat(4, 24, 3.2, 2, 24, { kind: 'rack', h: 4 }),
    // Below the first fan; the landing above it.
    plat(0, 40, -2, 4, 4, { kind: 'grate', h: 1 }),
    plat(0, 46.5, 5, 6, 7, { kind: 'floor', h: 1.5 }),
    // The top of the lift; a rack beside it with a button.
    plat(0, 60, 11, 7, 8, { kind: 'floor', h: 1.5 }),
    plat(4.8, 61, 13.6, 1.8, 1.8, { kind: 'rack', h: 4 }),
    // After the shuttles: a checkpoint.
    plat(0, 87, 11, 8, 10, { kind: 'floor', h: 1.5 }),
    // Hopping along the rack tops.
    plat(0, 95, 10, 2, 2, { kind: 'rack', h: 6 }),
    plat(0, 98.5, 9.2, 2, 2, { kind: 'rack', h: 6 }),
    plat(0, 102, 10.5, 2, 2, { kind: 'rack', h: 6 }),
    plat(0, 105.5, 9.5, 2, 2, { kind: 'rack', h: 6 }),
    plat(0, 109, 10, 2, 2, { kind: 'rack', h: 6 }),
    plat(4, 102, 11.5, 2, 2, { kind: 'rack', h: 6 }),
    plat(7.2, 102, 12.6, 2, 2, { kind: 'rack', h: 6 }),
    // The big hall.
    plat(0, 126, 8, 14, 28, { kind: 'floor', h: 2 }),
    plat(-6, 130, 10.6, 2, 2, { kind: 'rack', h: 2.6 }),
    plat(5.5, 118, 9.6, 1.6, 6, { kind: 'rack', h: 1.6 }),
    plat(-5.5, 118, 9.6, 1.6, 6, { kind: 'rack', h: 1.6 }),
    // The last fan, and the way out at the top.
    plat(0, 150, 14, 8, 10, { kind: 'floor', h: 1.5 }),
  ],
  movers: [
    mover([[0, 5, 53], [0, 11, 53]], 3, 3, { period: 6 }),
    mover([[-4, 11, 67], [4, 11, 67]], 3, 3, { period: 4 }),
    mover([[4, 11, 72.5], [-4, 11, 72.5]], 3, 3, { period: 4 }),
    mover([[-4, 11, 78], [4, 11, 78]], 3, 3, { period: 4, phase: 0.5 }),
  ],
  fans: [
    { x0: -1.5, x1: 1.5, z0: 38.5, z1: 41.5, y0: -2, y1: 8, power: 34 },
    { x0: -1.5, x1: 1.5, z0: 140.5, z1: 143.5, y0: 0, y1: 17, power: 34 },
  ],
  springs: [],
  crumbles: [],
  fluff: [
    ...line([0, 0.6, 3], [0, 0.6, 10], 4),
    ...line([-1.5, 0.6, 14], [-1.5, 0.6, 34], 8),
    ...line([1.5, 0.6, 14], [1.5, 0.6, 34], 8),
    ...line([0, 1, 40], [0, 6, 40], 5),
    ...ring(0, 5.7, 47, 1.5, 6),
    ...line([0, 6, 53], [0, 11, 53], 4),
    ...line([-3, 11.8, 67], [3, 11.8, 78], 6),
    ...line([0, 10.8, 95], [0, 10.8, 109], 8, 1),
    ...ring(0, 8.7, 126, 3, 10),
    ...line([0, 9, 142], [0, 15, 142], 5),
  ],
  buttons: [[4.8, 13.7, 61], [7.2, 12.7, 102], [-6, 10.7, 130]],
  rugs: [
    { at: [-3, 8, 128], to: [3, 8, 134] },
    { at: [2, 11, 89], to: [-2, 11, 85] },
  ],
  coins: [
    { at: [0, 0, 14], to: [0, 0, 35], speed: 4 },
    { at: [0, 0, 35], to: [0, 0, 14], speed: 5 },
    { at: [-6, 8, 122], to: [6, 8, 122], speed: 5 },
    { at: [6, 8, 132], to: [-6, 8, 132], speed: 6 },
    { at: [0, 8, 113], to: [0, 8, 138], speed: 4 },
  ],
  checkpoints: [[0, 11, 86], [0, 8, 115]],
  goal: [0, 14, 152],
  signs: [
    { at: [0, 0, 13], r: 3, text: 'Memecoins roll right at you. Hop over them, or stomp them flat.' },
    { at: [0, 0, 36], r: 2.5, text: 'Cold air from the fan below will carry you up.' },
    { at: [0, 11, 63], r: 3, text: 'Ride the shuttles across. Mind the gaps.' },
  ],
  deco: { trees: [], vents: [], lamps: [[-4.5, 0, 2], [4.5, 0, 2], [-6.5, 8, 116], [6.5, 8, 136]], cables: true },
  mood: mood({
    name: 'Datacenter night',
    hemi: ['#a8c8ff', '#1a2030', 1.0], key: ['#c8dcff', 0.9],
    sky: { sky: ['#02040a', '#060a18', '#0a1428', '#0e1e3a', '#16284a'], stars: true, skyline: '#06080e', horizon: 'powerplant', glow: '#2ad0ff' },
    room: { colors: ['#2ad0ff', '#1a3a6a', '#7cff3a'], ceiling: '#0a1428', strips: true },
  }),
  palette: { ground: '#1a2a3a' },
};
