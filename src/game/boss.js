import { createModel, createStatic } from 'madness-engine/models/model';
import { PEOPLE, detailOf } from '../cast/index.js';
import { THINGS } from '../cast/things.js';
import { thrownCoin } from './coins.js';

/**
 * SBF, on the roof. He waits by the pool until Daniela steps onto the roof,
 * then: throws coins at her in arcs (a ring on the floor shows where each
 * will come down), pops a focus pill, and charges at her, faster than is
 * wise, until he trips over his own feet at the edge of the roof. Dizzy, he
 * can be stomped (or ground-pounded). Three times, and he's done, and Mr.
 * Buttons falls out of his cargo shorts. Each time he gets up, he throws
 * more and charges faster.
 */

const LINES = {
  intro: ['gm, Daniela! Your bear is safe with me. He\u2019s backed one-to-one by vibes.', 'Looking for the bear? Sorry, withdrawals are paused.'],
  hit: ['It\u2019s not a rug pull if I call it a liquidity event!', 'Ow! Okay, okay, I\u2019ll pay you back. In tokens.', 'I didn\u2019t sleep for this! I didn\u2019t sleep at all!'],
  pill: ['Hang on. One more focus pill.', 'Focus pill! Let\u2019s gooo!', 'Patch AND a pill. Watch this.'],
  throw: ['Margin call!', 'Have some free money!', 'Airdrop incoming!'],
  down: ['Fine! Take the stupid bear! He was collateral anyway!'],
};
const pick = (list, n) => list[n % list.length];

export function createBoss({ GFX, stage, sound, level, me, hud, hurt, done }) {
  const A = level.boss.arena;
  const [hx, hy, hz] = level.boss.at;
  const model = createModel(GFX, PEOPLE.sbf, { detail: detailOf('sbf') });
  stage.scene.add(model.group);
  const bear = createStatic(GFX, THINGS.teddy);
  bear.visible = false;
  stage.scene.add(bear);

  // The coins he throws, and the rings where they will land.
  const ringMat = new GFX.MeshBasicMaterial({ color: new GFX.Color('#ff5a3a'), transparent: true, opacity: 0.55, depthWrite: false });
  const shots = [];
  const shot = () => {
    let s = shots.find((x) => !x.live);
    if (!s) {
      const coin = thrownCoin(GFX);
      const ring = new GFX.Mesh(new GFX.TorusGeometry(0.6, 0.06, 6, 24), ringMat);
      ring.rotation.x = -Math.PI / 2;
      stage.scene.add(coin.group, ring);
      s = { coin, ring, live: false };
      shots.push(s);
    }
    return s;
  };

  const sbf = { x: hx, y: hy, z: hz, yaw: Math.PI, state: 'wait', t: 0, hits: 0, line: 0, volley: 0, dir: [0, 0], speed: 0, clock: 0, bearT: -1 };
  // For the tests, which watch him.
  globalThis.__boss = sbf;
  const say = (list) => hud.say('SBF', pick(list, sbf.line++), 3.2);
  const to = (state) => { sbf.state = state; sbf.t = 0; };

  function throwAt(spread) {
    const s = shot();
    const tx = Math.min(A.x1 - 0.8, Math.max(A.x0 + 0.8, me.x + me.vx * 0.6 + (Math.random() - 0.5) * spread));
    const tz = Math.min(A.z1 - 0.8, Math.max(A.z0 + 0.8, me.z + me.vz * 0.6 + (Math.random() - 0.5) * spread));
    Object.assign(s, { live: true, t: 0, T: 1.05, from: [sbf.x, sbf.y + 1.3, sbf.z], to: [tx, A.top, tz] });
    s.coin.group.visible = true;
    s.ring.visible = true;
    s.ring.position.set(tx, A.top + 0.03, tz);
    sound.throw();
  }

  function stepShots(dt) {
    for (const s of shots) {
      if (!s.live) continue;
      s.t += dt;
      const u = Math.min(1, s.t / s.T);
      const x = s.from[0] + (s.to[0] - s.from[0]) * u, z = s.from[2] + (s.to[2] - s.from[2]) * u;
      const y = s.from[1] + (s.to[1] - s.from[1]) * u + Math.sin(u * Math.PI) * 4;
      s.coin.group.position.set(x, y, z);
      s.coin.group.rotation.x += dt * 14;
      s.ring.scale.setScalar(1.4 - u * 0.6);
      if (Math.hypot(me.x - x, me.z - z) < 0.5 && y > me.y && y < me.y + 1.2) hurt([x, y, z]);
      if (u >= 1) {
        s.live = false; s.coin.group.visible = false; s.ring.visible = false;
        sound.boom();
        if (Math.hypot(me.x - x, me.z - z) < 0.95 && me.y < A.top + 0.5) hurt([x, y, z]);
      }
    }
  }

  function hit() {
    sbf.hits += 1;
    sound.bossHit();
    stage.shake = 0.3;
    hud.boss({ name: 'SBF', hits: sbf.hits, max: 3 });
    if (sbf.hits >= 3) {
      to('down');
      say(LINES.down);
      sound.stopMusic();
      return;
    }
    to('ouch');
    say(LINES.hit);
  }

  return {
    update(dt, time) {
      sbf.t += dt;
      sbf.clock += dt;
      const dx = me.x - sbf.x, dz = me.z - sbf.z, d = Math.hypot(dx, dz);
      const face = Math.atan2(dx, dz);
      let pose = { clip: 'idle', time: sbf.clock };
      const fury = sbf.hits;
      switch (sbf.state) {
        case 'wait':
          pose = { clip: 'taunt', time: sbf.clock };
          if (me.z > level.boss.trigger && me.y > A.top - 0.5) { to('intro'); sound.music('boss'); hud.boss({ name: 'SBF', hits: 0, max: 3 }); say(LINES.intro); }
          break;
        case 'intro':
          sbf.yaw = face;
          pose = { clip: 'taunt', time: sbf.clock };
          if (sbf.t > 2.8) { to('throw'); sbf.volley = 0; }
          break;
        case 'throw': {
          sbf.yaw = face;
          const every = 0.95 - fury * 0.15;
          pose = { clip: 'cast', t: (sbf.t % every) / every, time: sbf.clock };
          if (sbf.t > every * (sbf.volley + 1)) {
            sbf.volley += 1;
            if (sbf.volley === 1 && fury > 0) say(LINES.throw);
            for (let i = 0; i < 1 + fury; i++) throwAt(1.2 + i * 1.6);
          }
          if (sbf.volley >= 3 + fury) to('pill');
          break;
        }
        case 'pill':
          sbf.yaw = face;
          pose = { clip: 'taunt', time: sbf.clock * 2 };
          if (sbf.t < dt * 1.5) { say(LINES.pill); sound.pill(); }
          if (sbf.t > 1.3) { to('charge'); sbf.dir = [dx / (d || 1), dz / (d || 1)]; sbf.speed = 7.5 + fury * 2; }
          break;
        case 'charge': {
          // Straight at where she was, then bending a little after her, until he runs out of roof.
          const want = [dx / (d || 1), dz / (d || 1)];
          sbf.dir[0] += (want[0] - sbf.dir[0]) * dt * 1.2; sbf.dir[1] += (want[1] - sbf.dir[1]) * dt * 1.2;
          const l = Math.hypot(...sbf.dir) || 1;
          sbf.x += (sbf.dir[0] / l) * sbf.speed * dt; sbf.z += (sbf.dir[1] / l) * sbf.speed * dt;
          sbf.yaw = Math.atan2(sbf.dir[0], sbf.dir[1]);
          pose = { clip: 'run', time: sbf.clock * 1.6, speed: 1 };
          const edge = sbf.x < A.x0 + 1 || sbf.x > A.x1 - 1 || sbf.z < A.z0 + 1 || sbf.z > A.z1 - 1;
          if (edge || sbf.t > 3) {
            sbf.x = Math.min(A.x1 - 1, Math.max(A.x0 + 1, sbf.x)); sbf.z = Math.min(A.z1 - 1, Math.max(A.z0 + 1, sbf.z));
            to('dizzy'); sound.boom(); stage.shake = 0.25;
            hud.toast('He tripped! Stomp him!');
          }
          break;
        }
        case 'dizzy':
          pose = { clip: 'dizzy', time: sbf.clock };
          if (sbf.t > 3.4 - fury * 0.4) { to('throw'); sbf.volley = 0; }
          break;
        case 'ouch':
          pose = { clip: 'hit', t: Math.min(1, sbf.t / 0.6), time: sbf.clock };
          if (sbf.t > 1.4) {
            // Back toward the middle before he starts again.
            to('throw'); sbf.volley = 0;
          }
          sbf.x += (hx - sbf.x) * dt * 1.5; sbf.z += (hz - sbf.z) * dt * 1.5;
          break;
        case 'down':
          pose = { clip: 'ko', t: Math.min(1, sbf.t / 1.2), time: sbf.clock };
          if (sbf.t > 0.8 && sbf.bearT === -1) { sbf.bearT = 0; bear.visible = true; }
          break;
        default: break;
      }
      stepShots(dt);
      // Touching him hurts, unless he's down for the count.
      const vulnerable = sbf.state === 'dizzy';
      const harmless = vulnerable || sbf.state === 'ouch' || sbf.state === 'down' || sbf.state === 'wait';
      if (me.dead <= 0 && d < 0.8 && me.y < sbf.y + 1.5 && me.y > sbf.y - 0.5) {
        if (vulnerable && me.vy < 0 && me.y > sbf.y + 0.7) { hit(); me.vy = 13; me.jumps = 1; me.ground = null; }
        else if (!harmless) hurt([sbf.x, sbf.y, sbf.z]);
      }
      // Mr. Buttons, out of the cargo shorts in an arc, then waiting to be picked up.
      if (sbf.bearT >= 0) {
        sbf.bearT += dt;
        const u = Math.min(1, sbf.bearT / 1.1);
        const bx = sbf.x + 1.4 * u, bz = sbf.z - 1.2 * u;
        bear.position.set(bx, A.top + Math.sin(u * Math.PI) * 2.4 + (u >= 1 ? Math.abs(Math.sin(time * 3)) * 0.06 : 0), bz);
        bear.rotation.y = u < 1 ? sbf.bearT * 8 : face + Math.PI;
        if (u >= 1 && Math.hypot(me.x - bx, me.z - bz) < 1 && me.dead <= 0) {
          sbf.bearT = -2;
          bear.visible = false;
          hud.boss(null);
          done();
        }
      }
      model.group.position.set(sbf.x, sbf.y, sbf.z);
      model.group.rotation.y = sbf.yaw;
      model.pose(pose);
    },
    pounded(p) {
      if (sbf.state === 'dizzy' && Math.hypot(p.x - sbf.x, p.z - sbf.z) < 1.9) hit();
    },
    reset() {
      for (const s of shots) { s.live = false; s.coin.group.visible = false; s.ring.visible = false; }
      if (sbf.state !== 'down' && sbf.state !== 'wait') { Object.assign(sbf, { x: hx, z: hz }); to('wait'); hud.boss(null); }
    },
    get hits() { return sbf.hits; },
    dispose() {
      stage.scene.remove(model.group, bear);
      for (const s of shots) stage.scene.remove(s.coin.group, s.ring);
    },
  };
}
