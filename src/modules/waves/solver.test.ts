import { describe, expect, it } from 'vitest';
import { convert } from '../../core/units';
import { WAVE_DEFAULTS } from './schema';
import { solveWaves } from './solver';

describe('waves solver', () => {
  it('computes string speed and wavelength', () => {
    const r = solveWaves({ ...WAVE_DEFAULTS, T: 36, mu: 0.01, f: 50 });
    const v = Math.sqrt(36 / 0.01);
    expect(r.values.find((x) => x.key === 'v')?.value).toBeCloseTo(v, 8);
    expect(r.values.find((x) => x.key === 'lambda')?.value).toBeCloseTo(v / 50, 8);
  });

  it('finds standing harmonic frequency and beat frequency', () => {
    const s = solveWaves({ ...WAVE_DEFAULTS, mode: 'standing', n: 2, L: 1, T: 40, mu: 0.01 });
    const v = Math.sqrt(40 / 0.01);
    expect(s.values.find((x) => x.key === 'f')?.value).toBeCloseTo((2 * v) / 2, 6);
    const b = solveWaves({ ...WAVE_DEFAULTS, mode: 'beats', f1: 440, f2: 444 });
    expect(b.values.find((x) => x.key === 'fbeat')?.value).toBe(4);
  });

  it('reverse-solves μ and converts Hz', () => {
    const r = solveWaves({ ...WAVE_DEFAULTS, targetUnknown: 'mu' });
    expect(r.ok).toBe(true);
    expect(convert(1.2, 'kHz', 'Hz')).toBe(1200);
  });

  it('rejects zero tension', () => {
    expect(solveWaves({ ...WAVE_DEFAULTS, T: 0 }).ok).toBe(false);
  });
});
