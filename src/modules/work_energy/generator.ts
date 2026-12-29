import { clean, mulberry32 } from '../../core/rng';
import { ENERGY_DEFAULTS, type EnergyParams } from './schema';

export function generateEnergy(seed: number): EnergyParams {
  const rng = mulberry32(seed);
  return {
    ...ENERGY_DEFAULTS,
    h1: clean(rng, [1.5, 2, 2.4, 3]),
    h2: 0.4,
    k: 0,
    xSpring: 0,
    mu_k: 0,
    dRough: 0,
    Fconst: 0,
  };
}
