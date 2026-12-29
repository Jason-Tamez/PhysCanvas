import { clean, mulberry32 } from '../../core/rng';
import { SOUND_DEFAULTS, type SoundParams } from './schema';

export function generateSound(seed: number): SoundParams {
  const rng = mulberry32(seed);
  return { ...SOUND_DEFAULTS, mode: 'doppler', fSource: clean(rng, [440, 512, 640]), vSource: clean(rng, [15, 20, 28]) };
}
