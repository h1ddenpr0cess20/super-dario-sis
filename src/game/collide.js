/**
 * What Daniela stands on and bumps into: boxes, square to the world, some of
 * them moving. She is a box too (a column `r` either side of her middle and
 * `h` tall from her feet), moved a step at a time, up and down first and
 * then across, so she lands on tops, bumps her head on bottoms and slides
 * along sides.
 *
 * A box is { x0, y0, z0, x1, y1, z1 } (and whatever else its owner keeps on
 * it: `kind`, `vx`, `vy`, `vz` if it moves, `oneWay` if it can be jumped up
 * through from below, `off` if it is not there now).
 */

export const overlaps = (b, x, y, z, r, h) =>
  !b.off && x + r > b.x0 && x - r < b.x1 && z + r > b.z0 && z - r < b.z1 && y + h > b.y0 && y < b.y1;

/**
 * Moves the body `p` ({ x, y, z, vx, vy, vz }, feet at y) through `boxes` by
 * its velocity over `dt`. Returns what happened: `ground` (the box it is
 * standing on, or null), `head` (bumped), `wall` (pushed back across).
 */
export function move(p, boxes, dt, { r = 0.22, h = 0.9, step = 0.12 } = {}) {
  const out = { ground: null, head: null, wall: null };
  const near = boxes.filter((b) => !b.off && b.x1 > p.x - r - 2 && b.x0 < p.x + r + 2 && b.z1 > p.z - r - 2 && b.z0 < p.z + r + 2 && b.y1 > p.y - 3 && b.y0 < p.y + h + 3);
  // Up and down.
  const y0 = p.y;
  p.y += p.vy * dt;
  for (const b of near) {
    if (!overlaps(b, p.x, p.y, p.z, r - 0.01, h)) continue;
    const top = b.y1;
    // Landing: the feet were above its top (as it was a moment ago, if it moves) and now are not.
    const was = top - (b.vy ?? 0) * dt;
    if (p.vy <= (b.vy ?? 0) + 0.01 && y0 >= was - 0.06) {
      p.y = top;
      p.vy = Math.max(p.vy, b.vy ?? 0);
      out.ground = b;
    } else if (!b.oneWay && p.vy > 0 && y0 + h <= b.y0 + 0.06) {
      p.y = b.y0 - h;
      p.vy = Math.min(0, b.vy ?? 0);
      out.head = b;
    }
  }
  // Across, one way and then the other: pushed out of the side it came in by,
  // or stepped up onto it if it is only a little higher than the feet.
  for (const axis of ['x', 'z']) {
    const v = axis === 'x' ? p.vx : p.vz;
    p[axis] += v * dt;
    for (const b of near) {
      if (b.oneWay || !overlaps(b, p.x, p.y, p.z, r, h)) continue;
      if (b.y1 - p.y <= step && out.ground !== b) {
        p.y = b.y1; out.ground = b; if (p.vy < 0) p.vy = 0; continue;
      }
      const lo = axis === 'x' ? b.x0 : b.z0, hi = axis === 'x' ? b.x1 : b.z1;
      const mid = (lo + hi) / 2;
      p[axis] = p[axis] < mid ? lo - r : hi + r;
      out.wall = b;
    }
  }
  return out;
}

/** Whether there is ground within `below` of (x, y, z): for the coyote's grace and the shadow. */
export function groundBelow(boxes, x, y, z, r = 0.22, far = 40) {
  let best = null;
  for (const b of boxes) {
    if (b.off || x + r <= b.x0 || x - r >= b.x1 || z + r <= b.z0 || z - r >= b.z1) continue;
    if (b.y1 <= y + 0.05 && b.y1 > y - far && (best === null || b.y1 > best)) best = b.y1;
  }
  return best;
}
