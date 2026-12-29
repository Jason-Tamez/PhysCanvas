import { clean, mulberry32 } from '../../core/rng';
import { PULLEY_DEFAULTS, type PulleyParams } from './schema';

export function generatePulley(seed: number): PulleyParams {
  const rng = mulberry32(seed);
  return {
    ...PULLEY_DEFAULTS,
    mode: 'atwood',
    m1: clean(rng, [1.5, 2, 2.5, 3]),
    m2: clean(rng, [3.5, 4, 4.5, 5]),
  };
}
