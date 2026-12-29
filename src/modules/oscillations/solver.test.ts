import { describe, expect, it } from 'vitest';
import { convert } from '../../core/units';
import { OSC_DEFAULTS } from './schema';
import { solveOscillation } from './solver';

describe('oscillations solver', () => {
  it('matches spring period 2π sqrt(m/k)', () => {
    const r = solveOscillation({ ...OSC_DEFAULTS, mode: 'spring_h', m: 0.5, k: 8 });
    expect(r.values.find((v) => v.key === 'T')?.value).toBeCloseTo(2 * Math.PI * Math.sqrt(0.5 / 8), 8);
  });

  it('matches simple pendulum period and reverse-solves k', () => {
    const p = solveOscillation({ ...OSC_DEFAULTS, mode: 'simple', L: 1, g: 9.8 });
    expect(p.values.find((v) => v.key === 'T')?.value).toBeCloseTo(2 * Math.PI * Math.sqrt(1 / 9.8), 8);
    const k = solveOscillation({ ...OSC_DEFAULTS, targetUnknown: 'k', m: 0.5, k: 8 });
    expect(k.values.find((v) => v.key === 'k')?.value).toBeCloseTo(8, 6);
  });

  it('classifies damping and converts Hz', () => {
    const u = solveOscillation({ ...OSC_DEFAULTS, mode: 'damped', b: 0.05 });
    expect(u.status).toBe('UNDERDAMPED');
    const o = solveOscillation({ ...OSC_DEFAULTS, mode: 'damped', b: 20 });
    expect(o.status).toBe('OVERDAMPED');
    expect(convert(2, 'kHz', 'Hz')).toBe(2000);
  });

  it('rejects zero mass', () => {
    expect(solveOscillation({ ...OSC_DEFAULTS, m: 0 }).ok).toBe(false);
  });
});
