import { createAudio } from 'madness-classics/audio';
import { createBand } from 'madness-classics/music/band.rocknroller-iii';

/**
 * The sound, all made on the spot: a sound for every hop, stomp and tuft,
 * and a tune for each world, written for this game and played by the
 * engine's band (the same band Dario Kart races to).
 */

/** The game's own tunes, in the band's terms: a key, a scale, the chords, the drums and a riff ([step, degree, length]). */
const SONGS = {
  // The title: bright and bouncy, a little heroic.
  title: {
    key: 43, scale: 'major', prog: [0, 0, 9, 9, 5, 5, 7, 7], drums: 'drive', rhythm: 'clean', strum: 'pump', bass: 'drive', tone: 'electric',
    riff: [[0, 4, 2], [2, 4, 1], [3, 5, 1], [4, 6, 2], [6, 5, 2], [8, 4, 4], [12, 2, 2], [14, 3, 2], [16, 4, 2], [18, 2, 2], [20, 0, 4], [24, 1, 2], [26, 2, 2], [28, 4, 4]],
    lead: 'square', gain: 0.9,
  },
  // Mission Street: a sunny skip over the rooftops.
  mission: {
    key: 48, scale: 'major', prog: [0, 5, 7, 0, 9, 5, 7, 7], drums: 'stomp', rhythm: 'clean', strum: 'offbeat', bass: 'walk', tone: 'electric',
    riff: [[0, 0, 1], [1, 2, 1], [2, 4, 2], [4, 5, 1], [5, 4, 1], [6, 2, 2], [8, 3, 2], [10, 5, 2], [12, 4, 4], [16, 2, 1], [17, 4, 1], [18, 7, 2], [20, 6, 2], [22, 4, 2], [24, 5, 4], [28, 4, 4]],
    lead: 'square', gain: 0.85,
  },
  // The Server Farm: cool, pulsing, a little tense.
  serverfarm: {
    key: 45, scale: 'minor', prog: [0, 0, 8, 8, 5, 5, 10, 7], drums: 'disco', rhythm: 'drive', strum: 'eighths', bass: 'octave', tone: 'synth', pad: true, arp: true,
    riff: [[0, 0, 2], [2, 2, 2], [4, 4, 1], [5, 3, 1], [6, 2, 2], [8, 4, 2], [10, 6, 2], [12, 5, 4], [16, 7, 2], [18, 6, 1], [19, 5, 1], [20, 4, 4], [24, 2, 2], [26, 3, 2], [28, 1, 4]],
    lead: 'saw', gain: 0.85,
  },
  // The Bahamas: warm and swaying, steel-drum bright.
  penthouse: {
    key: 50, scale: 'major', prog: [0, 0, 5, 7, 0, 9, 5, 7], drums: 'rumba', rhythm: 'nylon', strum: 'bossa', bass: 'bossa', tone: 'upright',
    riff: [[0, 4, 1], [1, 5, 1], [2, 4, 1], [3, 2, 1], [4, 0, 2], [6, 2, 2], [8, 4, 2], [10, 5, 1], [11, 4, 1], [12, 2, 4], [16, 5, 1], [17, 6, 1], [18, 7, 2], [20, 5, 2], [22, 4, 2], [24, 2, 2], [26, 1, 2], [28, 0, 4]],
    lead: 'square', gain: 0.85,
  },
  // SBF: frantic, too fast, too loud, never sleeps.
  boss: {
    key: 40, scale: 'minor', prog: [0, 0, 1, 1, 0, 0, 10, 8], drums: 'metal', rhythm: 'drive', strum: 'chug', bass: 'drive', tone: 'electric', guitars: true,
    riff: [[0, 0, 1], [1, 0, 1], [2, 3, 1], [3, 0, 1], [4, 4, 1], [5, 3, 1], [6, 1, 2], [8, 0, 1], [9, 0, 1], [10, 6, 1], [11, 5, 1], [12, 4, 2], [14, 3, 2], [16, 7, 2], [18, 6, 2], [20, 5, 2], [22, 4, 2], [24, 3, 2], [26, 1, 2], [28, 0, 4]],
    lead: 'saw', gain: 1,
  },
  // The end: Mr. Buttons is home.
  ending: {
    key: 43, scale: 'major', prog: [0, 9, 5, 7, 0, 9, 5, 7], drums: 'half', rhythm: 'clean', strum: 'anthem', bass: 'drive', tone: 'electric', pad: true,
    riff: [[0, 4, 4], [4, 2, 2], [6, 4, 2], [8, 5, 4], [12, 4, 4], [16, 7, 4], [20, 6, 2], [22, 5, 2], [24, 4, 8]],
    lead: 'square', gain: 0.8,
  },
};

const TEMPO = { title: 126, mission: 132, serverfarm: 124, penthouse: 112, boss: 168, ending: 96 };

export function createSound() {
  let band = null, playing = null, fanLoop = null;
  const audio = createAudio({ storageKey: 'super-dario-sis.muted', glue: true, volume: { music: 0.5, sfx: 0.9 } });
  audio.onWake((a) => { band = createBand(a.ctx, a.music, a.noise); });
  const wake = () => audio.wake();
  addEventListener('pointerdown', wake);
  addEventListener('keydown', wake);

  return {
    audio,
    get muted() { return audio.muted; },
    toggleMute: () => audio.toggleMute(),
    music(id) {
      audio.onWake(() => {
        if (playing === id) return;
        playing = id;
        try { band?.start(SONGS[id] ?? SONGS.title, TEMPO[id] ?? 126); } catch (e) { console.warn('music', e); }
      });
    },
    stopMusic() { band?.stop(); playing = null; },
    jump() { audio.tone({ freq: 380, to: 760, length: 0.12, type: 'square', gain: 0.07 }); },
    double() { audio.tone({ freq: 520, to: 1200, length: 0.16, type: 'triangle', gain: 0.1 }); },
    land() { audio.burst({ length: 0.05, freq: 400, gain: 0.08 }); },
    fluff() { audio.tone({ freq: 1320 + Math.random() * 80, length: 0.07, type: 'triangle', gain: 0.07 }); },
    button() { audio.jingle([72, 76, 79, 84, 88], { step: 0.07, type: 'square', gain: 0.12, length: 0.12 }); },
    stomp() {
      audio.tone({ freq: 220, to: 70, length: 0.18, type: 'square', gain: 0.14 });
      audio.burst({ length: 0.08, freq: 900, gain: 0.2 });
    },
    coin() { audio.jingle([88, 91], { step: 0.05, type: 'square', gain: 0.08, length: 0.08 }); },
    hurt() { audio.tone({ freq: 660, to: 160, length: 0.4, type: 'sawtooth', gain: 0.11 }); },
    spring() { audio.tone({ freq: 160, to: 900, length: 0.35, type: 'sine', gain: 0.25 }); },
    pound() {
      audio.tone({ freq: 120, to: 40, length: 0.3, gain: 0.45 });
      audio.burst({ length: 0.22, freq: 260, gain: 0.45 });
    },
    whoosh() { audio.burst({ length: 0.25, type: 'bandpass', freq: 900, q: 0.8, gain: 0.18, sweep: 2400 }); },
    checkpoint() { audio.jingle([79, 84, 91], { step: 0.09, type: 'triangle', gain: 0.12, length: 0.16 }); },
    crumble() { audio.burst({ length: 0.3, type: 'bandpass', freq: 700, gain: 0.25, sweep: 200 }); },
    fall() { audio.tone({ freq: 700, to: 120, length: 0.8, type: 'triangle', gain: 0.12 }); },
    goal() { audio.jingle([72, 76, 79, 84, 79, 84, 88, 91, 96], { step: 0.11, type: 'square', gain: 0.13, length: 0.2 }); },
    throw() { audio.tone({ freq: 900, to: 500, length: 0.15, type: 'triangle', gain: 0.08 }); },
    boom() { audio.burst({ length: 0.3, freq: 500, gain: 0.35 }); audio.tone({ freq: 90, to: 40, length: 0.25, gain: 0.3 }); },
    pill() { audio.jingle([60, 67, 72, 79, 84, 91], { step: 0.04, type: 'sawtooth', gain: 0.08, length: 0.06 }); },
    bossHit() { audio.jingle([84, 79, 72, 67], { step: 0.07, type: 'square', gain: 0.14, length: 0.12 }); audio.burst({ length: 0.2, freq: 1200, gain: 0.3 }); },
    click() { audio.tone({ freq: 660, length: 0.05, type: 'triangle', gain: 0.1 }); },
    /** The fan's hum, while she is in its air. */
    fan(on) {
      if (!audio.ctx) return;
      fanLoop ??= audio.loop({ source: 'noise', filters: [{ type: 'bandpass', freq: 500, q: 1.2 }] });
      fanLoop.set({ gain: on ? 0.08 : 0 });
    },
  };
}
