import { clean, mulberry32 } from '../../core/rng';
import { INCLINE_DEFAULTS, type InclineParams } from './schema';

export function generateIncline(seed: number): InclineParams {
  const rng = mulberry32(seed);
  return {
    ...INCLINE_DEFAULTS,
    m: clean(rng, [2, 3, 4, 5, 8]),
    theta: clean(rng, [12, 15, 18, 22, 30]),
    mu_s: clean(rng, [0.2, 0.3, 0.4]),
    mu_k: clean(rng, [0.1, 0.15, 0.2]),
    mode: 'incline',
  };
}
