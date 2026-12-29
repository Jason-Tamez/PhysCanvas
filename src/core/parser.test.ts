import { describe, expect, it } from 'vitest';
import { parseWordProblem } from './parser';

describe('parser', () => {
  it('extracts incline quantities and selects incline_fbd', () => {
    const r = parseWordProblem(
      'A 4.0 kg crate sits on a 15% grade ramp with μ_s = 0.40 and μ_k = 0.25. A 12 N pull acts up the ramp.',
    );
    expect(r.bestModule).toBe('incline_fbd');
    expect(r.quantities.some((q) => q.kind === 'mass' && Math.abs(q.valueSI - 4) < 1e-9)).toBe(true);
    expect(r.quantities.some((q) => q.kind === 'grade')).toBe(true);
    expect(r.quantities.some((q) => q.kind === 'mu_k')).toBe(true);
    expect(r.prefill.m).toBeCloseTo(4, 8);
  });

  it('extracts bearings, speeds, and frequencies across modules', () => {
    const v = parseWordProblem('A hawk flies 18 m/s at 30° N of W while a 6 m/s wind blows east.');
    expect(v.quantities.some((q) => q.kind === 'bearing')).toBe(true);
    expect(v.quantities.some((q) => q.kind === 'velocity')).toBe(true);

    const s = parseWordProblem('A siren at 640 Hz approaches at 28 m/s. The idle tone is 82 dB.');
    expect(s.bestModule).toBe('sound');
    expect(s.prefill.f).toBeCloseTo(640, 8);
    expect(s.prefill.beta).toBeCloseTo(82, 8);
  });

  it('lists missing inputs when a mass is absent', () => {
    const r = parseWordProblem('A crate on a 20° incline starts to slip.');
    expect(r.missingHints.length).toBeGreaterThan(0);
  });
});
