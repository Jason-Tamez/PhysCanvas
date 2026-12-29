import { describe, expect, it } from 'vitest';
import { convert } from '../../core/units';
import { ENERGY_DEFAULTS } from './schema';
import { solveEnergy } from './solver';

describe('work_energy solver', () => {
  it('matches free-fall speed from energy', () => {
    const r = solveEnergy({ ...ENERGY_DEFAULTS, h1: 5, h2: 0, v1: 0, k: 0, xSpring: 0, mu_k: 0, dRough: 0, Fconst: 0, g: 10, m: 2 });
    expect(r.values.find((v) => v.key === 'v')?.value).toBeCloseTo(10, 6);
  });

  it('subtracts rough-patch work and checks loop minimum', () => {
    const r = solveEnergy({ ...ENERGY_DEFAULTS, k: 0, xSpring: 0, Fconst: 0 });
    expect(r.values.find((v) => v.key === 'Wnc')!.value).toBeLessThan(0);
    expect(r.values.find((v) => v.key === 'loopMin')?.value).toBeCloseTo(Math.sqrt(ENERGY_DEFAULTS.g * ENERGY_DEFAULTS.loopR), 6);
  });

  it('reverse-solves F and converts joules', () => {
    const r = solveEnergy({ ...ENERGY_DEFAULTS, targetUnknown: 'F' });
    expect(r.ok).toBe(true);
    expect(convert(2, 'kJ', 'J')).toBe(2000);
  });

  it('rejects zero mass and unreachable energy', () => {
    expect(solveEnergy({ ...ENERGY_DEFAULTS, m: 0 }).ok).toBe(false);
    expect(solveEnergy({ ...ENERGY_DEFAULTS, h1: 0, h2: 20, v1: 0, k: 0, mu_k: 0, Fconst: 0 }).ok).toBe(false);
  });
});
