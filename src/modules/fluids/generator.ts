import { clean, mulberry32 } from '../../core/rng';
import { FLUID_DEFAULTS, type FluidParams } from './schema';

export function generateFluids(seed: number): FluidParams {
  const rng = mulberry32(seed);
  return { ...FLUID_DEFAULTS, mode: 'buoyancy', rhoObj: clean(rng, [500, 600, 700, 800]) };
}
