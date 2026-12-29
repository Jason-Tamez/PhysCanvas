import { clean, mulberry32 } from '../../core/rng';
import { OSC_DEFAULTS, type OscParams } from './schema';

export function generateOscillation(seed: number): OscParams {
  const rng = mulberry32(seed);
  return { ...OSC_DEFAULTS, mode: 'spring_h', m: clean(rng, [0.25, 0.4, 0.5]), k: clean(rng, [20, 25, 32]) };
}
