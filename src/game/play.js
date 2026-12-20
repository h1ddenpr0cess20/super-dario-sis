import { createModel } from 'madness-engine/models/model';
import { toGround } from 'madness-engine/view';
import { PEOPLE, detailOf } from '../cast/index.js';
import { THINGS } from '../cast/things.js';
import { buildWorld } from './world.js';
import { groundBelow, move } from './collide.js';
import { rollingCoin } from './coins.js';
import { createBoss } from './boss.js';

/**
 * One world, played: Daniela run, jumped and stomped through `level`, the
 * Rug Pulls and the Memecoins after her, the stuffing and the buttons to
 * pick up, the checkpoints, the fans, the beanbags, the carpets that pull
 * away, and the goal (or, in the last world, SBF).
 *
 * `hud` hears what changed; `done(result)` is called once, when the world
 * is cleared ({ fluff, buttons, time }).
 */

// How she moves, in tiles and seconds.
const RUN = 6.6, ACCEL = 42, AIR = 20, FRICTION = 34;
const GRAVITY = 30, FALL = 24, JUMP = 10.6, DOUBLE = 9.6, CUT = 0.45;
const COYOTE = 0.1, BUFFER = 0.13, SPRING = 17.5, SPRING_HELD = 21;
const POUND_HANG = 0.22, POUND = 26;
const R = 0.24, H = 1.1;
const INVULN = 1.6, HEARTS = 3;

const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
const angleTo = (from, to) => { let d = (to - from) % (Math.PI * 2); if (d > Math.PI) d -= Math.PI * 2; if (d < -Math.PI) d += Math.PI * 2; return d; };

export function createPlay({ GFX, stage, sound, input, level, hud, done, held }) {
  const world = buildWorld(GFX, stage, level);
  const time0 = performance.now();
  let time = 0, finished = false;

  // ———————————————————————————————————————— Daniela

  const model = createModel(GFX, PEOPLE.daniela, { detail: detailOf('daniela') });
  const flip = new GFX.Group();
  flip.position.y = 0.55;
  model.group.position.y = -0.55;
  flip.add(model.group);
  const body = new GFX.Group();
  body.add(flip);
  stage.scene.add(body);
  const shadow = new GFX.Mesh(new GFX.CircleGeometry(0.34, 24), new GFX.MeshBasicMaterial({ color: new GFX.Color('#000000'), transparent: true, opacity: 0.32, depthWrite: false }));
  shadow.rotation.x = -Math.PI / 2;
  stage.scene.add(shadow);

  const [sx, sy, sz] = level.start;
  const me = {
    x: sx, y: sy, z: sz, vx: 0, vy: 0, vz: 0, yaw: 0, want: 0,
    ground: null, coyote: 0, buffer: 0, jumps: 0, cut: false,
    pound: null, poundT: 0, flipT: -1, land: 0, hurt: 0, invuln: 0, knock: 0,
    hearts: HEARTS, fluff: 0, buttons: level.buttons.map(() => false), dead: 0,
    respawn: [sx, sy, sz], clock: 0, pace: 0, gait: 0, win: 0,
  };
  hud.set({ hearts: me.hearts, fluff: 0, buttons: me.buttons, total: level.fluff.length });

  // ———————————————————————————————————————— the minions

  const rugs = (level.rugs ?? []).map((r, i) => {
    const m = createModel(GFX, THINGS.rug);
    m.group.traverse((o) => { if (o.isMesh) o.castShadow = true; });
    stage.scene.add(m.group);
    return { m, a: r.at, b: r.to, t: (i * 0.37) % 1, dir: 1, x: r.at[0], y: r.at[1], z: r.at[2], yaw: 0, dead: -1, chase: false, seed: i * 1.7 };
  });
  const coins = (level.coins ?? []).map((c, i) => {
    const coin = rollingCoin(GFX, { radius: 0.42 });
    stage.scene.add(coin.group);
    return { coin, a: c.at, b: c.to, speed: c.speed ?? 4, t: 0, dir: 1, x: c.at[0], y: c.at[1], z: c.at[2], dead: -1, i };
  });
  const boss = level.boss ? createBoss({ GFX, stage, sound, level, me, hud, hurt: (from) => hurt(from), done: () => win() }) : null;

  // ———————————————————————————————————————— the camera

  stage.view.yaw = stage.view.aim.yaw = Math.PI;
  stage.view.pitch = stage.view.aim.pitch = 0.36;
  stage.view.zoom = stage.view.aim.zoom = 1;
  stage.target.set(me.x, me.y + 1, me.z);

  // ———————————————————————————————————————— what happens to her

  function hurt(from) {
    if (me.invuln > 0 || me.dead > 0 || finished) return;
    me.hearts -= 1;
    me.invuln = INVULN;
    me.hurt = 0.45;
    me.pound = null;
    const dx = me.x - from[0], dz = me.z - from[2], d = Math.hypot(dx, dz) || 1;
    me.vx = (dx / d) * 7; me.vz = (dz / d) * 7; me.vy = 7;
    me.knock = 0.35;
    me.ground = null;
    sound.hurt();
    stage.shake = 0.18;
    input.rumble?.({ strong: 0.6, weak: 0.4, duration: 180 });
    hud.set({ hearts: Math.max(0, me.hearts) });
    if (me.hearts <= 0) die('Out of hearts!');
  }

  function die(why) {
    if (me.dead > 0) return;
    me.dead = 1.6;
    sound.fall();
    hud.toast(why);
  }

  function respawn() {
    const [x, y, z] = me.respawn;
    Object.assign(me, { x, y: y + 0.05, z, vx: 0, vy: 0, vz: 0, pound: null, flipT: -1, invuln: 1.2, dead: 0, hurt: 0 });
    if (me.hearts <= 0) me.hearts = HEARTS;
    hud.set({ hearts: me.hearts });
    stage.target.set(x, y + 1, z);
    boss?.reset();
  }

  function win() {
    if (finished) return;
    finished = true;
    me.win = 0.001;
    sound.goal();
    const got = me.buttons.filter(Boolean).length;
    setTimeout(() => done({ fluff: me.fluff, total: level.fluff.length, buttons: me.buttons, got, time: (performance.now() - time0) / 1000 }), level.boss ? 400 : 2600);
  }

  const bounce = (strong = false) => { me.vy = (strong || held('jump')) ? 12.5 : 9.5; me.jumps = 1; me.pound = null; me.ground = null; me.cut = false; };

  // ———————————————————————————————————————— the step

  function stepMe(dt) {
    const presses = input.take();
    const jumpPress = presses.includes('jump') || presses.includes('start');
    const poundPress = presses.includes('pound');
    if (presses.includes('home')) stage.view.reset();
    if (jumpPress) me.buffer = BUFFER;
    else me.buffer = Math.max(0, me.buffer - dt);
    me.invuln = Math.max(0, me.invuln - dt);
    me.hurt = Math.max(0, me.hurt - dt);
    me.knock = Math.max(0, me.knock - dt);
    me.land = Math.max(0, me.land - dt);

    if (me.dead > 0) {
      me.dead -= dt;
      if (me.dead <= 0) respawn();
      return;
    }
    if (finished) { me.vx = me.vz = 0; me.vy -= GRAVITY * dt; move(me, world.boxes, dt, { r: R, h: H }); return; }

    // The stick, as a push along the ground for the way the camera faces.
    const stick = input.stick();
    const mag = Math.min(1, Math.hypot(stick.x, stick.y));
    const [ax, az] = mag > 0.05 ? toGround(stick, stage.view.yaw) : [0, 0];
    const l = Math.hypot(ax, az) || 1;
    const onGround = !!me.ground;

    if (me.pound) {
      // A ground pound: a moment's hang, curled up, then straight down.
      me.poundT += dt;
      me.vx = me.vz = 0;
      me.vy = me.poundT < POUND_HANG ? 0 : -POUND;
    } else if (me.knock <= 0) {
      const tx = (ax / l) * RUN * mag, tz = (az / l) * RUN * mag;
      const rate = onGround ? (mag > 0.05 ? ACCEL : FRICTION) : AIR;
      const ddx = tx - me.vx, ddz = tz - me.vz, dd = Math.hypot(ddx, ddz);
      const stepV = Math.min(dd, rate * dt);
      if (dd > 1e-6) { me.vx += (ddx / dd) * stepV; me.vz += (ddz / dd) * stepV; }
      if (mag > 0.1) me.want = Math.atan2(ax, az);
    }

    // Jumping: from the ground (or just off it), then once more in the air.
    if (onGround) { me.coyote = COYOTE; me.jumps = 0; } else me.coyote = Math.max(0, me.coyote - dt);
    if (me.buffer > 0 && !me.pound) {
      if (me.coyote > 0) {
        me.vy = JUMP + (me.ground?.vy > 0 ? me.ground.vy : 0); me.jumps = 1; me.coyote = 0; me.buffer = 0; me.cut = false; me.ground = null;
        sound.jump();
      } else if (me.jumps < 2) {
        me.vy = DOUBLE; me.jumps = 2; me.buffer = 0; me.cut = false; me.flipT = 0;
        sound.double();
      }
    }
    // Let go early, come down early.
    if (!held('jump') && me.vy > 0 && !me.cut && me.jumps === 1 && !me.springing) { me.vy *= CUT; me.cut = true; }
    if (poundPress && !onGround && !me.pound) { me.pound = true; me.poundT = 0; me.flipT = -1; sound.whoosh(); }

    // Fans: cold air carries her up.
    let inFan = false;
    for (const f of world.fans) {
      const F = f.f;
      if (me.x > F.x0 && me.x < F.x1 && me.z > F.z0 && me.z < F.z1 && me.y > F.y0 - 1 && me.y < F.y1 + 1.5) {
        inFan = true;
        me.pound = null;
        me.vy = Math.min(me.vy + F.power * dt * (me.y < F.y1 ? 1.6 : 0.6), me.y < F.y1 ? 8 : 4);
        me.jumps = 1;
      }
    }
    sound.fan(inFan);

    // Gravity.
    if (!me.pound) me.vy = Math.max(-FALL, me.vy - GRAVITY * dt);

    // Carried by what she stands on.
    if (me.ground && (me.ground.vx || me.ground.vz)) { me.x += me.ground.vx * dt; me.z += me.ground.vz * dt; }

    const wasAir = !onGround, fallSpeed = -me.vy;
    const hit = move(me, world.boxes, dt, { r: R, h: H });
    me.ground = hit.ground;
    if (hit.ground && wasAir) {
      if (me.pound) {
        me.land = 0.35;
        sound.pound();
        stage.shake = 0.3;
        input.rumble?.({ strong: 0.8, weak: 0.3, duration: 150 });
        poundWave();
        me.pound = null;
      } else if (fallSpeed > 4) { me.land = 0.12; sound.land(); }
      me.springing = false;
      me.flipT = -1;
    }
    if (me.flipT >= 0) { me.flipT += dt / 0.42; if (me.flipT >= 1) me.flipT = -1; }

    // Beanbags.
    for (const s of world.springs) {
      if (Math.hypot(me.x - s.x, me.z - s.z) < 0.85 && me.y <= s.y + 0.65 && me.y >= s.y - 0.1 && me.vy <= 0.5) {
        me.vy = held('jump') || me.pound ? SPRING_HELD : SPRING;
        me.y = s.y + 0.66; me.ground = null; me.pound = null; me.jumps = 1; me.cut = true; me.springing = true; me.flipT = 0;
        s.squash = 1;
        sound.spring();
      }
    }

    // The carpets that pull away.
    for (const c of world.crumbles) {
      if (me.ground === c.box && c.t < 0) { c.t = 0; sound.crumble(); }
    }

    if (me.y < level.killY) { die(level.water !== undefined ? 'Splash!' : 'Whoops!'); me.hearts -= 1; hud.set({ hearts: Math.max(0, me.hearts) }); }
  }

  /** What a ground pound flattens: every minion close by. */
  function poundWave() {
    for (const r of rugs) if (r.dead < 0 && Math.hypot(r.x - me.x, r.z - me.z) < 1.8 && Math.abs(r.y - me.y) < 0.8) squash(r);
    for (const c of coins) if (c.dead < 0 && Math.hypot(c.x - me.x, c.z - me.z) < 1.8 && Math.abs(c.y - me.y) < 0.8) flatten(c);
    boss?.pounded(me);
  }
  const squash = (r) => { r.dead = 0; sound.stomp(); };
  const flatten = (c) => { c.dead = 0; sound.stomp(); sound.coin(); };

  function stepMinions(dt) {
    for (const r of rugs) {
      if (r.dead >= 0) {
        r.dead += dt;
        r.m.group.scale.set(1 + r.dead, Math.max(0.05, 1 - r.dead * 4), 1 + r.dead);
        if (r.dead > 0.6) r.m.group.visible = false;
        continue;
      }
      const dx = me.x - r.x, dz = me.z - r.z, d = Math.hypot(dx, dz);
      const near = d < 4.5 && Math.abs(me.y - r.y) < 1.2 && me.dead <= 0;
      let vx, vz, speed;
      // Inch along its patrol, or after her if she is close (but not off the end of its patrol).
      const [ax, , az] = r.a, [bx, , bz] = r.b;
      const px = bx - ax, pz = bz - az, len = Math.hypot(px, pz) || 1;
      if (near) {
        speed = 2.6;
        vx = dx / (d || 1); vz = dz / (d || 1);
      } else {
        speed = 1.4;
        const tx = r.dir > 0 ? bx : ax, tz = r.dir > 0 ? bz : az;
        const ex = tx - r.x, ez = tz - r.z, e = Math.hypot(ex, ez);
        if (e < 0.2) r.dir *= -1;
        vx = ex / (e || 1); vz = ez / (e || 1);
      }
      // A hump at a time: it moves while it stretches.
      const surge = 0.35 + 0.65 * Math.max(0, Math.cos((time + r.seed) * 6));
      let nx = r.x + vx * speed * surge * dt, nz = r.z + vz * speed * surge * dt;
      // Kept to its patrol line's box, a little either side.
      const t = clamp(((nx - ax) * px + (nz - az) * pz) / (len * len), 0, 1);
      const cx = ax + px * t, cz = az + pz * t, off = Math.hypot(nx - cx, nz - cz);
      if (off > 1.6) { nx = cx + ((nx - cx) / off) * 1.6; nz = cz + ((nz - cz) / off) * 1.6; }
      r.x = nx; r.z = nz;
      r.yaw += angleTo(r.yaw, Math.atan2(vx, vz)) * Math.min(1, dt * 6);
      r.m.group.position.set(r.x, r.y, r.z);
      r.m.group.rotation.y = r.yaw;
      if (Math.hypot(r.x - stage.target.x, r.z - stage.target.z) < 30) r.m.pose({ clip: 'crawl', time: time + r.seed });
      // Stomped, or it pulls her feet out from under her.
      if (me.dead <= 0 && d < 0.75 && me.y < r.y + 0.9 && me.y > r.y - 0.6) {
        if (me.vy < 0 && me.y > r.y + 0.12) { squash(r); bounce(); } else hurt([r.x, r.y, r.z]);
      }
    }
    for (const c of coins) {
      if (c.dead >= 0) {
        c.dead += dt;
        c.coin.group.scale.set(1, Math.max(0.05, 1 - c.dead * 5), 1);
        if (c.dead > 0.5) c.coin.group.visible = false;
        continue;
      }
      const [ax, ay, az] = c.a, [bx, , bz] = c.b, len = Math.hypot(bx - ax, bz - az) || 1;
      c.t += (c.dir * c.speed * dt) / len;
      if (c.t > 1) { c.t = 1; c.dir = -1; } else if (c.t < 0) { c.t = 0; c.dir = 1; }
      const nx = ax + (bx - ax) * c.t, nz = az + (bz - az) * c.t;
      const step = Math.hypot(nx - c.x, nz - c.z);
      c.x = nx; c.z = nz; c.y = ay;
      c.coin.group.position.set(c.x, c.y, c.z);
      c.coin.group.rotation.y = Math.atan2((bx - ax) * c.dir, (bz - az) * c.dir);
      c.coin.roll(step);
      const d = Math.hypot(me.x - c.x, me.z - c.z);
      if (me.dead <= 0 && d < 0.6 && me.y < c.y + 0.95 && me.y > c.y - 0.6) {
        if (me.vy < 0 && me.y > c.y + 0.4) { flatten(c); bounce(); } else hurt([c.x, c.y, c.z]);
      }
    }
  }

  function stepWorld(dt) {
    for (const m of world.movers) {
      // Round and back along its path, eased at the ends.
      const n = m.path.length - 1;
      const u = (((time / m.period + m.phase) % 1) + 1) % 1;
      const s = (1 - Math.cos(u * Math.PI * 2)) / 2 * n;
      const i = Math.min(n - 1, Math.floor(s)), f = s - i;
      const A = m.path[i], B = m.path[i + 1];
      const x = A[0] + (B[0] - A[0]) * f, y = A[1] + (B[1] - A[1]) * f, z = A[2] + (B[2] - A[2]) * f;
      const b = m.box, ox = (b.x0 + b.x1) / 2, oy = b.y1, oz = (b.z0 + b.z1) / 2;
      b.vx = (x - ox) / dt; b.vy = (y - oy) / dt; b.vz = (z - oz) / dt;
      b.x0 = x - m.w / 2; b.x1 = x + m.w / 2; b.z0 = z - m.d / 2; b.z1 = z + m.d / 2; b.y1 = y; b.y0 = y - m.h;
      m.mesh.position.set(x, y, z);
    }
    for (const c of world.crumbles) {
      if (c.t >= 0) {
        c.t += dt;
        const [hx, hy, hz] = c.home;
        if (c.t < 0.55) c.mesh.position.set(hx + Math.sin(c.t * 60) * 0.04, hy, hz);
        else {
          // Yanked away: off the box, and the carpet whipped up and gone.
          c.box.off = true;
          const k = c.t - 0.55;
          c.mesh.position.set(hx, hy - k * k * 18, hz + k * 3);
          c.mesh.rotation.x = -k * 4;
          if (c.t > 3.2) { c.t = -1; c.box.off = false; c.mesh.position.set(hx, hy, hz); c.mesh.rotation.x = 0; }
        }
      }
    }
    for (const s of world.springs) {
      s.squash = Math.max(0, s.squash - dt * 4);
      const k = Math.sin(s.squash * Math.PI) * 0.4;
      s.mesh.userData.bag.scale.set(1 + k * 0.5, 0.45 * (1 - k), 1 + k * 0.5);
    }
    for (const f of world.fans) {
      f.blades.rotation.y += dt * 14;
      for (const w of f.wisps) {
        const u = (time * 0.9 + w.userData.phase) % 1;
        w.position.set(w.userData.x, f.f.y0 + u * (f.f.y1 - f.f.y0 + 1), w.userData.z);
        w.visible = u < 0.95;
      }
    }
    for (const c of world.checkpoints) {
      if (!c.on && Math.hypot(me.x - c.x, me.z - c.z) < 2.2 && Math.abs(me.y - c.y) < 1.5 && me.dead <= 0) {
        c.on = true;
        me.respawn = [c.x, c.y, c.z];
        c.mesh.userData.cloth.material = new GFX.MeshStandardMaterial({ color: new GFX.Color('#d97757'), roughness: 0.8 });
        sound.checkpoint();
        hud.toast('Checkpoint');
      }
      if (c.on) c.mesh.userData.cloth.rotation.y = Math.sin(time * 4) * 0.2;
    }
    if (world.goal) {
      world.goal.spin.rotation.y = time * 1.4;
      world.goal.ring.position.y = 0.4 + Math.sin(time * 2) * 0.1;
      const [gx, gy, gz] = level.goal;
      if (!finished && Math.hypot(me.x - gx, me.z - gz) < 1.3 && Math.abs(me.y - gy) < 2) win();
    }
    // Pick-ups.
    for (const f of world.fluff) {
      if (f.got) continue;
      f.mesh.rotation.y += dt * 1.6;
      f.mesh.position.y = f.y + Math.sin(time * 3 + f.i) * 0.08;
      if (Math.hypot(me.x - f.x, me.z - f.z) < 0.6 && f.y > me.y - 0.4 && f.y < me.y + H + 0.2) {
        f.got = true; f.mesh.visible = false;
        me.fluff += 1;
        sound.fluff();
        if (me.fluff % 25 === 0 && me.hearts < HEARTS) { me.hearts += 1; hud.toast('A heart back!'); }
        hud.set({ fluff: me.fluff, hearts: me.hearts });
      }
    }
    for (const b of world.buttons) {
      if (b.got) continue;
      b.mesh.rotation.y = time * 2.2;
      if (Math.hypot(me.x - b.x, me.z - b.z) < 0.75 && b.y > me.y - 0.5 && b.y < me.y + H + 0.3) {
        b.got = true; b.mesh.visible = false;
        me.buttons[b.i] = true;
        sound.button();
        hud.set({ buttons: me.buttons });
        hud.toast(`Golden button! ${me.buttons.filter(Boolean).length} of 3`);
      }
    }
    // Signs: a tip, the first time she comes near each.
    for (const s of level.signs ?? []) {
      if (s.seen) continue;
      if (Math.hypot(me.x - s.at[0], me.z - s.at[2]) < s.r && Math.abs(me.y - s.at[1]) < 2) { s.seen = true; hud.tip(s.text); }
    }
  }

  // ———————————————————————————————————————— her pose

  function poseMe(dt) {
    me.clock += dt;
    me.yaw += angleTo(me.yaw, me.want) * (1 - Math.exp(-dt * 14));
    body.position.set(me.x, me.y, me.z);
    body.rotation.y = me.yaw;
    flip.rotation.x = me.flipT >= 0 ? me.flipT * Math.PI * 2 : 0;
    body.visible = me.dead > 0 ? false : !(me.invuln > 0 && Math.floor(me.invuln * 14) % 2 === 0);
    const speed = Math.hypot(me.vx, me.vz);
    me.pace += (speed - me.pace) * (1 - Math.exp(-dt * 10));
    let state;
    if (me.win > 0) { me.win += dt; state = level.boss ? { clip: 'hug', time: me.clock } : { clip: 'win', t: Math.min(1, me.win / 0.8), time: me.clock }; }
    else if (me.hurt > 0) state = { clip: 'hit', t: 1 - me.hurt / 0.45, time: me.clock };
    else if (me.land > 0 && me.ground && me.land > 0.12) state = { clip: 'pound', t: 1 - me.land / 0.35, time: me.clock };
    else if (me.pound || me.flipT >= 0) state = { clip: 'tuck', time: me.clock };
    else if (!me.ground) state = { clip: 'jump', t: clamp(0.56 - (me.vy / JUMP) * 0.16, 0.4, 0.74), time: me.clock };
    else if (me.pace < 0.3) state = { clip: 'idle', time: me.clock };
    else if (me.pace < 3.6) { me.gait += dt * me.pace / 1.1; state = { clip: 'walk', time: me.gait, speed: 1 }; }
    else { me.gait += dt * me.pace / 1.1; state = { clip: 'run', time: me.gait * 0.85, speed: 1 }; }
    model.pose(state);
    // Her shadow on whatever is under her.
    const g = groundBelow(world.boxes, me.x, me.y, me.z, 0.05);
    shadow.visible = g !== null && me.dead <= 0;
    if (g !== null) {
      shadow.position.set(me.x, g + 0.02, me.z);
      const k = clamp(1 - (me.y - g) / 8, 0.35, 1);
      shadow.scale.setScalar(k);
      shadow.material.opacity = 0.32 * k;
    }
  }

  function stepCamera(dt) {
    const look = input.view(dt);
    stage.view.turn(look.turn, look.tilt);
    stage.view.zoomBy(look.zoom);
    stage.view.step(dt);
    const k = 1 - Math.exp(-7 * dt), ky = 1 - Math.exp(-(me.ground ? 5 : 2.2) * dt);
    if (me.dead <= 0) {
      stage.target.x += (me.x - stage.target.x) * k;
      stage.target.z += (me.z - stage.target.z) * k;
      stage.target.y += (me.y + 1 - stage.target.y) * ky;
    }
    if (stage.shake > 0.002) stage.shake *= Math.exp(-dt * 7); else stage.shake = 0;
  }

  return {
    me, world,
    update(dt) {
      // In small steps, so nothing falls through a thin platform.
      const n = Math.ceil(dt / (1 / 120));
      for (let i = 0; i < n; i++) {
        const h = dt / n;
        time += h;
        stepWorld(h);
        stepMe(h);
        stepMinions(h);
        boss?.update(h, time);
      }
      poseMe(dt);
      stepCamera(dt);
    },
    dispose() {
      world.dispose();
      stage.scene.remove(body, shadow);
      for (const r of rugs) stage.scene.remove(r.m.group);
      for (const c of coins) stage.scene.remove(c.coin.group);
      boss?.dispose();
      sound.fan(false);
    },
  };
}
