/**
 * The surfaces, painted on canvases: one for the top of each kind of block
 * and one for its sides, each a tile's worth (they repeat across a block, a
 * tile to a repeat).
 */

let seed = 1;
const rnd = () => ((seed = (seed * 16807) % 2147483647) - 1) / 2147483646;

function canvas(size, paint) {
  const c = document.createElement('canvas');
  c.width = c.height = size;
  const g = c.getContext('2d');
  seed = 7;
  paint(g, size);
  return c;
}

const speckle = (g, n, size, colors, r = [1, 3]) => {
  for (let i = 0; i < n; i++) {
    g.fillStyle = colors[Math.floor(rnd() * colors.length)];
    const s = r[0] + rnd() * (r[1] - r[0]);
    g.fillRect(rnd() * size, rnd() * size, s, s);
  }
};

const PAINTERS = {
  grass: (g, n) => { g.fillStyle = '#6aab44'; g.fillRect(0, 0, n, n); speckle(g, 900, n, ['#5a9a38', '#7cc052', '#88c860', '#4e8a30'], [1, 4]); },
  dirt: (g, n) => { g.fillStyle = '#8a6440'; g.fillRect(0, 0, n, n); speckle(g, 500, n, ['#7a5636', '#9a7450', '#6a4a2e'], [2, 6]); g.fillStyle = '#6aab44'; g.fillRect(0, 0, n, 10); },
  stone: (g, n) => {
    g.fillStyle = '#cfc6b4'; g.fillRect(0, 0, n, n);
    g.strokeStyle = '#a89e8a'; g.lineWidth = 3;
    for (let y = 0; y < n; y += n / 4) { g.beginPath(); g.moveTo(0, y); g.lineTo(n, y); g.stroke(); for (let x = (y / (n / 4)) % 2 ? n / 4 : 0; x < n; x += n / 2) { g.beginPath(); g.moveTo(x, y); g.lineTo(x, y + n / 4); g.stroke(); } }
    speckle(g, 300, n, ['#bdb4a0', '#ddd6c6'], [1, 3]);
  },
  tar: (g, n) => { g.fillStyle = '#8c9096'; g.fillRect(0, 0, n, n); speckle(g, 1200, n, ['#7a7e84', '#9ea2a8', '#6a6e74'], [1, 3]); },
  facade: (g, n) => {
    g.fillStyle = '#e6d8c0'; g.fillRect(0, 0, n, n);
    for (const [x, y] of [[0.12, 0.15], [0.58, 0.15], [0.12, 0.6], [0.58, 0.6]]) {
      g.fillStyle = '#4a6a8a'; g.fillRect(x * n, y * n, 0.3 * n, 0.28 * n);
      g.fillStyle = '#8ab0d0'; g.fillRect(x * n + 4, y * n + 4, 0.3 * n - 8, 0.1 * n);
      g.fillStyle = '#c8b898'; g.fillRect(x * n - 4, (y + 0.28) * n, 0.3 * n + 8, 6);
    }
  },
  crate: (g, n) => {
    g.fillStyle = '#c89a5a'; g.fillRect(0, 0, n, n);
    g.strokeStyle = '#8a6030'; g.lineWidth = 14; g.strokeRect(7, 7, n - 14, n - 14);
    g.lineWidth = 10; g.beginPath(); g.moveTo(10, 10); g.lineTo(n - 10, n - 10); g.stroke();
    speckle(g, 200, n, ['#b88a4a', '#d8aa6a'], [1, 2]);
  },
  floor: (g, n) => {
    g.fillStyle = '#2a3444'; g.fillRect(0, 0, n, n);
    g.strokeStyle = '#4a5a70'; g.lineWidth = 4; g.strokeRect(2, 2, n - 4, n - 4);
    for (let i = 0; i < 16; i++) { g.fillStyle = '#3a4a5e'; g.beginPath(); g.arc(n * (0.2 + 0.2 * (i % 4)), n * (0.2 + 0.2 * Math.floor(i / 4)), 4, 0, 7); g.fill(); }
  },
  metal: (g, n) => { g.fillStyle = '#3a4456'; g.fillRect(0, 0, n, n); for (let y = 0; y < n; y += 16) { g.fillStyle = y % 32 ? '#34404f' : '#424e60'; g.fillRect(0, y, n, 8); } },
  rack: (g, n) => {
    g.fillStyle = '#181e28'; g.fillRect(0, 0, n, n);
    for (let y = 8; y < n; y += 24) {
      g.fillStyle = '#262e3c'; g.fillRect(8, y, n - 16, 18);
      for (let x = 16; x < n - 16; x += 12) { const r = rnd(); g.fillStyle = r < 0.15 ? '#7cff3a' : r < 0.25 ? '#2ad0ff' : r < 0.28 ? '#ff7a3a' : '#2e3848'; g.fillRect(x, y + 6, 6, 6); }
    }
  },
  grate: (g, n) => { g.fillStyle = '#4a5464'; g.fillRect(0, 0, n, n); g.fillStyle = '#1a2028'; for (let x = 6; x < n; x += 16) g.fillRect(x, 6, 8, n - 12); },
  sand: (g, n) => { g.fillStyle = '#f0dca8'; g.fillRect(0, 0, n, n); speckle(g, 1500, n, ['#e4cc94', '#f8e8c0', '#d8bc84'], [1, 3]); },
  sandside: (g, n) => { g.fillStyle = '#d8b880'; g.fillRect(0, 0, n, n); speckle(g, 900, n, ['#c8a870', '#e8cc94'], [2, 5]); g.fillStyle = '#f0dca8'; g.fillRect(0, 0, n, 12); },
  wood: (g, n) => { g.fillStyle = '#a87848'; g.fillRect(0, 0, n, n); for (let x = 0; x < n; x += n / 4) { g.fillStyle = '#7a5430'; g.fillRect(x, 0, 4, n); } speckle(g, 400, n, ['#986838', '#b8885a'], [1, 2]); },
  thatch: (g, n) => { g.fillStyle = '#c8a860'; g.fillRect(0, 0, n, n); g.strokeStyle = '#a88848'; g.lineWidth = 2; for (let i = 0; i < 300; i++) { const x = rnd() * n, y = rnd() * n; g.beginPath(); g.moveTo(x, y); g.lineTo(x + (rnd() - 0.5) * 6, y + 14); g.stroke(); } },
  bamboo: (g, n) => { g.fillStyle = '#c8b070'; g.fillRect(0, 0, n, n); for (let x = 0; x < n; x += 32) { g.fillStyle = '#a89050'; g.fillRect(x, 0, 3, n); for (let y = 20; y < n; y += 60) g.fillRect(x, y + (x % 3) * 8, 32, 3); } },
  marble: (g, n) => {
    g.fillStyle = '#f2eee8'; g.fillRect(0, 0, n, n);
    g.strokeStyle = 'rgba(150,140,160,0.45)'; g.lineWidth = 2;
    for (let i = 0; i < 6; i++) { g.beginPath(); let x = rnd() * n, y = 0; g.moveTo(x, y); while (y < n) { x += (rnd() - 0.5) * 30; y += 20; g.lineTo(x, y); } g.stroke(); }
  },
  deck: (g, n) => { g.fillStyle = '#b07a4a'; g.fillRect(0, 0, n, n); for (let y = 0; y < n; y += n / 6) { g.fillStyle = '#8a5a34'; g.fillRect(0, y, n, 3); } speckle(g, 300, n, ['#a06a3c', '#c08a5a'], [1, 2]); },
  glass: (g, n) => {
    g.fillStyle = '#2a3a5a'; g.fillRect(0, 0, n, n);
    for (let y = 0; y < n; y += n / 4) for (let x = 0; x < n; x += n / 4) { g.fillStyle = rnd() < 0.35 ? '#ffd890' : '#3a5a8a'; g.fillRect(x + 4, y + 4, n / 4 - 8, n / 4 - 8); }
  },
  carpet: (g, n) => {
    g.fillStyle = '#2e4880'; g.fillRect(0, 0, n, n);
    g.fillStyle = '#d0a038'; g.fillRect(0, 0, n, 18); g.fillRect(0, n - 18, n, 18); g.fillRect(0, 0, 18, n); g.fillRect(n - 18, 0, 18, n);
    g.fillStyle = '#a8282a'; for (let i = 1; i < 4; i++) { g.save(); g.translate(n / 2, n / 2); g.rotate(Math.PI / 4); g.fillRect(-i * 14, -i * 14, i * 28, 8); g.restore(); }
    g.strokeStyle = '#a8282a'; g.lineWidth = 8; g.strokeRect(36, 36, n - 72, n - 72);
  },
  mover: (g, n) => { g.fillStyle = '#2ab8a8'; g.fillRect(0, 0, n, n); g.fillStyle = '#f0c040'; for (let x = -n; x < n; x += 40) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x + 20, 0); g.lineTo(x + 20 + n, n); g.lineTo(x + n, n); g.fill(); } g.fillStyle = '#2ab8a8'; g.fillRect(16, 16, n - 32, n - 32); },
  roof3: (g, n) => PAINTERS.deck(g, n),
};

/** Which painting goes on top of each kind and which on its sides, and how shiny each is. */
export const KINDS = {
  grass: { top: 'grass', side: 'dirt', rough: 0.95 },
  stone: { top: 'stone', side: 'stone', rough: 0.85 },
  roof: { top: 'tar', side: 'facade', rough: 0.9 },
  crate: { top: 'crate', side: 'crate', rough: 0.8 },
  floor: { top: 'floor', side: 'metal', rough: 0.45, metal: 0.4 },
  rack: { top: 'metal', side: 'rack', rough: 0.4, metal: 0.3, glow: true },
  grate: { top: 'grate', side: 'metal', rough: 0.5, metal: 0.5 },
  sand: { top: 'sand', side: 'sandside', rough: 1 },
  wood: { top: 'wood', side: 'wood', rough: 0.8 },
  hut: { top: 'thatch', side: 'bamboo', rough: 0.95 },
  marble: { top: 'marble', side: 'marble', rough: 0.25 },
  roof3: { top: 'deck', side: 'glass', rough: 0.6, glow: true },
  carpet: { top: 'carpet', side: 'carpet', rough: 1 },
  mover: { top: 'mover', side: 'mover', rough: 0.5 },
};

const cache = new Map();
export function paint(name) {
  if (!cache.has(name)) cache.set(name, canvas(256, PAINTERS[name]));
  return cache.get(name);
}
