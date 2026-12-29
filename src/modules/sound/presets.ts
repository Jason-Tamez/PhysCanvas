import type { SoundParams } from './schema';
import { SOUND_DEFAULTS } from './schema';

export const SOUND_PRESETS: { id: string; title: string; prompt: string; params: SoundParams }[] = [
  {
    id: 'open-flute',
    title: 'Open practice flute',
    prompt: 'An open pipe 0.65 m long sounds its fundamental in 343 m/s air. Find f and λ.',
    params: { ...SOUND_DEFAULTS, mode: 'pipe', pipe: 'open', n: 1, targetUnknown: 'f' },
  },
  {
    id: 'closed-organ',
    title: 'Closed organ pipe',
    prompt: 'A closed pipe of the same length sounds its first allowed overtone (n = 2 in the closed-pipe series). Find f.',
    params: { ...SOUND_DEFAULTS, mode: 'pipe', pipe: 'closed', n: 2, targetUnknown: 'f' },
  },
  {
    id: 'shop-meter',
    title: 'Shop sound meter',
    prompt: 'A meter reads intensity 1.0×10^−6 W/m². Convert to decibels and estimate the 1/r² falloff at 4 m.',
    params: { ...SOUND_DEFAULTS, mode: 'decibel', I: 1e-6, targetUnknown: 'beta' },
  },
  {
    id: 'yard-siren',
    title: 'Yard siren Doppler',
    prompt: 'A 640 Hz siren approaches a still listener at 28 m/s. Find the observed frequency, then check a 420 m/s craft for a Mach cone.',
    params: { ...SOUND_DEFAULTS, mode: 'doppler', targetUnknown: 'fobs' },
  },
];
