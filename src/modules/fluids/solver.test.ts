import { describe, expect, it } from 'vitest';
import { convert } from '../../core/units';
import { FLUID_DEFAULTS } from './schema';
import { solveFluids } from './solver';

describe('fluids solver', () => {
  it('floats when density is below the fluid and sinks otherwise', () => {
    const f = solveFluids({ ...FLUID_DEFAULTS, rhoObj: 600, rhoFluid: 1000 });
    expect(f.status).toBe('FLOATING');
    expect(f.values.find((v) => v.key === 'frac')?.value).toBeCloseTo(0.6, 8);
    const s = solveFluids({ ...FLUID_DEFAULTS, rhoObj: 1200, rhoFluid: 1000 });
    expect(s.status).toBe('SINKING');
  });

  it('matches hydrostatic pressure and Bernoulli continuity', () => {
    const h = solveFluids({ ...FLUID_DEFAULTS, mode: 'hydrostatic', P0: 100000, rhoFluid: 1000, g: 10, h: 2 });
    expect(h.values.find((v) => v.key === 'P')?.value).toBeCloseTo(120000, 6);
    const b = solveFluids({ ...FLUID_DEFAULTS, mode: 'bernoulli', d1: 0.08, d2: 0.04, v1: 1.5 });
    expect(b.values.find((v) => v.key === 'v2')?.value).toBeCloseTo(6, 6);
  });

  it('conserves hydraulic work and converts atm', () => {
    const y = solveFluids({ ...FLUID_DEFAULTS, mode: 'hydraulic' });
    const F2 = y.values.find((v) => v.key === 'F2')!.value;
    const d2 = y.values.find((v) => v.key === 'd2')!.value;
    expect(F2 * d2).toBeCloseTo(FLUID_DEFAULTS.F1 * FLUID_DEFAULTS.stroke1, 8);
    expect(convert(1, 'atm', 'Pa')).toBe(101325);
  });

  it('rejects zero volume', () => {
    expect(solveFluids({ ...FLUID_DEFAULTS, V: 0 }).ok).toBe(false);
  });
});
