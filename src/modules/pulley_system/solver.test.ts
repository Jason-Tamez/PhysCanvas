import { describe, expect, it } from 'vitest';
import { convert } from '../../core/units';
import { PULLEY_DEFAULTS } from './schema';
import { solvePulley } from './solver';

describe('pulley_system solver', () => {
  it('matches textbook-free Atwood numbers', () => {
    const m1 = 2;
    const m2 = 3;
    const g = 9.8;
    const r = solvePulley({ ...PULLEY_DEFAULTS, m1, m2, g, massive: false, mode: 'atwood' });
    const a = ((m2 - m1) * g) / (m1 + m2);
    const T = (2 * m1 * m2 * g) / (m1 + m2);
    expect(r.values.find((v) => v.key === 'a')?.value).toBeCloseTo(a, 8);
    expect(r.values.find((v) => v.key === 'T')?.value).toBeCloseTo(T, 8);
  });

  it('reverse-solves m2 from the same Atwood state', () => {
    const fwd = solvePulley({ ...PULLEY_DEFAULTS, m1: 2, m2: 3, mode: 'atwood' });
    const rev = solvePulley({ ...PULLEY_DEFAULTS, m1: 2, m2: 3, mode: 'atwood', targetUnknown: 'm2' });
    expect(rev.values.find((v) => v.key === 'm2')?.value).toBeCloseTo(3, 6);
    expect(fwd.ok).toBe(true);
  });

  it('computes IMA and ideal effort for 3 strands', () => {
    const r = solvePulley({ ...PULLEY_DEFAULTS, mode: 'ima', m1: 90, strands: 3, g: 10 });
    expect(r.values.find((v) => v.key === 'IMA')?.value).toBe(3);
    expect(r.values.find((v) => v.key === 'F_applied')?.value).toBeCloseTo(300, 6);
  });

  it('rejects zero mass and converts force units', () => {
    expect(solvePulley({ ...PULLEY_DEFAULTS, m1: 0 }).ok).toBe(false);
    expect(convert(1, 'lbf', 'N')).toBeCloseTo(4.4482216152605, 10);
  });
});
