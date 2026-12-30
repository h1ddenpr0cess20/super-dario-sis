import { hold } from 'madness-classics/characters/person';

/**
 * How the two of them move in a platformer, on top of the cast's own clips
 * (idle, walk, run, jump, win, hit, cast, ko). The game does the flying, so
 * the jump clip's own lift off the ground is taken back out; the rest is
 * added here:
 *
 * - `jump`, `t` from 0.4 (going up) through 0.56 (the top) to 0.75 (coming down);
 * - `tuck`: curled up tight, for the flip of a double jump and a ground pound's drop;
 * - `pound`: landing a ground pound, crouched low, fists down;
 * - `hug`: arms round something held to the chest (the bear, at last);
 * - `dizzy`: knocked silly, swaying, head lolling (a boss, stomped);
 * - `taunt`: both arms up and waggling.
 *
 * `manic` (SBF) fidgets all the time he stands still: the knee going, the
 * head twitching, never quite still.
 */
export function moves({ manic = false } = {}) {
  return {
    attack: 'hug',
    after(k, { clip, t = 0, time = 0, seed = 0 }) {
      const T = time + seed;
      if (clip === 'jump') {
        k.bone('root').move[1] = 0;
      } else if (clip === 'tuck') {
        k.move('hips', 0, 0.04, 0);
        hold(k, 'spine', 0.55, 0, 0); hold(k, 'chest', 0.25, 0, 0); hold(k, 'head', 0.3, 0, 0);
        for (const [S, m] of [['L', 1], ['R', -1]]) {
          hold(k, `thigh${S}`, -1.9, 0, m * 0.15); hold(k, `shin${S}`, 2.3, 0, 0); hold(k, `foot${S}`, 0.4, 0, 0);
          hold(k, `arm${S}`, -1.2, 0, m * 0.25); hold(k, `fore${S}`, -1.6, 0, 0);
        }
      } else if (clip === 'pound') {
        const low = Math.sin(Math.min(1, t) * Math.PI);
        k.move('hips', 0, -0.11 * low, 0);
        hold(k, 'spine', 0.5 * low, 0, 0); hold(k, 'head', -0.2 * low, 0, 0);
        for (const [S, m] of [['L', 1], ['R', -1]]) {
          hold(k, `thigh${S}`, -1.4 * low, 0, m * 0.25 * low); hold(k, `shin${S}`, 2.0 * low, 0, 0); hold(k, `foot${S}`, -0.6 * low, 0, 0);
          hold(k, `arm${S}`, 0.3 * low, 0, m * 0.6 * low); hold(k, `fore${S}`, -0.2, 0, 0);
        }
      } else if (clip === 'hug') {
        for (const [S, m] of [['L', 1], ['R', -1]]) {
          hold(k, `arm${S}`, -1.0, -m * 0.55, m * 0.15);
          hold(k, `fore${S}`, -1.5, 0, -m * 0.2);
        }
        hold(k, 'head', 0.25, Math.sin(T * 1.2) * 0.15, Math.sin(T * 0.8) * 0.12);
      } else if (clip === 'dizzy') {
        hold(k, 'head', 0.2 + Math.sin(T * 5) * 0.2, Math.sin(T * 2.5) * 0.4, Math.cos(T * 2.5) * 0.3);
        hold(k, 'spine', 0.1, 0, Math.sin(T * 2.5) * 0.15);
        for (const [S, m] of [['L', 1], ['R', -1]]) { hold(k, `arm${S}`, 0.1, 0, m * (0.5 + Math.sin(T * 4 + m) * 0.2)); hold(k, `fore${S}`, -0.1, 0, 0); }
        hold(k, 'thighL', 0, 0, 0.1); hold(k, 'thighR', 0, 0, -0.1);
      } else if (clip === 'taunt') {
        for (const [S, m] of [['L', 1], ['R', -1]]) {
          hold(k, `arm${S}`, -2.7, 0, m * (0.4 + Math.sin(T * 10 + m) * 0.25));
          hold(k, `fore${S}`, -0.4 + Math.sin(T * 12 + m) * 0.4, 0, 0);
        }
        k.move('root', 0, Math.abs(Math.sin(T * 8)) * 0.02, 0);
      }
      if (manic && (clip === 'idle' || clip === 'taunt' || clip === 'cast')) {
        // Never still: the knee bouncing, the head twitching, the eyes darting.
        k.turn('thighL', -Math.abs(Math.sin(T * 22)) * 0.12, 0, 0);
        k.turn('shinL', Math.abs(Math.sin(T * 22)) * 0.2, 0, 0);
        const twitch = Math.sin(T * 31) * Math.sin(T * 7.3);
        k.turn('head', twitch * 0.06, Math.sin(T * 3.7) * Math.sin(T * 11) * 0.3, twitch * 0.05);
      }
    },
  };
}
