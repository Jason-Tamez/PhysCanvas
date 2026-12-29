import { clean, mulberry32 } from '../../core/rng';
import { KIN_DEFAULTS, type KinParams } from './schema';

export function generateKinematics(seed: number): KinParams {
  const rng = mulberry32(seed);
  return {
    ...KIN_DEFAULTS,
    mode: 'projectile',
    v0: clean(rng, [12, 15, 18, 20]),
    angleDeg: clean(rng, [25, 30, 35, 40]),
    h0: clean(rng, [0, 1.2, 1.6]),
  };
}
