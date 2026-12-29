import type { WaveParams } from './schema';
import { WAVE_DEFAULTS } from './schema';

export const WAVE_PRESETS: { id: string; title: string; prompt: string; params: WaveParams }[] = [
  {
    id: 'shop-string',
    title: 'Shop demonstration string',
    prompt: 'A 48 N string has linear density 0.012 kg/m and is driven at 80 Hz. Find v and λ.',
    params: { ...WAVE_DEFAULTS, mode: 'traveling' },
  },
  {
    id: 'third-harmonic',
    title: 'Third harmonic sketch',
    prompt: 'The same string is 1.20 m long and fixed at both ends. Sketch n = 3 and find f_3.',
    params: { ...WAVE_DEFAULTS, mode: 'standing', n: 3, targetUnknown: 'f' },
  },
  {
    id: 'two-pulse',
    title: 'Two-pulse interference',
    prompt: 'Two traveling ripples of amplitude 2.0 cm and 1.5 cm meet with a 30° phase difference. Find the instantaneous sum.',
    params: { ...WAVE_DEFAULTS, mode: 'superposition' },
  },
  {
    id: 'tuning-beats',
    title: 'Tuning-fork beats',
    prompt: 'Forks at 440 Hz and 444 Hz sound together. Find the beat frequency.',
    params: { ...WAVE_DEFAULTS, mode: 'beats', targetUnknown: 'fbeat' },
  },
];
