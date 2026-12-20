import { createStatic } from 'madness-engine/models/model';
import { KINDS, paint } from './textures.js';
import { THINGS } from '../cast/things.js';

/**
 * A level stood up in the stage: its blocks (each a box, textured by kind,
 * the texture a tile to a repeat so neighbors line up), the movers and
 * carpets that the game moves, the springs, fans, checkpoints and the goal,
 * the stuffing and the buttons, and a little dressing (trees, palms, roof
 * vents, lamps, the sea). Returns the meshes the game moves and the
 * collision boxes it plays on.
 */

const mats = new Map();
function material(GFX, name, { rough = 0.8, metal = 0, glow = false } = {}) {
  const key = `${name}:${rough}:${metal}:${glow}`;
  if (!mats.has(key)) {
    const tex = new GFX.CanvasTexture(paint(name));
    tex.wrapS = tex.wrapT = GFX.RepeatWrapping;
    tex.colorSpace = GFX.SRGBColorSpace;
    tex.anisotropy = 8;
    const m = new GFX.MeshStandardMaterial({ map: tex, roughness: rough, metalness: metal });
    if (glow) { m.emissiveMap = tex; m.emissive = new GFX.Color('#ffffff'); m.emissiveIntensity = 0.35; }
    mats.set(key, m);
  }
  return mats.get(key);
}

/**
 * A box from (x0, y0, z0) to (x1, y1, z1), its texture coordinates in world
 * tiles (so the paint repeats a tile at a time and lines up from block to
 * block), with the top face its own material group.
 */
function boxGeometry(GFX, b, around = [0, 0, 0]) {
  const w = b.x1 - b.x0, h = b.y1 - b.y0, d = b.z1 - b.z0;
  const g = new GFX.BoxGeometry(w, h, d);
  const pos = g.getAttribute('position'), nor = g.getAttribute('normal'), uv = g.getAttribute('uv');
  const cx = (b.x0 + b.x1) / 2 - around[0], cy = (b.y0 + b.y1) / 2 - around[1], cz = (b.z0 + b.z1) / 2 - around[2];
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i) + cx + around[0], y = pos.getY(i) + cy + around[1], z = pos.getZ(i) + cz + around[2];
    const nx = Math.abs(nor.getX(i)), ny = Math.abs(nor.getY(i));
    // The sides measured down from the top, so a side's painting starts at its top edge.
    if (ny > 0.5) uv.setXY(i, x, z);
    else if (nx > 0.5) uv.setXY(i, z, y - b.y1);
    else uv.setXY(i, x, y - b.y1);
  }
  uv.needsUpdate = true;
  g.translate(cx, cy, cz);
  return g;
}

export function blockMesh(GFX, b, around) {
  const k = KINDS[b.kind] ?? KINDS.stone;
  const side = material(GFX, k.side, { rough: k.rough, metal: k.metal ?? 0, glow: !!k.glow });
  const top = material(GFX, k.top, { rough: k.rough, metal: k.metal ?? 0 });
  // Faces in order: +x, -x, +y, -y, +z, -z.
  const mesh = new GFX.Mesh(boxGeometry(GFX, b, around), [side, side, top, side, side, side]);
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  return mesh;
}

const std = (GFX, color, o = {}) => new GFX.MeshStandardMaterial({ color: new GFX.Color(color), roughness: 0.8, ...o });

function tree(GFX, x, y, z) {
  const g = new GFX.Group();
  const trunk = new GFX.Mesh(new GFX.CylinderGeometry(0.12, 0.18, 1.4, 8), std(GFX, '#7a5030'));
  trunk.position.set(0, 0.7, 0);
  g.add(trunk);
  for (const [dx, dy, dz, r] of [[0, 1.9, 0, 0.9], [0.45, 1.6, 0.2, 0.6], [-0.4, 1.7, -0.25, 0.65], [0.1, 2.4, -0.1, 0.55]]) {
    const leaf = new GFX.Mesh(new GFX.IcosahedronGeometry(r, 1), std(GFX, '#4e9a3a', { flatShading: true }));
    leaf.position.set(dx, dy, dz);
    g.add(leaf);
  }
  g.traverse((o) => { if (o.isMesh) o.castShadow = true; });
  g.position.set(x, y, z);
  return g;
}

function palm(GFX, x, y, z, seed = 0) {
  const g = new GFX.Group();
  const lean = 0.18 + (seed % 3) * 0.06;
  let px = 0, py = 0;
  for (let i = 0; i < 6; i++) {
    const seg = new GFX.Mesh(new GFX.CylinderGeometry(0.11 - i * 0.008, 0.13 - i * 0.008, 0.55, 7), std(GFX, i % 2 ? '#9a7448' : '#8a6438'));
    seg.position.set(px, py + 0.27, 0);
    seg.rotation.z = -lean * (i / 6);
    g.add(seg);
    px += Math.sin(lean * (i / 6)) * 0.55; py += Math.cos(lean * (i / 6)) * 0.52;
  }
  for (let i = 0; i < 7; i++) {
    const a = (i / 7) * Math.PI * 2;
    const frond = new GFX.Mesh(new GFX.ConeGeometry(0.22, 1.5, 4), std(GFX, '#3a8a3a', { flatShading: true }));
    frond.position.set(px + Math.sin(a) * 0.6, py - 0.05, Math.cos(a) * 0.6);
    frond.rotation.set(Math.cos(a) * 1.9, 0, -Math.sin(a) * 1.9);
    frond.scale.set(1, 1, 0.25);
    g.add(frond);
  }
  g.traverse((o) => { if (o.isMesh) o.castShadow = true; });
  g.position.set(x, y, z);
  g.rotation.y = seed * 1.3;
  return g;
}

function vent(GFX, x, y, z) {
  const g = new GFX.Group();
  const box = new GFX.Mesh(new GFX.BoxGeometry(1.2, 0.7, 0.9), std(GFX, '#b8bcc4', { metalness: 0.4, roughness: 0.4 }));
  box.position.y = 0.35;
  const fan = new GFX.Mesh(new GFX.CylinderGeometry(0.3, 0.3, 0.05, 16), std(GFX, '#4a4e56'));
  fan.position.set(0, 0.72, 0);
  g.add(box, fan);
  g.traverse((o) => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; } });
  g.position.set(x, y, z);
  return g;
}

function lamp(GFX, x, y, z) {
  const g = new GFX.Group();
  const pole = new GFX.Mesh(new GFX.CylinderGeometry(0.05, 0.07, 2.6, 8), std(GFX, '#2a2e36', { metalness: 0.6, roughness: 0.4 }));
  pole.position.y = 1.3;
  const bulb = new GFX.Mesh(new GFX.SphereGeometry(0.18, 12, 8), new GFX.MeshStandardMaterial({ color: new GFX.Color('#fff0c8'), emissive: new GFX.Color('#ffd890'), emissiveIntensity: 2 }));
  bulb.position.y = 2.7;
  g.add(pole, bulb);
  g.position.set(x, y, z);
  return g;
}

/** The beanbag: a squashy orange cushion that bounces whoever lands on it. */
function beanbag(GFX) {
  const g = new GFX.Group();
  const bag = new GFX.Mesh(new GFX.SphereGeometry(0.8, 24, 16), new GFX.MeshPhysicalMaterial({ color: new GFX.Color('#e8703a'), roughness: 0.7, sheen: 0.6, sheenColor: new GFX.Color('#ffc090') }));
  bag.scale.set(1, 0.45, 1);
  bag.position.y = 0.3;
  bag.castShadow = true;
  g.add(bag);
  g.userData.bag = bag;
  return g;
}

/** A fan in the floor: a grate with blades turning under it, and wisps of cold air going up. */
function fanMesh(GFX, f) {
  const g = new GFX.Group();
  const cx = (f.x0 + f.x1) / 2, cz = (f.z0 + f.z1) / 2, w = f.x1 - f.x0;
  const rim = new GFX.Mesh(new GFX.CylinderGeometry(w * 0.5, w * 0.5, 0.2, 24), std(GFX, '#3a4456', { metalness: 0.6, roughness: 0.4 }));
  rim.position.set(cx, f.y0 + 0.1, cz);
  const blades = new GFX.Group();
  for (let i = 0; i < 4; i++) {
    const b = new GFX.Mesh(new GFX.BoxGeometry(w * 0.85, 0.04, 0.25), std(GFX, '#c8d0dc', { metalness: 0.7, roughness: 0.3 }));
    b.rotation.y = (i / 4) * Math.PI;
    blades.add(b);
  }
  blades.position.set(cx, f.y0 + 0.25, cz);
  const wisps = [];
  const wmat = new GFX.MeshBasicMaterial({ color: new GFX.Color('#cfefff'), transparent: true, opacity: 0.45 });
  for (let i = 0; i < 14; i++) {
    const s = new GFX.Mesh(new GFX.BoxGeometry(0.04, 0.6, 0.04), wmat);
    s.userData.phase = Math.random();
    s.userData.x = cx + (Math.random() - 0.5) * w * 0.8;
    s.userData.z = cz + (Math.random() - 0.5) * (f.z1 - f.z0) * 0.8;
    wisps.push(s);
    g.add(s);
  }
  g.add(rim, blades);
  return { group: g, blades, wisps, f };
}

function flag(GFX) {
  const g = new GFX.Group();
  const pole = new GFX.Mesh(new GFX.CylinderGeometry(0.04, 0.04, 1.8, 8), std(GFX, '#e8e4dc', { metalness: 0.5, roughness: 0.3 }));
  pole.position.y = 0.9;
  const cloth = new GFX.Mesh(new GFX.BoxGeometry(0.6, 0.38, 0.02), std(GFX, '#8a8e96'));
  cloth.position.set(0.32, 1.55, 0);
  g.add(pole, cloth);
  g.traverse((o) => { if (o.isMesh) o.castShadow = true; });
  g.userData.cloth = cloth;
  return g;
}

/** Where the trail leads at the end of each world: Mr. Buttons (a cardboard stand-in SBF left to taunt her) on a pedestal, in a beam of light. */
function goalMesh(GFX, at) {
  const g = new GFX.Group();
  const base = new GFX.Mesh(new GFX.CylinderGeometry(0.9, 1.05, 0.35, 32), std(GFX, '#f4efe6', { roughness: 0.3 }));
  base.position.y = 0.17;
  const ring = new GFX.Mesh(new GFX.TorusGeometry(0.75, 0.06, 8, 40), new GFX.MeshStandardMaterial({ color: new GFX.Color('#d97757'), emissive: new GFX.Color('#d97757'), emissiveIntensity: 1.6 }));
  ring.rotation.x = Math.PI / 2;
  ring.position.y = 0.4;
  const bear = createStatic(GFX, THINGS.teddy);
  bear.scale.setScalar(THINGS.teddy.scale * 2.2);
  // A beam of warm light up through him.
  const beam = new GFX.Mesh(new GFX.CylinderGeometry(0.55, 0.75, 4, 24, 1, true), new GFX.MeshBasicMaterial({ color: new GFX.Color('#ffc890'), transparent: true, opacity: 0.18, side: GFX.DoubleSide, depthWrite: false }));
  beam.position.y = 2.2;
  g.add(beam);
  const spin = new GFX.Group();
  spin.position.y = 0.6;
  spin.add(bear);
  g.add(base, ring, spin);
  g.position.set(...at);
  return { group: g, spin, ring };
}

/** Stands `level` up in `stage`. */
export function buildWorld(GFX, stage, level) {
  const group = new GFX.Group();
  const boxes = [];
  for (const b of level.boxes) {
    const box = { ...b };
    boxes.push(box);
    group.add(blockMesh(GFX, box));
  }
  // The movers: built round their own middle, so the game moves the mesh and its box together.
  const movers = (level.movers ?? []).map((m) => {
    const [x, y, z] = m.path[0];
    const box = { x0: x - m.w / 2, x1: x + m.w / 2, z0: z - m.d / 2, z1: z + m.d / 2, y0: y - m.h, y1: y, kind: m.kind, vx: 0, vy: 0, vz: 0 };
    const mesh = blockMesh(GFX, { ...box, x0: -m.w / 2, x1: m.w / 2, z0: -m.d / 2, z1: m.d / 2, y0: -m.h, y1: 0 }, [0, 0, 0]);
    group.add(mesh);
    boxes.push(box);
    return { ...m, box, mesh };
  });
  // The carpets that pull away.
  const crumbles = (level.crumbles ?? []).map((c) => {
    const box = { ...c, crumble: true };
    const cx = (c.x0 + c.x1) / 2, cy = c.y1, cz = (c.z0 + c.z1) / 2;
    const mesh = blockMesh(GFX, { ...c, x0: c.x0 - cx, x1: c.x1 - cx, y0: c.y0 - cy, y1: 0, z0: c.z0 - cz, z1: c.z1 - cz }, [0, 0, 0]);
    mesh.position.set(cx, cy, cz);
    group.add(mesh);
    boxes.push(box);
    return { box, mesh, home: [cx, cy, cz], t: -1, gone: 0 };
  });
  const springs = (level.springs ?? []).map(([x, y, z]) => {
    const mesh = beanbag(GFX);
    mesh.position.set(x, y, z);
    group.add(mesh);
    return { x, y, z, mesh, squash: 0 };
  });
  const fans = (level.fans ?? []).map((f) => { const m = fanMesh(GFX, f); group.add(m.group); return m; });
  const checkpoints = (level.checkpoints ?? []).map(([x, y, z]) => {
    const mesh = flag(GFX);
    mesh.position.set(x + 1.6, y, z);
    group.add(mesh);
    return { x, y, z, mesh, on: false };
  });
  const goal = level.goal ? goalMesh(GFX, level.goal) : null;
  if (goal) group.add(goal.group);

  // Stuffing and buttons.
  const fluff = level.fluff.map(([x, y, z], i) => {
    const mesh = createStatic(GFX, THINGS.fluff);
    mesh.position.set(x, y, z);
    mesh.rotation.y = i * 0.7;
    group.add(mesh);
    return { x, y, z, mesh, got: false, i };
  });
  const buttons = level.buttons.map(([x, y, z], i) => {
    const mesh = createStatic(GFX, THINGS.button);
    mesh.position.set(x, y + 0.1, z);
    group.add(mesh);
    return { x, y, z, mesh, got: false, i };
  });

  // The dressing.
  const deco = level.deco ?? {};
  (deco.trees ?? []).forEach(([x, y, z], i) => group.add(deco.palms ? palm(GFX, x, y, z, i) : tree(GFX, x, y, z)));
  (deco.vents ?? []).forEach(([x, y, z]) => group.add(vent(GFX, x, y, z)));
  (deco.lamps ?? []).forEach(([x, y, z]) => group.add(lamp(GFX, x, y, z)));
  if (level.water !== undefined) {
    const sea = new GFX.Mesh(new GFX.PlaneGeometry(900, 900), new GFX.MeshPhysicalMaterial({ color: new GFX.Color('#1ab0b8'), roughness: 0.12, metalness: 0.1, clearcoat: 1, clearcoatRoughness: 0.1 }));
    sea.rotation.x = -Math.PI / 2;
    sea.position.y = level.water;
    sea.receiveShadow = true;
    group.add(sea);
  } else {
    // Far below, a hazy ground, so there is something under the drop.
    const ground = new GFX.Mesh(new GFX.PlaneGeometry(900, 900), std(GFX, level.palette?.ground ?? '#6a7a8a', { roughness: 1 }));
    ground.rotation.x = -Math.PI / 2;
    ground.position.y = (level.killY ?? -10) - 6;
    group.add(ground);
  }
  stage.scene.add(group);
  stage.setMood(level.mood);
  return {
    group, boxes, movers, crumbles, springs, fans, checkpoints, goal, fluff, buttons,
    dispose() { stage.scene.remove(group); },
  };
}
