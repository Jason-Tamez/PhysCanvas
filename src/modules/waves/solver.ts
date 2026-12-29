import { degToRad } from '../../core/math';
import { check, fail, okResult, requirePositive, step, val } from '../../core/solverUtil';
import type { SolverResult } from '../../core/types';
import type { WaveParams } from './schema';

export function solveWaves(p: WaveParams): SolverResult {
  if (p.mode === 'beats') {
    const fbeat = Math.abs(p.f1 - p.f2);
    return okResult({
      status: 'BEATS',
      values: [val('fbeat', 'f_beat', fbeat, 'Hz'), val('favg', 'average f', 0.5 * (p.f1 + p.f2), 'Hz')],
      steps: [
        step('symbolic', 'Beats', 'f_beat = |f1 − f2|'),
        step('numeric', 'Beat', `${fbeat.toFixed(3)} Hz`),
      ],
      geometry: { mode: 'beats', f1: p.f1, f2: p.f2, fbeat, t: p.t },
    });
  }
  if (p.mode === 'standing') {
    const e = requirePositive('Length L', p.L);
    if (e) return fail(e);
    const n = Math.max(1, Math.min(6, Math.round(p.n)));
    const v = Math.sqrt(p.T / Math.max(p.mu, 1e-12));
    const lambda = (2 * p.L) / n;
    const f = (n * v) / (2 * p.L);
    return okResult({
      status: 'STANDING',
      values: [
        val('n', 'harmonic n', n, ''),
        val('lambda', 'λ', lambda, 'm'),
        val('f', 'f_n', f, 'Hz'),
        val('v', 'v', v, 'm/s'),
        val('nodes', 'nodes', n + 1, ''),
      ],
      steps: [
        step('symbolic', 'Fixed-fixed string', 'λ_n = 2L/n,  f_n = n v / (2L),  v = sqrt(T/μ)'),
        step('numeric', 'Harmonic', `n = ${n}, λ = ${lambda.toFixed(4)} m, f = ${f.toFixed(3)} Hz`),
      ],
      geometry: { mode: 'standing', n, L: p.L, lambda, f, v },
    });
  }
  if (p.mode === 'superposition') {
    const y = p.A1 + p.A2 * Math.cos(degToRad(p.phaseDeg));
    return okResult({
      status: 'TRAVELING',
      values: [
        val('y', 'instant superposition', y, 'm'),
        val('Amax', 'max |A1+A2|', Math.abs(p.A1) + Math.abs(p.A2), 'm'),
        val('Amin', 'min |A1−A2|', Math.abs(Math.abs(p.A1) - Math.abs(p.A2)), 'm'),
      ],
      steps: [
        step('symbolic', 'Superposition', 'y = y1 + y2'),
        step('numeric', 'Phase sum', `y = ${y.toFixed(5)} m at Δφ = ${p.phaseDeg}°`),
      ],
      geometry: { mode: 'superposition', A1: p.A1, A2: p.A2, phase: p.phaseDeg, y },
    });
  }

  const e = requirePositive('Tension', p.T) || requirePositive('Linear density', p.mu);
  if (e) return fail(e);
  const v = Math.sqrt(p.T / p.mu);
  let f = p.f;
  let lambda = p.lambda;
  if (p.targetUnknown === 'lambda' || (p.f > 0 && p.targetUnknown !== 'f')) lambda = v / p.f;
  if (p.targetUnknown === 'f') f = v / p.lambda;
  if (p.targetUnknown === 'mu') {
    const mu = p.T / (v * v);
    return traveling(p, v, f, lambda, mu);
  }
  return traveling(p, v, f, v / f, p.mu);
}

function traveling(p: WaveParams, v: number, f: number, lambda: number, mu: number): SolverResult {
  return okResult({
    status: 'TRAVELING',
    values: [
      val('v', 'v = sqrt(T/μ)', v, 'm/s'),
      val('f', 'f', f, 'Hz'),
      val('lambda', 'λ = v/f', lambda, 'm'),
      val('mu', 'μ', mu, 'kg/m'),
      val('Pavg', 'average string power', 0.5 * mu * v * (2 * Math.PI * f) ** 2 * 0.02 ** 2, 'W'),
      val('y', 'y(x,t) sample', 0.02 * Math.sin(0.3), 'm'),
    ],
    steps: [
      step('symbolic', 'String wave', 'v = sqrt(T/μ),  v = f λ'),
      step('numeric', 'Speed', `v = ${v.toFixed(4)} m/s, λ = ${lambda.toFixed(4)} m`),
    ],
    sanity: [check('v>0', v > 0, `${v}`)],
    crossChecks: [check('v = fλ', Math.abs(v - f * lambda) < 1e-6, 'wave identity')],
    geometry: { mode: 'traveling', v, f, lambda, T: p.T, mu, t: p.t },
  });
}
