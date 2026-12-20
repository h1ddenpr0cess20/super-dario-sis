import { serveBakes } from 'madness-engine/models/bake';
import { MODELS } from './cast/index.js';

// Sculpts a model off the main thread, when there is no baked file for it.
serveBakes(MODELS);
