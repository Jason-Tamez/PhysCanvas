import { describe, expect, it } from 'vitest';
import { convert } from '../../core/units';
import { EQ_DEFAULTS } from './schema';
import { solveEquilibrium } from './solver';

describe('equilibrium_beam solver', () => {
  it('balances a simply supported beam', () => {
    const r = solveEquilibrium({
      ...EQ_DEFAULTS,
      wUniform: 0,
      loads: [{ x: 2, F: 100 }],
      L: 4,
      pinX: 0,
      rollerX: 4,
    });
    expect(r.values.find((v) => v.key === 'Ay')?.value).toBeCloseTo(50, 6);
    expect(r.values.find((v) => v.key === 'By')?.value).toBeCloseTo(50, 6);
  });

  it('computes ladder μ_min and elasticity ΔL', () => {
    const lad = solveEquilibrium({ ...EQ_DEFAULTS, mode: 'ladder' });
    expect(lad.values.find((v) => v.key === 'mu')!.value).toBeGreaterThan(0);
    const el = solveEquilibrium({ ...EQ_DEFAULTS, mode: 'elasticity' });
    const stress = 8000 / 0.0004;
    const dL = (stress / 2e11) * 1.2;
    expect(el.values.find((v) => v.key === 'deltaL')?.value).toBeCloseTo(dL, 10);
  });

  it('reverse target Ay still returns reactions and converts kN', () => {
    const r = solveEquilibrium({ ...EQ_DEFAULTS, targetUnknown: 'Ay' });
    expect(r.ok).toBe(true);
    expect(convert(2, 'kN', 'N')).toBe(2000);
  });

  it('rejects zero length', () => {
    expect(solveEquilibrium({ ...EQ_DEFAULTS, L: 0 }).ok).toBe(false);
  });
});
