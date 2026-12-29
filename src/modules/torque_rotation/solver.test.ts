import { describe, expect, it } from 'vitest';
import { convert } from '../../core/units';
import { TORQUE_DEFAULTS } from './schema';
import { momentOfInertia, solveTorque } from './solver';

describe('torque_rotation solver', () => {
  it('computes τ = r F sinθ for a perpendicular force', () => {
    const r = solveTorque({
      ...TORQUE_DEFAULTS,
      forces: [
        { label: 'F1', F: 10, r: 0.5, thetaDeg: 90 },
        { label: 'F2', F: 0, r: 0.1, thetaDeg: 90 },
        { label: 'F3', F: 0, r: 0.1, thetaDeg: 90 },
        { label: 'F4', F: 0, r: 0.1, thetaDeg: 90 },
      ],
    });
    expect(r.values.find((v) => v.key === 'tau')?.value).toBeCloseTo(5, 8);
  });

  it('uses disk inertia and reverse-solves F1', () => {
    const I = momentOfInertia({ ...TORQUE_DEFAULTS, mass: 2, radius: 0.5, shape: 'disk', parallelD: 0 });
    expect(I).toBeCloseTo(0.5 * 2 * 0.25, 8);
    const rev = solveTorque({
      ...TORQUE_DEFAULTS,
      targetUnknown: 'F',
      forces: [
        { label: 'F1', F: 10, r: 0.5, thetaDeg: 90 },
        { label: 'F2', F: 0, r: 0.1, thetaDeg: 90 },
        { label: 'F3', F: 0, r: 0.1, thetaDeg: 90 },
        { label: 'F4', F: 0, r: 0.1, thetaDeg: 90 },
      ],
    });
    expect(rev.values.find((v) => v.key === 'F')?.value).toBeCloseTo(10, 6);
  });

  it('ranks rolling acceleration: sphere faster than hoop', () => {
    const hoop = solveTorque({ ...TORQUE_DEFAULTS, mode: 'rolling', shape: 'hoop', thetaIncline: 20 });
    const sph = solveTorque({ ...TORQUE_DEFAULTS, mode: 'rolling', shape: 'solid_sphere', thetaIncline: 20 });
    expect(sph.values.find((v) => v.key === 'a_roll')!.value).toBeGreaterThan(hoop.values.find((v) => v.key === 'a_roll')!.value);
    expect(convert(1, 'ft', 'm')).toBeCloseTo(0.3048, 8);
  });

  it('rejects zero mass', () => {
    expect(solveTorque({ ...TORQUE_DEFAULTS, mass: 0 }).ok).toBe(false);
  });
});
