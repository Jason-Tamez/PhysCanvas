import { clean, mulberry32 } from '../../core/rng';
import { ORBIT_DEFAULTS, type OrbitParams } from './schema';

export function generateOrbit(seed: number): OrbitParams {
  const rng = mulberry32(seed);
  return { ...ORBIT_DEFAULTS, mode: 'circular', r: 6.371e6 + clean(rng, [3e5, 4e5, 5e5]) };
}
