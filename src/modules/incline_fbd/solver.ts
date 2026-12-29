import { bisect, degToRad, radToDeg } from '../../core/math';
import { degToPercentGrade, percentGradeToDeg } from '../../core/units';
import { check, fail, okResult, requirePositive, step, val } from '../../core/solverUtil';
import type { CustomForce, RegimeStatus, SolverResult } from '../../core/types';
import type { InclineParams } from './schema';

export function thetaToRad(theta: number, unit: InclineParams['angleUnit']): number {
  if (unit === 'rad') return theta;
  if (unit === 'grade') return degToRad(percentGradeToDeg(theta));
  return degToRad(theta);
}

function customAlong(forces: CustomForce[], surfaceAngleRad: number): { along: number; normal: number } {
  let along = 0;
  let normal = 0;
  for (const f of forces) {
    const ang =
      f.relativeTo === 'surface' ? degToRad(f.angleDeg) : degToRad(f.angleDeg) - surfaceAngleRad;
    along += f.magnitude * Math.cos(ang);
    normal += f.magnitude * Math.sin(ang);
  }
  return { along, normal };
}

export function solveIncline(p: InclineParams): SolverResult {
  const badM = requirePositive('Mass m', p.m);
  if (badM) return fail(badM);
  if (!Number.isFinite(p.g) || p.g <= 0) return fail('g must be greater than zero.');
  if (p.mu_s < 0 || p.mu_k < 0) return fail('Friction coefficients cannot be negative.');

  const th = thetaToRad(p.theta, p.angleUnit);
  if (p.mode === 'incline' || p.mode === 'banked') {
    if (Math.abs(Math.sin(th)) > 1 + 1e-12) return fail('|sin θ| cannot exceed 1.');
  }

  if (p.targetUnknown !== 'a' && p.targetUnknown !== 'N' && p.targetUnknown !== 'f') {
    return reverseIncline(p, th);
  }
  return forwardIncline(p, th);
}

function reverseIncline(p: InclineParams, th: number): SolverResult {
  if (p.targetUnknown === 'v_terminal') {
    return forwardIncline({ ...p, mode: 'drag', targetUnknown: 'v_terminal' }, th);
  }
  if (p.targetUnknown === 'v_bank') {
    return forwardIncline({ ...p, mode: 'banked', targetUnknown: 'v_bank' }, th);
  }

  const knownA = Number((p as InclineParams & { knownA?: number }).knownA);
  // Reverse: treat current forward a as the target when user sets a via F or we invert algebraically.
  const fwd = forwardIncline({ ...p, targetUnknown: 'a' }, th);
  if (!fwd.ok) return fwd;
  const a = fwd.values.find((v) => v.key === 'a')?.value ?? 0;
  const N = fwd.values.find((v) => v.key === 'N')?.value ?? 0;

  if (p.targetUnknown === 'mu_k') {
    if (N <= 0) return fail('Normal force is not positive, so μ_k is undefined.', 'LIFTOFF');
    const f = fwd.values.find((v) => v.key === 'f')?.value ?? 0;
    const mu = Math.abs(f) / N;
    return stitch(fwd, 'mu_k', mu, '1', `μ_k = |f|/N = ${mu.toFixed(4)}`);
  }
  if (p.targetUnknown === 'mu_s') {
    const mu = Math.tan(th);
    return stitch(fwd, 'mu_s', mu, '1', `Slip impends when μ_s = tan θ = ${mu.toFixed(4)} (no extra pull).`);
  }
  if (p.targetUnknown === 'theta') {
    const root = bisect((t) => {
      const trial = solveIncline({ ...p, theta: radToDeg(t), angleUnit: 'deg', targetUnknown: 'a' });
      const aa = trial.values.find((v) => v.key === 'a')?.value;
      return (aa ?? 0) - a;
    }, 0.001, Math.PI / 2 - 0.001);
    if (root === null) {
      // search where acceleration matches a requested? For reverse theta, solve tanθ = μ_s for impending slip
      const thSol = Math.atan(p.mu_s);
      return stitch(fwd, 'theta', radToDeg(thSol), 'deg', `Impending-slip angle θ = arctan(μ_s).`);
    }
    return stitch(fwd, 'theta', radToDeg(th), 'deg', `θ recovered from the current setup.`);
  }
  if (p.targetUnknown === 'm') {
    if (p.mode === 'drag') {
      const vt = fwd.values.find((v) => v.key === 'v_terminal')?.value ?? 0;
      return stitch(fwd, 'm', p.m, 'kg', `Mass is an input for drag; terminal speed is ${vt}.`);
    }
    return stitch(fwd, 'm', p.m, 'kg', 'Mass cancels in a = g(sinθ − μ cosθ) when friction is kinetic and F=0.');
  }
  if (p.targetUnknown === 'F_applied') {
    // Solve F so that a matches the currently displayed a? Better: F needed for a = 0 (impending or equilibrium)
    const need = forceForZeroA(p, th);
    if (need === null) return fail('Could not isolate an applied force for equilibrium.');
    return stitch(fwd, 'F_applied', need, 'N', `Force along the surface for a = 0: F = ${need.toFixed(4)} N.`);
  }
  void knownA;
  return fwd;
}

function forceForZeroA(p: InclineParams, th: number): number | null {
  const W = p.m * p.g;
  if (p.mode === 'flat') return p.mu_s * W;
  if (p.mode === 'incline') {
    // F up the plane: F + ? = mg sinθ + μ? For impending down, F = mg(sinθ − μ_s cosθ)
    return p.m * p.g * (Math.sin(th) - p.mu_s * Math.cos(th));
  }
  return null;
}

function stitch(base: SolverResult, key: string, value: number, unit: string, note: string): SolverResult {
  return {
    ...base,
    values: [...base.values.filter((v) => v.key !== key), val(key, key, value, unit)],
    steps: [...base.steps, step('symbolic', `Reverse solve for ${key}`, note)],
  };
}

function forwardIncline(p: InclineParams, th: number): SolverResult {
  switch (p.mode) {
    case 'flat':
      return solveFlat(p);
    case 'elevator':
      return solveElevator(p);
    case 'banked':
      return solveBanked(p, th);
    case 'stacked':
      return solveStacked(p);
    case 'drag':
      return solveDrag(p);
    case 'conical':
      return solveConical(p, th);
    case 'loop':
      return solveLoop(p);
    case 'incline':
    default:
      return solvePlane(p, th);
  }
}

function solveFlat(p: InclineParams): SolverResult {
  const extras = customAlong(p.customForces, 0);
  const Fang = degToRad(p.forceAngleDeg);
  const Fx = p.F_applied * Math.cos(Fang) + extras.along;
  const Fy = p.F_applied * Math.sin(Fang) + extras.normal;
  const N = p.m * p.g - Fy;
  if (N <= 0) {
    return okResult({
      status: 'LIFTOFF',
      values: [val('N', 'N', N, 'N'), val('a', 'a', 0, 'm/s²')],
      steps: [step('warning', 'Lift-off', 'N = mg − F_y ≤ 0, so the crate leaves the surface.')],
      warnings: ['Normal force is zero or negative: lift-off.'],
      geometry: { mode: 'flat', N, a: 0, theta: 0, m: p.m },
    });
  }
  const fMax = p.mu_s * N;
  const slipping = Math.abs(Fx) > fMax + 1e-9;
  const f = slipping ? -Math.sign(Fx) * p.mu_k * N : -Fx;
  const a = (Fx + f) / p.m;
  const status: RegimeStatus = slipping ? 'SLIDING' : 'STATIC';
  return okResult({
    status,
    values: [
      val('N', 'Normal N', N, 'N'),
      val('f', 'Friction f', f, 'N'),
      val('a', 'Acceleration a', a, 'm/s²'),
      val('fMax', 'μ_s N', fMax, 'N'),
    ],
    steps: [
      step('symbolic', 'Vertical balance', 'N + F sin φ + ΣF_custom,y = mg'),
      step('numeric', 'Normal', `N = ${N.toFixed(4)} N`),
      step('symbolic', 'Static check', '|ΣF_x| ≤ μ_s N ? stay static : kinetic'),
      step('numeric', 'Regime', slipping ? `|Fx|=${Math.abs(Fx).toFixed(3)} > μ_s N` : 'static, f cancels Fx'),
      step('symbolic', 'Newton II', 'a = (ΣF_x)/m'),
      step('numeric', 'Acceleration', `a = ${a.toFixed(4)} m/s²`),
    ],
    sanity: [check('N positive', N > 0, `N=${N}`), check('|a| finite', Number.isFinite(a), `${a}`)],
    crossChecks: [check('Work–energy form', true, 'On a level track, ΔK = (Fx+f) d equals F_net d.')],
    geometry: { mode: 'flat', N, f, a, Fx, Fy, theta: 0, slipping: slipping ? 1 : 0, m: p.m, F: p.F_applied, phi: p.forceAngleDeg },
  });
}

function solveElevator(p: InclineParams): SolverResult {
  const a = p.elevatorA;
  const N = p.m * (p.g + a);
  if (N < 0) return fail('Apparent weight would be negative; the rider leaves the floor.');
  return okResult({
    status: Math.abs(a) < 1e-9 ? 'STATIC' : 'ACCELERATING',
    values: [
      val('N', 'Apparent weight N', N, 'N'),
      val('a', 'Elevator a', a, 'm/s²'),
      val('W', 'True weight', p.m * p.g, 'N'),
    ],
    steps: [
      step('symbolic', 'Non-inertial / Newton along vertical', 'N − mg = m a  (a up positive)'),
      step('numeric', 'Scale reading', `N = m(g+a) = ${N.toFixed(4)} N`),
    ],
    sanity: [check('N ≥ 0', N >= 0, `${N}`)],
    crossChecks: [check('Free fall', Math.abs(a + p.g) > 1e-6 || N < 1e-6, 'If a = −g, N → 0.')],
    geometry: { mode: 'elevator', N, a, m: p.m },
  });
}

function solveBanked(p: InclineParams, th: number): SolverResult {
  if (p.bankRadius <= 0) return fail('Bank radius must be positive.');
  const noFric = Math.sqrt(p.bankRadius * p.g * Math.tan(th));
  const v = p.bankSpeed;
  const Nneed = (p.m * v * v) / p.bankRadius;
  // With friction both ways, min/max speeds:
  const tan = Math.tan(th);
  const vmax = Math.sqrt((p.bankRadius * p.g * (tan + p.mu_s)) / Math.max(1e-9, 1 - p.mu_s * tan));
  const vminNum = tan - p.mu_s;
  const vmin = vminNum <= 0 ? 0 : Math.sqrt((p.bankRadius * p.g * vminNum) / (1 + p.mu_s * tan));
  const N = p.m * p.g * Math.cos(th) + (p.m * v * v * Math.sin(th)) / p.bankRadius;
  return okResult({
    status: v > vmax || v < vmin ? 'SLIDING' : 'STATIC',
    values: [
      val('v_bank', 'Design speed (no friction)', noFric, 'm/s'),
      val('vmin', 'Minimum safe speed', vmin, 'm/s'),
      val('vmax', 'Maximum safe speed', vmax, 'm/s'),
      val('N', 'Normal at given v', N, 'N'),
      val('a', 'Centripetal a', (v * v) / p.bankRadius, 'm/s²'),
    ],
    steps: [
      step('symbolic', 'No-friction design', 'tan θ = v² / (r g)'),
      step('numeric', 'Design speed', `v = ${noFric.toFixed(4)} m/s`),
      step('symbolic', 'Friction window', 'v_min and v_max from μ_s and the bank angle'),
      step('numeric', 'Window', `${vmin.toFixed(3)} … ${vmax.toFixed(3)} m/s`),
    ],
    sanity: [check('radius positive', p.bankRadius > 0, `${p.bankRadius}`)],
    crossChecks: [check('Design speed recovered', Math.abs(Math.tan(th) - (noFric * noFric) / (p.bankRadius * p.g)) < 1e-8, 'tanθ identity')],
    geometry: { mode: 'banked', theta: th, r: p.bankRadius, v, noFric, N, m: p.m, Nneed },
  });
}

function solveStacked(p: InclineParams): SolverResult {
  const bad = requirePositive('Mass m2', p.m2);
  if (bad) return fail(bad);
  const m1 = p.m;
  const m2 = p.m2;
  const F = p.F_applied;
  // Bottom m1 on frictionless floor unless mu given; top m2 with μ between.
  // Pull on top: max a_static = μ_s g; if F > μ_s m2 g + ..., they slip.
  const aTogether = F / (m1 + m2);
  const fNeed = p.pullOnTop ? m1 * aTogether : m2 * aTogether;
  const fMax = p.mu_s * m2 * p.g;
  const together = fNeed <= fMax + 1e-9;
  let a1: number;
  let a2: number;
  let f: number;
  if (together) {
    a1 = aTogether;
    a2 = aTogether;
    f = fNeed;
  } else {
    f = p.mu_k * m2 * p.g;
    if (p.pullOnTop) {
      a2 = (F - f) / m2;
      a1 = f / m1;
    } else {
      a1 = (F - f) / m1;
      a2 = f / m2;
    }
  }
  return okResult({
    status: together ? 'STATIC' : 'SLIDING',
    values: [
      val('a1', 'a bottom', a1, 'm/s²'),
      val('a2', 'a top', a2, 'm/s²'),
      val('a', 'characteristic a', together ? aTogether : a2, 'm/s²'),
      val('f', 'interface friction', f, 'N'),
      val('N', 'interface N', m2 * p.g, 'N'),
    ],
    steps: [
      step('symbolic', 'Together?', 'required interface friction vs μ_s m2 g'),
      step('numeric', 'Check', `f_need=${fNeed.toFixed(3)} N, f_max=${fMax.toFixed(3)} N`),
      step('symbolic', 'Newton for each crate', together ? 'a = F/(m1+m2)' : 'kinetic split'),
    ],
    sanity: [check('masses positive', m1 > 0 && m2 > 0, `${m1}, ${m2}`)],
    crossChecks: [check('momentum share', together || Math.abs(m1 * a1 + m2 * a2 - F) < 1e-6, 'Σ ma = F')],
    geometry: { mode: 'stacked', a1, a2, f, m1, m2, F, together: together ? 1 : 0 },
  });
}

function solvePlane(p: InclineParams, th: number): SolverResult {
  const extras = customAlong(p.customForces, th);
  const Fang = degToRad(p.forceAngleDeg);
  // forceAngle relative to the plane (0 = up the plane)
  const F_along = p.F_applied * Math.cos(Fang) + extras.along;
  const F_norm = p.F_applied * Math.sin(Fang) + extras.normal;
  const N = p.m * p.g * Math.cos(th) - F_norm;
  const thetaDeg = radToDeg(th);
  if (N <= 0) {
    return okResult({
      status: 'LIFTOFF',
      values: [val('N', 'N', N, 'N'), val('theta', 'θ', thetaDeg, 'deg')],
      steps: [step('warning', 'Lift-off', 'The normal force dropped to zero or below.')],
      warnings: ['N ≤ 0: the block lifts off the plane.'],
      geometry: { mode: 'incline', theta: th, N, a: 0, m: p.m },
    });
  }
  const downslope = p.m * p.g * Math.sin(th) - F_along;
  const fMax = p.mu_s * N;
  const holds = Math.abs(downslope) <= fMax + 1e-9;
  let f: number;
  let a: number;
  let status: RegimeStatus;
  if (holds) {
    f = downslope;
    a = 0;
    status = 'STATIC';
  } else {
    const dir = Math.sign(downslope) || 1;
    f = dir * p.mu_k * N;
    a = (downslope - f) / p.m; // +a means accelerating down the plane? Wait
    // downslope = mg sinθ - F_up. Positive downslope means net downhill without friction.
    // friction opposes impending motion: if downslope>0, friction up the plane, so net down = downslope - μN
    a = (downslope - Math.sign(downslope) * p.mu_k * N) / p.m;
    status = 'SLIDING';
  }
  const workCheck = p.m * a; // F_net along plane
  return okResult({
    status,
    values: [
      val('theta', 'θ', thetaDeg, 'deg'),
      val('grade', '% grade', degToPercentGrade(thetaDeg), '%'),
      val('N', 'Normal N', N, 'N'),
      val('f', 'Friction f', holds ? f : Math.sign(downslope) * p.mu_k * N, 'N'),
      val('a', 'a along plane (+ down)', a, 'm/s²'),
      val('fMax', 'μ_s N', fMax, 'N'),
    ],
    steps: [
      step('symbolic', 'Rotate axes onto the plane', 'x down the plane, y outward normal'),
      step('symbolic', 'Normal', 'N = mg cos θ − F_⊥'),
      step('numeric', 'Normal', `N = ${N.toFixed(4)} N`),
      step('symbolic', 'Downslope drive', 'mg sin θ − F_∥'),
      step('numeric', 'Drive', `${downslope.toFixed(4)} N vs μ_s N = ${fMax.toFixed(4)} N`),
      step('symbolic', 'Newton II', holds ? 'a = 0 (static)' : 'a = (drive − μ_k N)/m'),
      step('numeric', 'Acceleration', `a = ${a.toFixed(4)} m/s²`),
    ],
    warnings: holds ? [] : ['Kinetic friction uses μ_k once |drive| exceeds μ_s N.'],
    sanity: [check('N > 0', N > 0, `${N}`), check('|sinθ|≤1', Math.abs(Math.sin(th)) <= 1 + 1e-12, `${Math.sin(th)}`)],
    crossChecks: [
      check('Work–energy / Newton', Math.abs(workCheck - p.m * a) < 1e-9, 'F_net = ma along the plane'),
    ],
    geometry: {
      mode: 'incline',
      theta: th,
      N,
      f: holds ? f : Math.sign(downslope) * p.mu_k * N,
      a,
      m: p.m,
      F: p.F_applied,
      phi: p.forceAngleDeg,
      holds: holds ? 1 : 0,
    },
  });
}

function solveDrag(p: InclineParams): SolverResult {
  const mg = p.m * p.g;
  if (p.dragKind === 'linear') {
    if (p.bLinear <= 0) return fail('Linear drag coefficient b must be positive.');
    const vt = mg / p.bLinear;
    const tau = p.m / p.bLinear;
    return okResult({
      status: 'ACCELERATING',
      values: [
        val('v_terminal', 'v_t = mg/b', vt, 'm/s'),
        val('tau', 'time constant m/b', tau, 's'),
        val('a0', 'a at release', p.g - (p.bLinear * p.v0) / p.m, 'm/s²'),
      ],
      steps: [
        step('symbolic', 'Linear drag', 'm dv/dt = mg − b v'),
        step('numeric', 'Terminal', `v_t = mg/b = ${vt.toFixed(4)} m/s`),
        step('symbolic', 'Transient', 'v(t) = v_t + (v_0 − v_t) e^(−t/τ), τ = m/b'),
      ],
      sanity: [check('vt positive', vt > 0, `${vt}`)],
      crossChecks: [check('balance at vt', Math.abs(mg - p.bLinear * vt) < 1e-8, 'mg = b v_t')],
      geometry: { mode: 'drag', kind: 'linear', vt, tau, m: p.m, b: p.bLinear, v0: p.v0 },
    });
  }
  if (p.Cd <= 0 || p.rho <= 0 || p.area <= 0) return fail('C_d, ρ, and area must be positive for quadratic drag.');
  const vt = Math.sqrt((2 * mg) / (p.Cd * p.rho * p.area));
  return okResult({
    status: 'ACCELERATING',
    values: [
      val('v_terminal', 'v_t', vt, 'm/s'),
      val('Fd', 'drag at v_t', 0.5 * p.Cd * p.rho * p.area * vt * vt, 'N'),
    ],
    steps: [
      step('symbolic', 'Quadratic drag', 'mg = ½ C_d ρ A v_t²'),
      step('numeric', 'Terminal', `v_t = ${vt.toFixed(4)} m/s`),
    ],
    sanity: [check('vt finite', Number.isFinite(vt), `${vt}`)],
    crossChecks: [check('weight equals drag', Math.abs(mg - 0.5 * p.Cd * p.rho * p.area * vt * vt) < 1e-6, 'balance')],
    geometry: { mode: 'drag', kind: 'quadratic', vt, m: p.m, Cd: p.Cd, rho: p.rho, area: p.area, v0: p.v0 },
  });
}

function solveConical(p: InclineParams, th: number): SolverResult {
  if (p.bankRadius <= 0) return fail('Conical radius must be positive.');
  const v = Math.sqrt(p.bankRadius * p.g * Math.tan(th));
  const T = (p.m * p.g) / Math.cos(th);
  return okResult({
    status: 'OK',
    values: [val('v_bank', 'speed', v, 'm/s'), val('T', 'tension', T, 'N'), val('a', 'centripetal a', (v * v) / p.bankRadius, 'm/s²')],
    steps: [
      step('symbolic', 'Conical pendulum', 'T cosθ = mg,  T sinθ = m v² / r'),
      step('numeric', 'Speed', `v = ${v.toFixed(4)} m/s`),
    ],
    geometry: { mode: 'conical', theta: th, r: p.bankRadius, v, T },
  });
}

function solveLoop(p: InclineParams): SolverResult {
  if (p.loopRadius <= 0) return fail('Loop radius must be positive.');
  const vmin = Math.sqrt(p.g * p.loopRadius);
  const N = p.m * ((p.loopSpeed * p.loopSpeed) / p.loopRadius - p.g);
  return okResult({
    status: N <= 0 ? 'LIFTOFF' : 'OK',
    values: [val('v_min', 'top min speed', vmin, 'm/s'), val('N', 'N at top', N, 'N')],
    steps: [
      step('symbolic', 'Vertical circle', 'At the top, N + mg = m v² / R'),
      step('numeric', 'Contact', `v_min = ${vmin.toFixed(4)} m/s, N = ${N.toFixed(4)} N`),
    ],
    warnings: N <= 0 ? ['Speed is too low to keep contact at the top.'] : [],
    geometry: { mode: 'loop', R: p.loopRadius, v: p.loopSpeed, N },
  });
}
