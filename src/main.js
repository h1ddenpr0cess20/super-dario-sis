/**
 * Super Dario Sis: the game. The title; the story of Mr. Buttons; the map of
 * the three worlds; a world, played; the results; and, after SBF, the end.
 */
import * as GFX from 'madness-engine/gfx';
import { createStage } from 'madness-engine/stage';
import { createInput } from 'madness-engine/input';
import { defineView } from 'madness-engine/view';
import { PAD } from 'madness-engine/gamepad';
import { LEVELS } from './levels/index.js';
import { loadModels } from './loader.js';
import { createSound } from './sound.js';
import { createPlay } from './game/play.js';
import { createShowcase } from './showcase.js';
import { INTRO, ENDING } from './story.js';

const { createView } = defineView({ home: { yaw: Math.PI, pitch: 0.36, zoom: 1 }, limits: { pitch: [0.05, 1.25], zoom: [0.45, 1.9] } });

const host = document.getElementById('game');
const ui = document.getElementById('ui');
const stage = await createStage(host, { label: 'super-dario-sis', view: createView(), lens: { distance: 7.5, fov: 55 }, depth: { far: 900 } });
const sound = createSound();

const el = (html) => { const t = document.createElement('template'); t.innerHTML = html.trim(); return t.content.firstChild; };

// ——————————————————————————————————————————————— loading

const loading = el(`<div id="loading"><div class="logo">Super Dario <span>Sis</span></div><div class="meter"><div></div></div><div class="small">Stuffing Mr. Buttons…</div></div>`);
ui.appendChild(loading);
await loadModels({ onProgress: (k) => { loading.querySelector('.meter div').style.width = `${Math.round(k * 100)}%`; } });

// ——————————————————————————————————————————————— controls

const touchHeld = { jump: false };
const input = createInput(host, {
  presses: {
    Space: ['jump', 'start'], KeyJ: 'jump', KeyK: 'pound', KeyL: 'pound', ShiftLeft: 'pound', ShiftRight: 'pound', ControlLeft: 'pound',
    Enter: 'start', KeyP: 'pause', Escape: 'pause', KeyM: 'mute', KeyC: 'home',
  },
  padPresses: (b) => ({ jump: b(PAD.south), start: b(PAD.south), pound: b(PAD.east) || b(PAD.west) || b(PAD.lt), pause: b(PAD.start), home: b(PAD.rs) }),
  holds: { Space: 'jump', KeyJ: 'jump' },
  padHolds: (b) => ({ jump: b(PAD.south) }),
  anchor() {
    if (!game.play) return null;
    const m = game.play.me;
    const v = new GFX.Vector3(m.x, m.y + 0.5, m.z).project(stage.camera);
    const r = host.getBoundingClientRect();
    return { x: r.left + ((v.x + 1) / 2) * r.width, y: r.top + ((1 - v.y) / 2) * r.height };
  },
});
const held = (name) => input.held(name) || !!touchHeld[name];

// The buttons on the screen, for touch: jump (held for height) and pound.
const touch = el(`<div id="touch"><div class="pads"><button data-k="pound">POUND</button><button data-k="jump">JUMP</button></div></div>`);
ui.appendChild(touch);
for (const b of touch.querySelectorAll('button')) {
  const k = b.dataset.k;
  b.addEventListener('pointerdown', (e) => { e.preventDefault(); e.stopPropagation(); input.press(k); if (k === 'jump') touchHeld.jump = true; b.classList.add('on'); });
  const off = (e) => { e.preventDefault(); if (k === 'jump') touchHeld.jump = false; b.classList.remove('on'); };
  b.addEventListener('pointerup', off); b.addEventListener('pointercancel', off); b.addEventListener('pointerleave', off);
}
addEventListener('touchstart', () => document.body.classList.add('touching'), { once: true, passive: true });

// Menus: arrows, Enter, Escape (and the pad's stick and buttons, read from `input`).
const menuKeys = [];
addEventListener('keydown', (e) => {
  if (game.screen === 'play') return;
  const k = { ArrowUp: 'up', ArrowDown: 'down', ArrowLeft: 'left', ArrowRight: 'right', KeyW: 'up', KeyS: 'down', KeyA: 'left', KeyD: 'right', Enter: 'ok', Space: 'ok', Escape: 'back', Backspace: 'back' }[e.code];
  if (k && !e.repeat) { menuKeys.push(k); e.preventDefault(); }
});
let stickWas = { x: 0, y: 0 };
function menuPresses() {
  const out = menuKeys.splice(0);
  const s = input.stick();
  if (Math.abs(s.x) > 0.6 && Math.abs(stickWas.x) <= 0.6 && !menuKeys.length) out.push(s.x > 0 ? 'right' : 'left');
  if (Math.abs(s.y) > 0.6 && Math.abs(stickWas.y) <= 0.6) out.push(s.y > 0 ? 'up' : 'down');
  stickWas = s;
  for (const p of input.take()) {
    if (p === 'start' && input.pad) out.push('ok');
    if (p === 'back' || (p === 'pause' && input.pad)) out.push('back');
    if (p === 'tap') out.push('tap');
    if (p === 'mute') sound.toggleMute();
  }
  return out;
}

// ——————————————————————————————————————————————— saved progress

const SAVE = 'super-dario-sis.save';
const save = (() => { try { return JSON.parse(localStorage.getItem(SAVE)) ?? {}; } catch { return {}; } })();
save.open ??= 1;
save.buttons ??= {};
const store = () => { try { localStorage.setItem(SAVE, JSON.stringify(save)); } catch { /* private mode */ } };

// ——————————————————————————————————————————————— the screens

const game = { screen: null, play: null, show: null, menu: null, paused: false, level: null };
let screenEl = null;
function show(node) { screenEl?.remove(); screenEl = node; if (node) ui.appendChild(node); }

/** A screen of things to pick: `items` [{ el, on }], `cols` across. */
function focusable(items, { cols = 1, start = 0, back = null } = {}) {
  let i = start;
  const set = (k) => { i = (k + items.length) % items.length; items.forEach((x, j) => x.el.classList.toggle('focus', j === i)); };
  items.forEach((x, j) => { x.el.addEventListener('pointerenter', () => set(j)); x.el.addEventListener('click', () => { sound.click(); x.on(); }); });
  set(start);
  game.menu = (p) => {
    if (p === 'down') set(i + cols); else if (p === 'up') set(i - cols);
    else if (p === 'right') set(i + 1); else if (p === 'left') set(i - 1);
    else if (p === 'ok') { sound.click(); items[i].on(); return; }
    else if (p === 'back') { if (back) { sound.click(); back(); } return; }
    else return;
    sound.click();
  };
}

function useShowcase(scene) {
  if (game.play) { game.play.dispose(); game.play = null; }
  game.show?.dispose();
  game.show = createShowcase(GFX, stage, scene);
}

function title() {
  game.screen = 'title';
  document.body.classList.remove('playing');
  useShowcase('title');
  sound.music('title');
  const node = el(`<div class="screen">
    <div class="logo">Super Dario <span>Sis</span><small>THE DARIO KART SEQUEL</small></div>
    <p class="tag">Somebody took Mr. Buttons. Daniela is getting him back.</p>
    <div class="blink">PRESS ENTER OR TAP</div>
    <p class="small">Run: WASD or arrows · Jump: Space (again in the air to double jump) · Ground pound: Shift or K · Camera: Q / E, or drag · Pause: Esc · Mute: M<br>Gamepad: stick to run, A to jump, B or X to pound, right stick for the camera</p>
    <p class="small"><a href="./cast.html">Meet the cast</a></p>
  </div>`);
  node.addEventListener('click', (e) => { if (e.target.tagName !== 'A') { sound.click(); save.seenIntro ? map() : story(INTRO, map); } });
  show(node);
  game.menu = (p) => { if (p === 'ok') { sound.click(); save.seenIntro ? map() : story(INTRO, map); } };
}

/** The story, a panel at a time, over its scene. */
function story(panels, then) {
  game.screen = 'story';
  let i = -1;
  const node = el(`<div class="story"><div class="panel"></div></div>`);
  const panel = node.querySelector('.panel');
  const next = () => {
    i += 1;
    if (i >= panels.length) { save.seenIntro = true; store(); then(); return; }
    const p = panels[i];
    if (p.scene) useShowcase(p.scene);
    if (p.music) sound.music(p.music);
    panel.className = `panel${p.note ? ' note' : ''}`;
    panel.innerHTML = `${p.text}<small>${i < panels.length - 1 ? 'Enter or tap ▸' : 'Enter or tap to go on ▸'}</small>`;
  };
  node.addEventListener('click', () => { sound.click(); next(); });
  show(node);
  next();
  game.menu = (p) => { if (p === 'ok') { sound.click(); next(); } else if (p === 'back') { save.seenIntro = true; store(); then(); } };
}

function map() {
  game.screen = 'map';
  document.body.classList.remove('playing');
  useShowcase('map');
  sound.music('title');
  const node = el(`<div class="screen"><h2>Follow the stuffing</h2><div class="worlds"></div><p class="hint">Arrows to choose · Enter to play · Esc back</p><p class="small"><a href="#" class="replay">Watch the story again</a></p></div>`);
  const g = node.querySelector('.worlds');
  const colors = ['linear-gradient(90deg,#6ea4e2,#7aa84e)', 'linear-gradient(90deg,#0e1e3a,#2ad0ff)', 'linear-gradient(90deg,#d8506a,#ffd880)'];
  const items = LEVELS.map((L, i) => {
    const open = i < save.open;
    const got = save.buttons[L.id] ?? [false, false, false];
    const card = el(`<div class="card${open ? '' : ' locked'}"><div class="swatch" style="background:${colors[i]}"></div><i>${L.world}</i><b>${open ? L.name : '???'}</b><p>${open ? L.blurb : 'Clear the world before it to follow the trail here.'}</p><div class="got">${got.map((x) => (x ? '●' : '○')).join('')}</div></div>`);
    g.appendChild(card);
    return { el: card, on: () => { if (open) start(i); } };
  });
  node.querySelector('.replay').addEventListener('click', (e) => { e.preventDefault(); e.stopPropagation(); story(INTRO, map); });
  show(node);
  focusable(items, { cols: 3, start: Math.min(save.open, LEVELS.length) - 1, back: title });
}

// ——————————————————————————————————————————————— playing

const hud = (() => {
  const node = el(`<div id="hud" class="hidden"><div class="hearts"></div><div class="fluff"></div><div class="buttons"></div><div class="name"></div></div>`);
  const toastEl = el(`<div class="toast"></div>`), tipEl = el(`<div class="tip"></div>`), sayEl = el(`<div class="say"></div>`), bossEl = el(`<div class="bossbar hidden">SBF<div class="bar"><div></div></div></div>`);
  ui.append(node, toastEl, tipEl, sayEl, bossEl);
  const state = { hearts: 3, fluff: 0, total: 0, buttons: [false, false, false] };
  let toastT = 0, tipT = 0, sayT = 0;
  const paint = () => {
    node.querySelector('.hearts').innerHTML = [0, 1, 2].map((i) => `<span class="${i < state.hearts ? '' : 'lost'}">♥</span>`).join('');
    node.querySelector('.fluff').innerHTML = `☁ ${state.fluff}<span> / ${state.total}</span>`;
    node.querySelector('.buttons').innerHTML = state.buttons.map((b) => `<span class="${b ? '' : 'no'}">●</span>`).join('');
  };
  return {
    show(on, level) {
      node.classList.toggle('hidden', !on);
      if (!on) { bossEl.classList.add('hidden'); sayEl.classList.remove('show'); tipEl.classList.remove('show'); return; }
      const name = node.querySelector('.name');
      name.innerHTML = `${level.name}<small>${level.world.toUpperCase()}</small>`;
      name.style.opacity = 1;
      setTimeout(() => { name.style.opacity = 0; }, 2200);
    },
    set(o) { Object.assign(state, o); paint(); },
    toast(text, t = 1.6) { toastEl.textContent = text; toastEl.classList.add('show'); toastT = t; },
    tip(text, t = 5) { tipEl.textContent = text; tipEl.classList.add('show'); tipT = t; },
    say(who, text, t = 3) { sayEl.innerHTML = `<b>${who}:</b>${text}`; sayEl.classList.add('show'); sayT = t; },
    boss(b) {
      bossEl.classList.toggle('hidden', !b);
      if (b) bossEl.querySelector('.bar div').style.width = `${100 * (1 - b.hits / b.max)}%`;
    },
    tick(dt) {
      if (toastT > 0 && (toastT -= dt) <= 0) toastEl.classList.remove('show');
      if (tipT > 0 && (tipT -= dt) <= 0) tipEl.classList.remove('show');
      if (sayT > 0 && (sayT -= dt) <= 0) sayEl.classList.remove('show');
    },
  };
})();

function start(index) {
  const level = LEVELS[index];
  game.show?.dispose(); game.show = null;
  game.play?.dispose();
  for (const s of level.signs ?? []) s.seen = false;
  game.screen = 'play';
  game.level = index;
  game.paused = false;
  document.body.classList.add('playing');
  show(null);
  sound.music(level.music);
  input.take();
  game.play = createPlay({ GFX, stage, sound, input, level, hud, held, done: (r) => cleared(index, r) });
  hud.show(true, level);
}

function pause() {
  game.paused = true;
  game.screen = 'pause';
  const node = el(`<div class="screen"><h2>Paused</h2><div class="menu"></div></div>`);
  const m = node.querySelector('.menu');
  const items = [
    { label: 'Keep going', on: resume },
    { label: 'Start the world again', on: () => start(game.level) },
    { label: 'Back to the map', on: () => { hud.show(false); map(); } },
    { label: sound.muted ? 'Sound on' : 'Sound off', on: () => { sound.toggleMute(); resume(); } },
  ].map((x) => ({ ...x, el: m.appendChild(el(`<button class="item">${x.label}</button>`)) }));
  show(node);
  focusable(items, { back: resume });
}
function resume() { show(null); game.paused = false; game.screen = 'play'; input.take(); }

function cleared(index, r) {
  const L = LEVELS[index];
  const before = save.buttons[L.id] ?? [false, false, false];
  save.buttons[L.id] = before.map((b, i) => b || r.buttons[i]);
  save.open = Math.max(save.open, Math.min(LEVELS.length, index + 2));
  store();
  hud.show(false);
  document.body.classList.remove('playing');
  if (L.boss) { story(ENDING, () => credits()); return; }
  game.screen = 'clear';
  const fmt = (t) => `${Math.floor(t / 60)}:${String(Math.floor(t % 60)).padStart(2, '0')}`;
  const node = el(`<div class="screen"><h2>${L.name}: cleared!</h2>
    <p class="tag">${L.id === 'mission' ? 'At the end of the trail: a cardboard cutout of Mr. Buttons, and a sticky note. \u201cWrong exchange! Try the server farm. \u2013 SBF\u201d' : 'Another cardboard cutout. Another sticky note. \u201cOK, he\u2019s at my place in the Bahamas. Don\u2019t tell anyone. \u2013 SBF\u201d'}</p>
    <table class="results"><tr><td>Stuffing</td><td>${r.fluff} / ${r.total}</td></tr><tr><td>Golden buttons</td><td>${r.buttons.map((b) => (b ? '●' : '○')).join(' ')}</td></tr><tr><td>Time</td><td>${fmt(r.time)}</td></tr></table>
    <div class="menu"></div></div>`);
  const m = node.querySelector('.menu');
  const items = [
    { label: `On to ${LEVELS[index + 1].name}`, on: () => start(index + 1) },
    { label: 'Play this world again', on: () => start(index) },
    { label: 'Back to the map', on: map },
  ].map((x) => ({ ...x, el: m.appendChild(el(`<button class="item">${x.label}</button>`)) }));
  show(node);
  focusable(items, { back: map });
}

function credits() {
  game.screen = 'credits';
  useShowcase('ending');
  sound.music('ending');
  const total = Object.values(save.buttons).flat().filter(Boolean).length;
  const node = el(`<div class="screen"><div class="logo">The <span>End</span></div>
    <p class="tag">Mr. Buttons is home. Daniela sewed every tuft of stuffing back in herself.</p>
    <p class="tag">Golden buttons found: ${total} of 9${total === 9 ? '. Every single one. Mr. Buttons is extremely well dressed.' : '. The rest are still out there.'}</p>
    <p class="small">Super Dario Sis · built on the Madness Engine · a sequel to Dario Kart<br>A work of parody. All characters are caricatures.</p>
    <div class="menu"></div></div>`);
  const m = node.querySelector('.menu');
  const items = [{ label: 'Back to the map', on: map }, { label: 'Title', on: title }].map((x) => ({ ...x, el: m.appendChild(el(`<button class="item">${x.label}</button>`)) }));
  show(node);
  focusable(items, { back: title });
}

// ——————————————————————————————————————————————— the loop

loading.remove();
title();
stage.run((dt) => {
  dt = Math.min(dt, 0.05);
  hud.tick(dt);
  if (game.screen === 'play' && game.play) {
    const presses = input.take();
    if (presses.includes('pause')) { pause(); return; }
    if (presses.includes('mute')) sound.toggleMute();
    for (const p of presses) if (p !== 'pause' && p !== 'mute') input.press(p);
    game.play.update(dt);
    return;
  }
  for (const p of menuPresses()) game.menu?.(p);
  if (game.paused && game.play) return;
  game.show?.update(dt);
});

globalThis.__sds = { stage, game, start, LEVELS };
