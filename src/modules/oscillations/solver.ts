import { degToRad } from '../../core/math';
import { check, fail, okResult, requirePositive, step, val } from '../../core/solverUtil';
import type { RegimeStatus, SolverResult } from '../../core/types';
import type { OscParams } from './schema';

export function solveOscillation(p: OscParams): SolverResult {
  if (p.g <= 0) return fail('g must be positive.');
  let omega = 0;
  if (p.mode === 'spring_h' || p.mode === 'spring_v' || p.mode === 'damped' || p.mode === 'driven') {
    const e = requirePositive('Mass', p.m) || requirePositive('Spring k', p.k);
    if (e) return fail(e);
    omega = Math.sqrt(p.k / p.m);
  } else if (p.mode === 'simple') {
    const e = requirePositive('Length', p.L);
    if (e) return fail(e);
    omega = Math.sqrt(p.g / p.L);
  } else if (p.mode === 'torsional') {
    const e = requirePositive('Inertia I', p.I) || requirePositive('Torsion κ', p.kappa);
    if (e) return fail(e);
    omega = Math.sqrt(p.kappa / p.I);
  } else {
    const e = requirePositive('Inertia I', p.I) || requirePositive('Mass', p.m) || requirePositive('Pivot distance d', p.d);
    if (e) return fail(e);
    omega = Math.sqrt((p.m * p.g * p.d) / p.I);
  }

  let status: RegimeStatus = 'OSCILLATING';
  let omegaD = omega;
  if (p.mode === 'damped') {
    if (p.b < 0) return fail('Damping b cannot be negative.');
    const gamma = p.b / (2 * p.m);
    const disc = omega * omega - gamma * gamma;
    if (disc > 1e-12) {
      status = 'UNDERDAMPED';
      omegaD = Math.sqrt(disc);
    } else if (Math.abs(disc) <= 1e-12) {
      status = 'CRITICAL';
      omegaD = 0;
    } else {
      status = 'OVERDAMPED';
      omegaD = 0;
    }
  }

  const T = omegaD > 0 ? (2 * Math.PI) / omegaD : omega > 0 ? (2 * Math.PI) / omega : Number.POSITIVE_INFINITY;
  const f = Number.isFinite(T) && T > 0 ? 1 / T : 0;
  const phi = degToRad(p.phiDeg);
  const envelope = p.mode === 'damped' ? Math.exp(-(p.b / (2 * p.m)) * p.t) : 1;
  const x = p.A * envelope * Math.cos(omegaD * p.t + phi);
  const v = -p.A * envelope * omegaD * Math.sin(omegaD * p.t + phi);
  const a = -omegaD * omegaD * x;
  const E = p.mode.startsWith('spring') || p.mode === 'damped' ? 0.5 * p.k * p.A * p.A : 0.5 * (p.m * p.g * p.L) * (p.A / Math.max(p.L, 1e-9)) ** 2;

  if (p.targetUnknown === 'k') {
    const k = p.m * omega * omega;
    return finish(p, omega, omegaD, f, T, E, x, v, a, status, [val('k', 'k', k, 'N/m')]);
  }
  if (p.targetUnknown === 'm' && omega > 0) {
    return finish(p, omega, omegaD, f, T, E, x, v, a, status, [val('m', 'm', p.k / (omega * omega), 'kg')]);
  }
  const base = finish(p, omega, omegaD, f, T, E, x, v, a, status, []);
  if (p.mode === 'driven') {
    const denom = Math.sqrt((omega * omega - p.driveOmega * p.driveOmega) ** 2 + ((p.b / p.m) * p.driveOmega) ** 2);
    const amp = denom === 0 ? Number.POSITIVE_INFINITY : (p.driveF / p.m) / denom;
    return { ...base, values: [...base.values, val('Adrive', 'driven amplitude', amp, 'm')] };
  }
  return base;
}

function finish(
  p: OscParams,
  omega: number,
  omegaD: number,
  f: number,
  T: number,
  E: number,
  x: number,
  v: number,
  a: number,
  status: RegimeStatus,
  extra: ReturnType<typeof val>[],
): SolverResult {
  return okResult({
    status,
    values: [
      val('omega', 'ω', omega, 'rad/s'),
      val('omegaD', 'ω_d', omegaD, 'rad/s'),
      val('f', 'f', f, 'Hz'),
      val('T', 'T', T, 's'),
      val('E', 'E', E, 'J'),
      val('x', 'x(t)', x, 'm'),
      val('v', 'v(t)', v, 'm/s'),
      val('a', 'a(t)', a, 'm/s²'),
      ...extra,
    ],
    steps: [
      step('symbolic', 'Natural frequency', p.mode === 'simple' ? 'ω = sqrt(g/L)' : p.mode === 'physical' ? 'ω = sqrt(m g d / I)' : 'ω = sqrt(k/m)'),
      step('numeric', 'ω and T', `ω = ${omega.toFixed(4)} rad/s, T = ${T.toFixed(4)} s`),
      step('symbolic', 'Phase motion', 'x = A e^(−bt/2m) cos(ω_d t + φ)'),
      step('numeric', 'State', `x = ${x.toFixed(4)} m, v = ${v.toFixed(4)} m/s`),
    ],
    sanity: [check('omega finite', Number.isFinite(omega), `${omega}`)],
    crossChecks: [check('T = 2π/ω for undamped', p.mode === 'damped' || Math.abs(T - (2 * Math.PI) / omega) < 1e-8, 'period')],
    geometry: { mode: p.mode, A: p.A, omega, omegaD, T, t: p.t, x, v, a, b: p.b, m: p.m, phi: p.phiDeg },
  });
}
