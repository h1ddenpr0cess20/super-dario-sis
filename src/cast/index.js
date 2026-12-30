import { person } from 'madness-classics/characters/person';
import daniela from './daniela.js';
import sbf from './sbf.js';
import { moves } from './moves.js';
import { THINGS } from './things.js';

/** The two people, made to platform: built with the moves of moves.js. */
export const PEOPLE = {
  daniela: person({ ...daniela, style: moves({ bounce: 1 }) }),
  sbf: person({ ...sbf, style: moves({ bounce: 1.3, manic: true }) }),
};

/** Every model the game bakes, by name. */
export const MODELS = { ...PEOPLE, ...THINGS };

/** The detail the people are baked at: they are the only ones seen close. */
export const DETAIL = { daniela: 0.75, sbf: 0.75 };
export const detailOf = (name) => DETAIL[name] ?? 1;
