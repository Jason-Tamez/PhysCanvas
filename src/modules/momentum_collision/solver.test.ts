import { describe, expect, it } from 'vitest';
import { convert } from '../../core/units';
import { MOM_DEFAULTS } from './schema';
import { solveMomentum } from './solver';

describe('momentum_collision solver', () => {
  it('conserves momentum and KE in a 1D elastic collision', () => {
    const r = solveMomentum({ ...MOM_DEFAULTS, mode: 'elastic' });
    const v1f = r.values.find((v) => v.key === 'v1f')!.value;
    const v2f = r.values.find((v) => v.key === 'v2f')!.value;
    const p0 = MOM_DEFAULTS.m1 * MOM_DEFAULTS.v1 + MOM_DEFAULTS.m2 * MOM_DEFAULTS.v2;
    const p1 = MOM_DEFAULTS.m1 * v1f + MOM_DEFAULTS.m2 * v2f;
    expect(p1).toBeCloseTo(p0, 8);
    expect(r.values.find((v) => v.key === 'Kloss')?.value).toBeCloseTo(0, 6);
  });

  it('sticks in a completely inelastic collision', () => {
    const r = solveMomentum({ ...MOM_DEFAULTS, mode: 'inelastic', m1: 1, m2: 1, v1: 4, v2: 0 });
    expect(r.values.find((v) => v.key === 'v1f')?.value).toBeCloseTo(2, 8);
    expect(r.values.find((v) => v.key === 'v2f')?.value).toBeCloseTo(2, 8);
  });

  it('reverse-solves e and converts mph', () => {
    const r = solveMomentum({ ...MOM_DEFAULTS, mode: 'restitution', e: 0.6, targetUnknown: 'e' });
    expect(r.values.find((v) => v.key === 'e')?.value).toBeCloseTo(0.6, 5);
    expect(convert(10, 'mph', 'm/s')).toBeCloseTo(4.4704, 4);
  });

  it('rejects e outside [0,1] and zero mass', () => {
    expect(solveMomentum({ ...MOM_DEFAULTS, e: 1.4, mode: 'restitution' }).ok).toBe(false);
    expect(solveMomentum({ ...MOM_DEFAULTS, m1: 0 }).ok).toBe(false);
  });
});
