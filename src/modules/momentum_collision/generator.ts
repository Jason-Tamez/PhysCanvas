import { clean, mulberry32 } from '../../core/rng';
import { MOM_DEFAULTS, type MomParams } from './schema';

export function generateMomentum(seed: number): MomParams {
  const rng = mulberry32(seed);
  return {
    ...MOM_DEFAULTS,
    mode: 'elastic',
    m1: clean(rng, [1, 1.5, 2]),
    m2: clean(rng, [1, 2, 3]),
    v1: clean(rng, [2, 3, 4]),
    v2: 0,
  };
}
