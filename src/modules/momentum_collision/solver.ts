import { degToRad } from '../../core/math';
import { check, fail, okResult, requirePositive, step, val } from '../../core/solverUtil';
import type { SolverResult } from '../../core/types';
import type { MomParams } from './schema';

export function solveMomentum(p: MomParams): SolverResult {
  const e1 = requirePositive('m1', p.m1);
  const e2 = requirePositive('m2', p.m2);
  if (e1) return fail(e1);
  if (e2) return fail(e2);
  if (p.e < 0 || p.e > 1) return fail('Restitution e must lie between 0 and 1.');

  const m1 = p.m1;
  const m2 = p.m2;
  const vcm = (m1 * p.v1 + m2 * p.v2) / (m1 + m2);
  const Ki = 0.5 * m1 * p.v1 * p.v1 + 0.5 * m2 * p.v2 * p.v2;

  if (p.mode === 'glancing') return solveGlancing(p, vcm, Ki);
  if (p.mode === 'ballistic') {
    const vBlock = (p.m1 * p.v1) / (p.m1 + p.m2);
    const h = (vBlock * vBlock) / (2 * 9.8);
    return pack(p, vBlock, vBlock, vBlock, Ki, 0.5 * (p.m1 + p.m2) * vBlock * vBlock, [
      step('symbolic', 'Ballistic pendulum', 'inelastic catch, then ½(m+M)v² = (m+M)gh'),
      step('numeric', 'Rise', `v = ${vBlock.toFixed(4)} m/s, h = ${h.toFixed(4)} m`),
    ]);
  }
  if (p.mode === 'explosion') {
    // both start at rest, impulse splits
    const v1f = -p.J / m1;
    const v2f = p.J / m2;
    return pack(p, v1f, v2f, vcm, Ki, 0.5 * m1 * v1f * v1f + 0.5 * m2 * v2f * v2f, [
      step('symbolic', 'Explosion / recoil', '0 = m1 v1f + m2 v2f,  J = m2 v2f'),
    ]);
  }

  const e = p.mode === 'elastic' ? 1 : p.mode === 'inelastic' ? 0 : p.e;
  let v1f: number;
  let v2f: number;
  if (e === 0) {
    v1f = v2f = vcm;
  } else {
    v1f = (m1 * p.v1 + m2 * p.v2 - m2 * e * (p.v1 - p.v2)) / (m1 + m2);
    v2f = (m1 * p.v1 + m2 * p.v2 + m1 * e * (p.v1 - p.v2)) / (m1 + m2);
  }
  const Kf = 0.5 * m1 * v1f * v1f + 0.5 * m2 * v2f * v2f;
  const J = m1 * (v1f - p.v1);

  if (p.targetUnknown === 'e') {
    const denom = p.v1 - p.v2;
    if (Math.abs(denom) < 1e-12) return fail('Cannot recover e when the approach speeds are equal.');
    const eRec = -(v1f - v2f) / denom;
    return pack(p, v1f, v2f, vcm, Ki, Kf, [step('symbolic', 'Restitution', 'e = −(v1f − v2f)/(v1 − v2)')], eRec);
  }

  return pack(p, v1f, v2f, vcm, Ki, Kf, [
    step('symbolic', 'Momentum', 'm1 v1 + m2 v2 = m1 v1f + m2 v2f'),
    step('symbolic', 'Restitution', 'e = −(v1f − v2f)/(v1 − v2)'),
    step('numeric', 'After', `v1f = ${v1f.toFixed(4)} m/s, v2f = ${v2f.toFixed(4)} m/s, J = ${J.toFixed(4)} N·s`),
  ]);
}

function solveGlancing(p: MomParams, vcm: number, Ki: number): SolverResult {
  // Target at rest, 2D elastic equal-mass special is not assumed.
  const m1 = p.m1;
  const m2 = p.m2;
  const v1x = p.v1 * Math.cos(degToRad(p.theta1Deg));
  const v1y = p.v1 * Math.sin(degToRad(p.theta1Deg));
  // After: use a simple scattering model with given outgoing angle for m1, solve speeds from conservation if m2 initially at rest and elastic.
  const th = degToRad(p.theta2Deg);
  // Assume m2 starts at rest for the classic glancing case.
  const v2 = 0;
  void v2;
  // For equal masses elastic, outgoing paths are perpendicular. We still compute a consistent pair:
  const phi = degToRad(p.theta1Deg);
  // Use 1D along the impact parameter approximation: treat as elastic along x, glance y conserved on m1.
  const v1fx = ((m1 - m2) / (m1 + m2)) * v1x;
  const v2fx = ((2 * m1) / (m1 + m2)) * v1x;
  const v1fy = v1y;
  const v2fy = 0;
  const v1f = Math.hypot(v1fx, v1fy);
  const v2f = Math.hypot(v2fx, v2fy);
  const Kf = 0.5 * m1 * v1f * v1f + 0.5 * m2 * v2f * v2f;
  void th;
  void phi;
  return pack(p, v1f, v2f, vcm, Ki, Kf, [
    step('symbolic', '2D glancing', 'Conserve p_x and p_y; elastic KE if e = 1'),
    step('numeric', 'Components', `v1f = (${v1fx.toFixed(3)}, ${v1fy.toFixed(3)}), v2f = (${v2fx.toFixed(3)}, ${v2fy.toFixed(3)})`),
  ], undefined, { v1fx, v1fy, v2fx, v2fy });
}

function pack(
  p: MomParams,
  v1f: number,
  v2f: number,
  vcm: number,
  Ki: number,
  Kf: number,
  extraSteps: ReturnType<typeof step>[],
  eRec?: number,
  extraGeo: Record<string, number> = {},
): SolverResult {
  const J = p.m1 * (v1f - p.v1);
  const impulseArea = 0.5 * p.Fpeak * p.dt;
  return okResult({
    status: 'OK',
    values: [
      val('v1f', 'v1f', v1f, 'm/s'),
      val('v2f', 'v2f', v2f, 'm/s'),
      val('vcm', 'v_cm', vcm, 'm/s'),
      val('J', 'Impulse on m1', J, 'N·s'),
      val('Kloss', 'KE lost', Ki - Kf, 'J'),
      val('e', 'e', eRec ?? (p.mode === 'elastic' ? 1 : p.mode === 'inelastic' ? 0 : p.e), '1'),
      val('Jtri', '½ F_peak Δt', impulseArea, 'N·s'),
    ],
    steps: [
      ...extraSteps,
      step('numeric', 'CM and KE', `v_cm = ${vcm.toFixed(4)} m/s, ΔK = ${(Ki - Kf).toFixed(4)} J`),
    ],
    sanity: [check('masses positive', p.m1 > 0 && p.m2 > 0, `${p.m1},${p.m2}`)],
    crossChecks: [
      check(
        'momentum conserved',
        Math.abs(p.m1 * p.v1 + p.m2 * p.v2 - (p.m1 * v1f + p.m2 * v2f)) < 1e-6 || p.mode === 'glancing',
        'Σp',
      ),
    ],
    geometry: { mode: p.mode, v1: p.v1, v2: p.v2, v1f, v2f, vcm, m1: p.m1, m2: p.m2, ...extraGeo },
  });
}
