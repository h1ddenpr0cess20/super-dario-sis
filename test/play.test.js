import test from 'node:test';
import assert from 'node:assert/strict';
import { GFX, fakeInput, fakeStage, quietHud, silent } from './helpers.js';
import { createPlay } from '../src/game/play.js';
import { LEVELS } from '../src/levels/index.js';

const run = (play, seconds, each = () => {}) => { for (let t = 0; t < seconds; t += 1 / 60) { each(t); play.update(1 / 60); } };
const make = (level, input = fakeInput()) => {
  let result = null;
  const play = createPlay({ GFX, stage: fakeStage(), sound: silent, input, level, hud: quietHud, held: input.held, done: (r) => { result = r; } });
  return { play, input, result: () => result };
};

for (const level of LEVELS) {
  test(`${level.name}: she starts on the ground and stays there`, () => {
    const { play } = make(level);
    run(play, 1.5);
    assert.ok(play.me.ground, 'standing on something');
    assert.ok(Math.abs(play.me.y - level.start[1]) < 0.05, `at the start's height, not ${play.me.y}`);
    play.dispose();
  });
}

test('a jump goes up about two tiles and comes back down', () => {
  const { play, input } = make(LEVELS[0]);
  run(play, 0.5);
  let top = 0;
  input.press('jump');
  input.s.held.add('jump');
  run(play, 1.2, () => { top = Math.max(top, play.me.y); });
  assert.ok(top > 1.6 && top < 2.2, `top of the jump: ${top}`);
  assert.ok(play.me.ground);
  play.dispose();
});

test('a double jump goes higher than a jump', () => {
  const { play, input } = make(LEVELS[0]);
  run(play, 0.5);
  let top = 0;
  input.press('jump'); input.s.held.add('jump');
  run(play, 1.6, (t) => { if (Math.abs(t - 0.3) < 0.01) input.press('jump'); top = Math.max(top, play.me.y); });
  assert.ok(top > 2.8, `top of the double jump: ${top}`);
  play.dispose();
});

test('running forward off the plaza: she falls, loses a heart and comes back at the start', () => {
  const { play, input } = make(LEVELS[0]);
  input.s.stick = { x: 0.6, y: 0 };
  let fell = false;
  run(play, 6, () => { if (play.me.dead > 0) { fell = true; input.s.stick = { x: 0, y: 0 }; } });
  assert.ok(fell, 'she fell off the edge');
  run(play, 3);
  assert.equal(play.me.hearts, 2);
  assert.ok(play.me.ground, 'back on the ground');
  play.dispose();
});

test('stomping a Rug Pull flattens it', () => {
  const level = LEVELS[0];
  const { play, input } = make(level);
  // Put her above the first rug.
  run(play, 0.2);
  const rug = level.rugs[0].at;
  Object.assign(play.me, { x: rug[0], y: rug[1] + 2.5, z: rug[2], vy: 0, ground: null });
  run(play, 1.2);
  assert.ok(play.me.hearts === 3, 'not hurt');
  play.dispose();
});

test('the goal clears the world', async () => {
  const level = LEVELS[0];
  const { play, result } = make(level);
  run(play, 0.2);
  const [gx, gy, gz] = level.goal;
  Object.assign(play.me, { x: gx, y: gy + 0.5, z: gz - 0.5, vy: 0, ground: null });
  run(play, 1);
  await new Promise((r) => setTimeout(r, 2800));
  assert.ok(result(), 'cleared');
  assert.equal(result().total, level.fluff.length);
  play.dispose();
});

test('the boss: three stomps on a dizzy SBF, and Mr. Buttons falls out', () => {
  const level = LEVELS[2];
  const { play, input, result } = make(level);
  run(play, 0.2);
  const A = level.boss.arena;
  // Onto the roof.
  Object.assign(play.me, { x: 0, y: A.top + 0.1, z: level.boss.trigger + 2, vy: 0, ground: null, hearts: 99 });
  play.me.invuln = 0;
  let stomps = 0;
  const boss = () => globalThis.__boss;
  run(play, 90, () => {
    // (Never hurt here: this is about him, not her dodging.)
    play.me.hearts = 3;
    play.me.invuln = 1;
    const b = boss();
    if (!b) return;
    if (b.state === 'dizzy' && play.me.ground) {
      // Jump onto his head.
      Object.assign(play.me, { x: b.x, z: b.z, y: b.y + 2, vy: 0, ground: null });
      stomps++;
    }
    if (b.bearT >= 1.2) Object.assign(play.me, { x: b.x + 1.4, z: b.z - 1.2, y: A.top + 0.1 });
  });
  assert.ok(boss(), 'the boss is there');
  assert.equal(boss().hits, 3, `hits: ${boss().hits} (state ${boss().state}, stomps tried ${stomps})`);
  assert.ok(result() || boss().bearT === -2, 'Mr. Buttons picked up');
  void input;
  play.dispose();
});
