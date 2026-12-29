import { describe, expect, it } from 'vitest';
import { parseWordProblem } from './parser';

describe('cross-module parser', () => {
  it('routes pulley, fluids, orbit, and energy wording', () => {
    expect(parseWordProblem('An Atwood pulley holds 1.8 kg and 2.2 kg.').bestModule).toBe('pulley_system');
    expect(parseWordProblem('A cedar block of density 600 kg/m³ floats in water.').bestModule).toBe('fluids');
    expect(parseWordProblem('A satellite in low Earth orbit needs its period and escape speed.').bestModule).toBe('gravitation_orbit');
    expect(parseWordProblem('A cart on a spring track trades kinetic and potential energy.').bestModule).toBe('work_energy');
  });

  it('pre-fills SI mass and speed from mixed units', () => {
    const r = parseWordProblem('A 2.0 kg cart moves at 36 km/h on a level track with μ_k = 0.20.');
    expect(r.prefill.m).toBeCloseTo(2, 8);
    expect(r.quantities.some((q) => q.kind === 'velocity' && Math.abs(q.valueSI - 10) < 1e-6)).toBe(true);
  });
});
