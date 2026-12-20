import test from 'node:test';
import assert from 'node:assert/strict';
import { LEVELS } from '../src/levels/index.js';

/** Every surface she can stand on: the blocks, the carpets, and each mover at every point of its path. */
function surfaces(level) {
  const out = [...level.boxes, ...(level.crumbles ?? [])];
  for (const m of level.movers ?? []) {
    for (let i = 0; i < m.path.length - 1; i++) {
      for (let t = 0; t <= 1; t += 0.25) {
        const [ax, ay, az] = m.path[i], [bx, by, bz] = m.path[i + 1];
        const x = ax + (bx - ax) * t, y = ay + (by - ay) * t, z = az + (bz - az) * t;
        out.push({ x0: x - m.w / 2, x1: x + m.w / 2, z0: z - m.d / 2, z1: z + m.d / 2, y1: y });
      }
    }
  }
  return out;
}
const reach = (b, x, z) => Math.hypot(Math.max(b.x0 - x, 0, x - b.x1), Math.max(b.z0 - z, 0, z - b.z1));
/** Whether (x, y, z) is on top of some surface (within `slack` of it). */
const onTop = (S, [x, y, z], slack = 0.15) => S.some((b) => reach(b, x, z) < 0.01 && Math.abs(b.y1 - y) <= slack);
/** Whether something at (x, y, z) can be got: within a double jump above, and a short jump across, from a surface. */
const gettable = (S, [x, y, z], fans, springs) => S.some((b) => reach(b, x, z) < 3.2 && y - b.y1 < 3.2 && y - b.y1 > -4)
  || fans.some((f) => x > f.x0 - 1 && x < f.x1 + 1 && z > f.z0 - 1 && z < f.z1 + 1)
  || springs.some(([sx, sy, sz]) => Math.hypot(x - sx, z - sz) < 5 && y - sy < 7.5 && y > sy);

/** The gap across the ground between two surfaces' tops (0 if they overlap). */
const gap = (a, b) => Math.hypot(Math.max(0, b.x0 - a.x1, a.x0 - b.x1), Math.max(0, b.z0 - a.z1, a.z0 - b.z1));
/**
 * Whether she can get from surface a to surface b: a run and a double jump
 * reaches about seven tiles across on the level, less the higher it goes, up
 * to a little over three tiles up; a beanbag on a throws her about seven up;
 * a fan near a carries her to anything near its top.
 */
function hop(a, b, level) {
  const rise = b.y1 - a.y1, g = gap(a, b);
  if (rise <= 3.1 && g <= 6.5 - Math.max(0, rise) * 0.9) return true;
  const bag = (level.springs ?? []).some(([x, y, z]) => reach(a, x, z) < 0.01 && Math.abs(a.y1 - y) < 0.2);
  if (bag && rise <= 7 && g <= 5) return true;
  return (level.fans ?? []).some((f) => {
    const foot = { x0: f.x0, x1: f.x1, z0: f.z0, z1: f.z1 };
    return gap(a, foot) < 3 && a.y1 >= f.y0 - 0.5 && a.y1 < f.y1 && gap(b, foot) < 4 && b.y1 <= f.y1 + 3 && b.y1 > a.y1;
  });
}
function reachable(level, S) {
  const start = S.findIndex((b) => reach(b, level.start[0], level.start[2]) < 0.01 && Math.abs(b.y1 - level.start[1]) < 0.2);
  const seen = new Set([start]), todo = [start];
  while (todo.length) {
    const i = todo.pop();
    S.forEach((b, j) => { if (!seen.has(j) && hop(S[i], b, level)) { seen.add(j); todo.push(j); } });
  }
  return [...seen].map((i) => S[i]);
}

for (const level of LEVELS) {
  const S = surfaces(level), fans = level.fans ?? [];
  test(`${level.name}: the start, checkpoints, springs and goal stand on something`, () => {
    assert.ok(onTop(S, level.start), 'start');
    for (const c of level.checkpoints) assert.ok(onTop(S, c), `checkpoint ${c}`);
    for (const s of level.springs ?? []) assert.ok(onTop(S, s), `spring ${s}`);
    if (level.goal) assert.ok(onTop(S, level.goal), 'goal');
    if (level.boss) assert.ok(onTop(S, level.boss.at), 'boss');
  });
  test(`${level.name}: every tuft and button can be got`, () => {
    for (const f of level.fluff) assert.ok(gettable(S, f, fans, level.springs ?? []), `tuft at ${f.map((v) => v.toFixed(1))}`);
    for (const b of level.buttons) assert.ok(gettable(S, b, fans, level.springs ?? []), `button at ${b}`);
    assert.equal(level.buttons.length, 3);
  });
  test(`${level.name}: minions patrol on the ground`, () => {
    for (const r of level.rugs ?? []) { assert.ok(onTop(S, r.at), `rug from ${r.at}`); assert.ok(onTop(S, r.to), `rug to ${r.to}`); }
    for (const c of level.coins ?? []) { assert.ok(onTop(S, c.at), `coin from ${c.at}`); assert.ok(onTop(S, c.to), `coin to ${c.to}`); }
  });
  test(`${level.name}: the way through can be jumped, start to finish, buttons included`, () => {
    const got = reachable(level, S);
    const end = level.goal ?? level.boss.at;
    assert.ok(onTop(got, end), 'the end of the world can be reached');
    for (const c of level.checkpoints) assert.ok(onTop(got, c), `checkpoint ${c}`);
    for (const b of level.buttons) assert.ok(gettable(got, b, fans, level.springs ?? []), `button at ${b}`);
  });
}
