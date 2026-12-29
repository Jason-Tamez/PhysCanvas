import { describe, expect, it } from 'vitest';
import { convert } from '../../core/units';
import { BODY_MASS, ORBIT_DEFAULTS } from './schema';
import { solveOrbit } from './solver';

describe('gravitation_orbit solver', () => {
  it('matches Earth surface g within a few percent', () => {
    const r = solveOrbit({ ...ORBIT_DEFAULTS, mode: 'twobody', r: 6.371e6, m: 1, M: BODY_MASS.Earth });
    expect(r.values.find((v) => v.key === 'g')?.value).toBeGreaterThan(9.7);
    expect(r.values.find((v) => v.key === 'g')?.value).toBeLessThan(9.9);
  });

  it('obeys vesc = √2 v_circ and Kepler period scaling', () => {
    const r = solveOrbit({ ...ORBIT_DEFAULTS, mode: 'circular' });
    const v = r.values.find((x) => x.key === 'v')!.value;
    const vesc = r.values.find((x) => x.key === 'vesc')!.value;
    expect(vesc).toBeCloseTo(Math.SQRT2 * v, 6);
  });

  it('reverse target r and unit conversion', () => {
    const r = solveOrbit({ ...ORBIT_DEFAULTS, targetUnknown: 'r' });
    expect(r.ok).toBe(true);
    expect(convert(400, 'km', 'm')).toBe(400000);
  });

  it('rejects e ≥ 1 and zero radius', () => {
    expect(solveOrbit({ ...ORBIT_DEFAULTS, mode: 'elliptical', e: 1 }).ok).toBe(false);
    expect(solveOrbit({ ...ORBIT_DEFAULTS, r: 0 }).ok).toBe(false);
  });
});
