import { check, fail, okResult, requirePositive, step, val } from '../../core/solverUtil';
import type { SolverResult } from '../../core/types';
import { BODY_MASS, BODY_RADIUS, type OrbitParams } from './schema';

export function centralMass(p: OrbitParams): number {
  if (p.body === 'custom') return p.customM;
  return BODY_MASS[p.body];
}

export function solveOrbit(p: OrbitParams): SolverResult {
  const M = centralMass(p);
  const e1 = requirePositive('Central mass', M);
  const e2 = requirePositive('Satellite mass', p.m);
  const e3 = requirePositive('Radius / separation', p.r);
  if (e1) return fail(e1);
  if (e2) return fail(e2);
  if (e3) return fail(e3);
  if (p.G <= 0) return fail('G must be positive.');
  if (p.mode === 'elliptical' && (p.e < 0 || p.e >= 1)) return fail('Ellipse eccentricity must satisfy 0 ≤ e < 1.');

  const F = (p.G * M * p.m) / (p.r * p.r);
  const g = (p.G * M) / (p.r * p.r);
  const v = Math.sqrt((p.G * M) / p.r);
  const T = 2 * Math.PI * Math.sqrt((p.r * p.r * p.r) / (p.G * M));
  const U = -(p.G * M * p.m) / p.r;
  const vesc = Math.sqrt((2 * p.G * M) / p.r);
  const Rsurf = p.body === 'custom' ? p.r : BODY_RADIUS[p.body];
  const bound = p.r > Rsurf * 0.5;
  if (p.mode === 'interior') {
    const gIn = (p.G * M * p.r) / (Rsurf * Rsurf * Rsurf);
    return okResult({
      status: 'BOUND',
      values: [val('g', 'g inside', gIn, 'm/s²'), val('F', 'F', p.m * gIn, 'N')],
      steps: [step('symbolic', 'Uniform sphere interior', 'g(r) = G M r / R³ for r < R')],
      geometry: { mode: 'interior', r: p.r, g: gIn },
    });
  }
  if (p.mode === 'threebody') {
    const F2 = (p.G * M * p.m) / (p.r * p.r);
    const F3 = (p.G * p.m3 * p.m) / (p.r3 * p.r3);
    return okResult({
      status: 'OK',
      values: [val('F', 'F from body 1', F2, 'N'), val('F3', 'F from body 3', F3, 'N'), val('Fnet', 'collinear net', F2 - F3, 'N')],
      steps: [step('symbolic', 'Collinear three-body', 'F_net = F12 − F32 along the line')],
      geometry: { mode: 'threebody', F2, F3 },
    });
  }

  if (p.targetUnknown === 'r') {
    // reverse from circular speed
    const r = (p.G * M) / (v * v);
    return finish(p, M, F, g, v, T, U, vesc, r, bound);
  }
  if (p.mode === 'elliptical') {
    const a = p.a;
    if (a <= 0) return fail('Semi-major axis must be positive.');
    const Tell = 2 * Math.PI * Math.sqrt((a * a * a) / (p.G * M));
    const rp = a * (1 - p.e);
    const ra = a * (1 + p.e);
    const vp = Math.sqrt(p.G * M * (2 / rp - 1 / a));
    return okResult({
      status: 'ORBITING',
      values: [
        val('T', 'Kepler period', Tell, 's'),
        val('rp', 'periapsis', rp, 'm'),
        val('ra', 'apoapsis', ra, 'm'),
        val('v', 'periapsis speed', vp, 'm/s'),
        val('F', 'F at periapsis', (p.G * M * p.m) / (rp * rp), 'N'),
      ],
      steps: [
        step('symbolic', 'Kepler III', 'T² = 4π² a³ / (G M)'),
        step('numeric', 'Ellipse', `T = ${Tell.toFixed(3)} s, r_p = ${rp.toExponential(3)} m`),
      ],
      geometry: { mode: 'elliptical', a, e: p.e, rp, ra, T: Tell, M },
    });
  }

  return finish(p, M, F, g, v, T, U, vesc, p.r, bound);
}

function finish(
  p: OrbitParams,
  M: number,
  F: number,
  g: number,
  v: number,
  T: number,
  U: number,
  vesc: number,
  r: number,
  bound: boolean,
): SolverResult {
  return okResult({
    status: bound ? 'ORBITING' : 'BOUND',
    values: [
      val('F', 'Force', F, 'N'),
      val('g', 'g(r)', g, 'm/s²'),
      val('v', 'circular v', v, 'm/s'),
      val('T', 'period T', T, 's'),
      val('U', 'U', U, 'J'),
      val('vesc', 'v_esc', vesc, 'm/s'),
      val('r', 'r', r, 'm'),
      val('M', 'M', M, 'kg'),
      val('K', 'orbital K', 0.5 * p.m * v * v, 'J'),
      val('E', 'orbital E = K+U', 0.5 * p.m * v * v + U, 'J'),
    ],
    steps: [
      step('symbolic', 'Newton gravity', 'F = G M m / r²,   g(r) = G M / r²'),
      step('numeric', 'Force and field', `F = ${F.toExponential(4)} N, g = ${g.toFixed(4)} m/s²`),
      step('symbolic', 'Circular orbit', 'v = sqrt(G M / r),  T = 2π sqrt(r³ / G M)'),
      step('numeric', 'Orbit', `v = ${v.toFixed(3)} m/s, T = ${T.toFixed(3)} s`),
      step('symbolic', 'Escape', 'v_esc = sqrt(2 G M / r)'),
    ],
    sanity: [check('F>0', F > 0, `${F}`)],
    crossChecks: [check('vesc = √2 v_circ', Math.abs(vesc - Math.SQRT2 * v) < 1e-6 * vesc, 'escape identity')],
    geometry: { mode: p.mode, r, v, T, F, M, body: p.body },
  });
}
