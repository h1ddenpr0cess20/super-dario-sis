import { paintSky } from 'madness-classics/textures/skies/horizons';
import { paintRoom } from 'madness-classics/textures/rooms/venue';

/**
 * The pieces a level is written in. Everything is in tiles, y up, and a
 * level runs mostly along +z (the camera starts behind Daniela, looking
 * that way).
 *
 * A platform is given by its top: `plat(x, z, top, w, d)` is a block `w`
 * wide (x) and `d` deep (z) centered on (x, z), its top at `top` and as
 * deep as `h` (default: down to well below, so it reads as a pillar).
 */

export const plat = (x, z, top, w, d, { h = 2, kind = null, ...o } = {}) => ({ x0: x - w / 2, x1: x + w / 2, z0: z - d / 2, z1: z + d / 2, y0: top - h, y1: top, kind, ...o });

/** A platform that moves to and fro along `path` ([[x, top, z], ...]), round and back, once every `period` seconds. */
export const mover = (path, w, d, { period = 4, phase = 0, h = 0.5, kind = 'mover', ...o } = {}) => ({ path, w, d, h, period, phase, kind, ...o });

/** Tufts of stuffing in a line from a to b ([x, y, z]), `n` of them, lifted to `arc` at the middle. */
export function line(a, b, n, arc = 0) {
  const out = [];
  for (let i = 0; i < n; i++) {
    const t = n === 1 ? 0.5 : i / (n - 1);
    out.push([a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t + Math.sin(t * Math.PI) * arc, a[2] + (b[2] - a[2]) * t]);
  }
  return out;
}

/** Tufts in a ring of `n` round (x, y, z), radius `r`. */
export function ring(x, y, z, r, n) {
  return Array.from({ length: n }, (_, i) => [x + Math.sin((i / n) * Math.PI * 2) * r, y, z + Math.cos((i / n) * Math.PI * 2) * r]);
}

/**
 * A mood in the shape `stage.setMood` takes: hemisphere and key light, the
 * sky (madness-engine's horizons) and the room the shiny things reflect.
 */
export const mood = ({ name, hemi, key, sky, room }) => {
  const m = { name, light: { hemisphere: { sky: hemi[0], ground: hemi[1], intensity: hemi[2] }, key: { color: key[0], intensity: key[1] } }, sky, room, film: null };
  m.paintSky = () => paintSky(m.sky);
  m.paintRoom = () => paintRoom(m.room);
  return m;
};
