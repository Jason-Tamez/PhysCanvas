import { describe, expect, it } from 'vitest';
import { convert } from '../../core/units';
import { SOUND_DEFAULTS } from './schema';
import { solveSound } from './solver';

describe('sound solver', () => {
  it('matches open and closed pipe fundamentals', () => {
    const open = solveSound({ ...SOUND_DEFAULTS, mode: 'pipe', pipe: 'open', L: 0.5, n: 1, vSound: 340 });
    expect(open.values.find((v) => v.key === 'f')?.value).toBeCloseTo(340 / (2 * 0.5), 6);
    const closed = solveSound({ ...SOUND_DEFAULTS, mode: 'pipe', pipe: 'closed', L: 0.5, n: 1, vSound: 340 });
    expect(closed.values.find((v) => v.key === 'f')?.value).toBeCloseTo(340 / (4 * 0.5), 6);
  });

  it('converts intensity to 60 dB and reverse intensity', () => {
    const b = solveSound({ ...SOUND_DEFAULTS, mode: 'decibel', I: 1e-6, I0: 1e-12, targetUnknown: 'beta' });
    expect(b.values.find((v) => v.key === 'beta')?.value).toBeCloseTo(60, 6);
    const I = solveSound({ ...SOUND_DEFAULTS, mode: 'decibel', beta: 60, targetUnknown: 'intensity' });
    expect(I.values.find((v) => v.key === 'I')?.value).toBeCloseTo(1e-6, 12);
  });

  it('raises Doppler frequency for an approaching source and finds Mach angle', () => {
    const d = solveSound({ ...SOUND_DEFAULTS, mode: 'doppler', vSource: 28, sourceToward: true, vObs: 0 });
    expect(d.values.find((v) => v.key === 'fobs')!.value).toBeGreaterThan(640);
    const s = solveSound({ ...SOUND_DEFAULTS, mode: 'shock', vObject: 686, vSound: 343 });
    expect(s.values.find((v) => v.key === 'mach')?.value).toBeCloseTo(2, 6);
    expect(s.values.find((v) => v.key === 'cone')?.value).toBeCloseTo(30, 5);
    expect(convert(1, 'kHz', 'Hz')).toBe(1000);
  });

  it('rejects zero pipe length', () => {
    expect(solveSound({ ...SOUND_DEFAULTS, mode: 'pipe', L: 0 }).ok).toBe(false);
  });
});
