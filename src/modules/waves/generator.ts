import { clean, mulberry32 } from '../../core/rng';
import { WAVE_DEFAULTS, type WaveParams } from './schema';

export function generateWaves(seed: number): WaveParams {
  const rng = mulberry32(seed);
  return { ...WAVE_DEFAULTS, mode: 'traveling', T: clean(rng, [36, 48, 64]), mu: 0.01, f: clean(rng, [40, 50, 80]) };
}
