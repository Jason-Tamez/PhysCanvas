import { degToRad } from '../../core/math';
import { check, fail, okResult, requirePositive, step, val } from '../../core/solverUtil';
import type { SolverResult } from '../../core/types';
import { inertiaFactor, type TorqueParams } from './schema';

export function momentOfInertia(p: TorqueParams): number {
  const k = inertiaFactor(p.shape);
  let I = 0;
  if (p.shape === 'point') I = p.mass * p.parallelD * p.parallelD;
  else if (p.shape === 'rod_center' || p.shape === 'rod_end') I = k * p.mass * p.rodLength * p.rodLength;
  else I = k * p.mass * p.radius * p.radius;
  if (p.parallelD && p.shape !== 'point') I += p.mass * p.parallelD * p.parallelD;
  return I;
}

export function solveTorque(p: TorqueParams): SolverResult {
  const e = requirePositive('Mass', p.mass);
  if (e) return fail(e);
  if (p.mode !== 'lever' && p.radius < 0) return fail('Radius cannot be negative.');

  const I = momentOfInertia(p);
  let tau = 0;
  const breakdown: { label: string; tau: number; rPerp: number }[] = [];
  for (const f of p.forces) {
    if (f.F === 0) continue;
    const rPerp = f.r * Math.sin(degToRad(f.thetaDeg));
    const t = f.F * rPerp;
    tau += t;
    breakdown.push({ label: f.label, tau: t, rPerp });
  }
  for (const c of p.customForces) {
    const rPerp = 0.3 * Math.sin(degToRad(c.angleDeg));
    const t = c.magnitude * rPerp;
    tau += t;
    breakdown.push({ label: c.label, tau: t, rPerp });
  }

  const alpha = I > 1e-12 ? tau / I : 0;
  const L = I * p.omega;
  const k = inertiaFactor(p.shape);
  const aRoll = (p.g * Math.sin(degToRad(p.thetaIncline))) / (1 + k);

  if (p.targetUnknown === 'F') {
    const f0 = p.forces[0];
    const rPerp = f0.r * Math.sin(degToRad(f0.thetaDeg));
    if (Math.abs(rPerp) < 1e-12) return fail('F1 has zero lever arm, so F cannot be reversed from torque.');
    const F = tau / rPerp;
    return finish(p, I, tau, alpha, L, aRoll, breakdown, [val('F', 'F1 from τ', F, 'N')]);
  }
  if (p.targetUnknown === 'r') {
    const f0 = p.forces[0];
    const s = Math.sin(degToRad(f0.thetaDeg));
    if (Math.abs(f0.F * s) < 1e-12) return fail('Cannot reverse r when F sinθ = 0.');
    return finish(p, I, tau, alpha, L, aRoll, breakdown, [val('r', 'r of F1', tau / (f0.F * s), 'm')]);
  }
  if (p.targetUnknown === 'I' && Math.abs(alpha) > 1e-12) {
    return finish(p, I, tau, alpha, L, aRoll, breakdown, [val('I', 'I = τ/α', tau / alpha, 'kg·m²')]);
  }

  const result = finish(p, I, tau, alpha, L, aRoll, breakdown, []);
  if (p.mode === 'power') {
    const W = tau * p.dTheta;
    const P = tau * p.omega;
    return {
      ...result,
      values: [...result.values, val('Wrot', 'τ Δθ', W, 'J'), val('Prot', 'τ ω', P, 'W')],
    };
  }
  if (p.mode === 'angmom') {
    if (p.I2 <= 0) return fail('I2 must be positive for angular-momentum conservation.');
    const omega2 = (I * p.omega) / p.I2;
    return {
      ...result,
      values: [...result.values, val('omega2', 'ω2 from I1 ω1 = I2 ω2', omega2, 'rad/s')],
    };
  }
  return result;
}

function finish(
  p: TorqueParams,
  I: number,
  tau: number,
  alpha: number,
  L: number,
  aRoll: number,
  breakdown: { label: string; tau: number; rPerp: number }[],
  extra: ReturnType<typeof val>[],
): SolverResult {
  const cw = breakdown.filter((b) => b.tau < 0).reduce((s, b) => s + b.tau, 0);
  const ccw = breakdown.filter((b) => b.tau > 0).reduce((s, b) => s + b.tau, 0);
  return okResult({
    status: Math.abs(tau) < 1e-9 ? 'EQUILIBRIUM' : 'ACCELERATING',
    values: [
      val('tau', 'Net torque τ', tau, 'N·m'),
      val('I', 'Inertia I', I, 'kg·m²'),
      val('alpha', 'α = τ/I', alpha, 'rad/s²'),
      val('L', 'L = Iω', L, 'kg·m²/s'),
      val('a_roll', 'Rolling a', aRoll, 'm/s²'),
      val('ccw', 'CCW torque', ccw, 'N·m'),
      val('cw', 'CW torque', cw, 'N·m'),
      ...extra,
    ],
    steps: [
      step('symbolic', 'Lever arm', 'r_⊥ = r sin θ,   τ = r F sin θ  (CCW positive)'),
      ...breakdown.map((b) => step('numeric', b.label, `r_⊥ = ${b.rPerp.toFixed(4)} m, τ = ${b.tau.toFixed(4)} N·m`)),
      step('symbolic', 'Inertia', 'I = k m R²  (+ m d² if a parallel-axis offset is set)'),
      step('numeric', 'I and α', `I = ${I.toFixed(5)} kg·m², α = ${alpha.toFixed(4)} rad/s²`),
      step('symbolic', 'Rolling race', 'a = g sinθ / (1 + I/(m R²))'),
      step('numeric', 'Rolling a', `a = ${aRoll.toFixed(4)} m/s²`),
      step('symbolic', 'Right-hand rule', 'τ = r × F,   L = r × p'),
    ],
    sanity: [check('I ≥ 0', I >= 0, `${I}`)],
    crossChecks: [check('τ = Iα', I < 1e-12 || Math.abs(tau - I * alpha) < 1e-8, 'Newton II for rotation')],
    geometry: {
      tau,
      I,
      alpha,
      L,
      aRoll,
      pivot: p.pivot,
      rodLength: p.rodLength,
      rPerp0: breakdown[0]?.rPerp ?? 0,
      F0: p.forces[0]?.F ?? 0,
      r0: p.forces[0]?.r ?? 0,
      th0: p.forces[0]?.thetaDeg ?? 90,
      mode: p.mode,
    },
  });
}
