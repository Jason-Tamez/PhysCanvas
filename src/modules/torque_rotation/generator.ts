import { clean, mulberry32 } from '../../core/rng';
import { TORQUE_DEFAULTS, type TorqueParams } from './schema';

export function generateTorque(seed: number): TorqueParams {
  const rng = mulberry32(seed);
  const F = clean(rng, [8, 10, 12, 16]);
  const r = clean(rng, [0.2, 0.25, 0.4, 0.5]);
  return {
    ...TORQUE_DEFAULTS,
    forces: TORQUE_DEFAULTS.forces.map((f, i) => (i === 0 ? { ...f, F, r, thetaDeg: 90 } : { ...f, F: 0 })),
  };
}
