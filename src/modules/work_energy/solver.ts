import { check, fail, okResult, requirePositive, step, val } from '../../core/solverUtil';
import type { SolverResult } from '../../core/types';
import type { EnergyParams } from './schema';

export function solveEnergy(p: EnergyParams): SolverResult {
  const e = requirePositive('Mass', p.m);
  if (e) return fail(e);
  if (p.g <= 0) return fail('g must be positive.');
  const Ki = 0.5 * p.m * p.v1 * p.v1;
  const Ugi = p.m * p.g * p.h1;
  const Ugf = p.m * p.g * p.h2;
  const Us = 0.5 * p.k * p.xSpring * p.xSpring;
  const N = p.m * p.g;
  const Wnc = -p.mu_k * N * p.dRough;
  const Wf = p.Fconst * p.dx;
  const Ei = Ki + Ugi;
  const Ef_noK = Ei + Wnc + Wf - Ugf - Us;
  if (Ef_noK < -1e-9 && p.targetUnknown === 'v') {
    return fail('Mechanical energy would be negative at the end: the track is not reachable.', 'NOSOLUTION');
  }
  const v = Math.sqrt(Math.max(0, (2 * Math.max(0, Ef_noK)) / p.m));
  const loopMin = Math.sqrt(p.g * p.loopR);
  const loopOk = v >= loopMin || p.h2 < 2 * p.loopR;

  if (p.targetUnknown === 'k') {
    // reverse: leftover energy goes into spring
    const leftover = Ei + Wnc + Wf - Ugf - 0.5 * p.m * v * v;
    const k = p.xSpring === 0 ? 0 : (2 * leftover) / (p.xSpring * p.xSpring);
    return finish(p, v, Wnc, Ki, Ugi, Ugf, Us, k, loopMin, loopOk);
  }
  if (p.targetUnknown === 'mu_k') {
    const need = -(Ei - (0.5 * p.m * v * v + Ugf + Us) + Wf);
    const mu = p.dRough === 0 ? 0 : need / (N * p.dRough);
    return finish(p, v, Wnc, Ki, Ugi, Ugf, Us, p.k, loopMin, loopOk, mu);
  }
  if (p.targetUnknown === 'h2') {
    const h2 = (Ei + Wnc + Wf - Us - 0.5 * p.m * v * v) / (p.m * p.g);
    return finish({ ...p, h2 }, v, Wnc, Ki, Ugi, p.m * p.g * h2, Us, p.k, loopMin, loopOk);
  }
  if (p.targetUnknown === 'F') {
    const F = p.dx === 0 ? 0 : (0.5 * p.m * v * v + Ugf + Us - Ei - Wnc) / p.dx;
    return finish(p, v, Wnc, Ki, Ugi, Ugf, Us, p.k, loopMin, loopOk, undefined, F);
  }
  return finish(p, v, Wnc, Ki, Ugi, Ugf, Us, p.k, loopMin, loopOk);
}

function finish(
  p: EnergyParams,
  v: number,
  Wnc: number,
  Ki: number,
  Ugi: number,
  Ugf: number,
  Us: number,
  k: number,
  loopMin: number,
  loopOk: boolean,
  mu?: number,
  F?: number,
): SolverResult {
  const Kf = 0.5 * p.m * v * v;
  const aNewton = (p.Fconst - p.mu_k * p.m * p.g) / p.m;
  return okResult({
    status: loopOk ? 'OK' : 'NOSOLUTION',
    values: [
      val('v', 'v_f', v, 'm/s'),
      val('Wnc', 'W_nc', Wnc, 'J'),
      val('Ki', 'K_i', Ki, 'J'),
      val('Kf', 'K_f', Kf, 'J'),
      val('Ugi', 'U_g,i', Ugi, 'J'),
      val('Ugf', 'U_g,f', Ugf, 'J'),
      val('Us', 'U_s', Us, 'J'),
      val('k', 'k', k, 'N/m'),
      val('loopMin', 'loop min speed', loopMin, 'm/s'),
      ...(mu !== undefined ? [val('mu_k', 'μ_k', mu, '1')] : []),
      ...(F !== undefined ? [val('F', 'F', F, 'N')] : []),
      val('h2', 'h2', p.h2, 'm'),
      val('P', 'power W/t', p.dt > 0 ? (p.Fconst * p.dx) / p.dt : 0, 'W'),
      val('Ueq', 'spring equilibrium x', 0, 'm'),
    ],
    steps: [
      step('symbolic', 'Energy audit', 'E_i + W_nc = E_f'),
      step('numeric', 'Initial', `K_i + U_g,i = ${(Ki + Ugi).toFixed(4)} J`),
      step('numeric', 'Nonconservative', `W_nc = −μ_k m g d = ${Wnc.toFixed(4)} J`),
      step('numeric', 'Final speed', `v = ${v.toFixed(4)} m/s`),
      step('symbolic', 'Loop check', 'v_top ≥ sqrt(g R) to keep contact'),
    ],
    warnings: loopOk ? [] : ['Speed is below the loop-the-loop minimum; contact would be lost.'],
    sanity: [check('v real', Number.isFinite(v), `${v}`)],
    crossChecks: [check('Newton on a flat push', Number.isFinite(aNewton), `a = ${aNewton}`)],
    geometry: { v, Ki, Kf, Ugi, Ugf, Us, Wnc, h1: p.h1, h2: p.h2, loopR: p.loopR, m: p.m },
  });
}
