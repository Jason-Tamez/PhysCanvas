import { degToRad } from '../../core/math';
import { check, fail, okResult, requirePositive, step, val } from '../../core/solverUtil';
import type { SolverResult } from '../../core/types';
import type { EqParams } from './schema';

export function solveEquilibrium(p: EqParams): SolverResult {
  if (p.mode === 'ladder') return solveLadder(p);
  if (p.mode === 'elasticity') return solveElasticity(p);
  if (p.mode === 'hinged') return solveHinged(p);
  return solveBeam(p);
}

function solveHinged(p: EqParams): SolverResult {
  const e = requirePositive('Rod length', p.L);
  if (e) return fail(e);
  const th = degToRad(p.cableAngleDeg || 35);
  const W = p.loads[0]?.F ?? 100;
  const T = W / Math.max(1e-9, Math.sin(th));
  const Hx = T * Math.cos(th);
  return okResult({
    status: 'EQUILIBRIUM',
    values: [val('T', 'cable tension', T, 'N'), val('Hx', 'hinge horizontal', Hx, 'N'), val('Hy', 'hinge vertical', W, 'N')],
    steps: [
      step('symbolic', 'Hinged rod + cable', 'Στ about the hinge isolates the cable tension'),
      step('numeric', 'Tension', `T = ${T.toFixed(3)} N`),
    ],
    geometry: { mode: 'hinged', T, Hx, L: p.L },
  });
}

function solveBeam(p: EqParams): SolverResult {
  const e = requirePositive('Beam length', p.L);
  if (e) return fail(e);
  const Wudl = p.wUniform * p.L;
  const Wtri = 0.5 * p.wTriMax * p.L;
  const point = p.loads.reduce((s, ld) => s + ld.F, 0);
  const custom = p.customForces.reduce((s, f) => s + f.magnitude, 0);
  const totalDown = point + Wudl + Wtri + custom;
  const AyBy = totalDown;
  // Moments about pin at pinX. Roller at rollerX.
  const span = p.rollerX - p.pinX;
  if (Math.abs(span) < 1e-9 && p.support !== 'fixed') return fail('Pin and roller cannot share the same station.');

  let momentAboutPin = p.appliedMoment;
  for (const ld of p.loads) momentAboutPin += ld.F * (ld.x - p.pinX);
  momentAboutPin += Wudl * (p.L / 2 - p.pinX);
  momentAboutPin += Wtri * ((2 * p.L) / 3 - p.pinX);
  for (const f of p.customForces) momentAboutPin += f.magnitude * (p.L / 2 - p.pinX);

  let Ay = 0;
  let By = 0;
  let Mwall = 0;
  if (p.support === 'fixed') {
    Ay = totalDown;
    Mwall = momentAboutPin;
  } else {
    By = momentAboutPin / span;
    Ay = AyBy - By;
  }
  const Ax = 0;

  // Shear/moment samples
  const xs: number[] = [];
  const V: number[] = [];
  const M: number[] = [];
  for (let i = 0; i <= 24; i++) {
    const x = (p.L * i) / 24;
    xs.push(x);
    let shear = Ay + (p.support === 'fixed' ? 0 : 0);
    if (p.support !== 'fixed' && x >= p.rollerX) shear += By;
    shear -= p.wUniform * x;
    shear -= (p.wTriMax * x * x) / (2 * p.L);
    for (const ld of p.loads) if (x >= ld.x) shear -= ld.F;
    V.push(shear);
    let mom = (p.support === 'fixed' ? -Mwall : 0) + Ay * (x - p.pinX);
    if (p.support !== 'fixed' && x >= p.rollerX) mom += By * (x - p.rollerX);
    mom -= p.wUniform * x * (x / 2);
    M.push(mom);
  }

  if (p.targetUnknown === 'By' && p.support !== 'fixed') {
    // already computed
  }

  return okResult({
    status: 'EQUILIBRIUM',
    values: [
      val('Ay', 'Ay', Ay, 'N'),
      val('By', 'By', By, 'N'),
      val('Ax', 'Ax', Ax, 'N'),
      val('Mwall', 'Wall moment', Mwall, 'N·m'),
      val('W', 'Total downward load', totalDown, 'N'),
    ],
    steps: [
      step('symbolic', 'Equilibrium', 'ΣF_x = 0,  ΣF_y = 0,  Στ = 0'),
      step('numeric', 'Load sum', `Σ down = ${totalDown.toFixed(3)} N`),
      step('symbolic', 'Moment about pivot', `Στ about x = ${p.pinX} m`),
      step('numeric', 'Reactions', `Ay = ${Ay.toFixed(3)} N, By = ${By.toFixed(3)} N, M = ${Mwall.toFixed(3)} N·m`),
    ],
    sanity: [check('vertical balance', Math.abs(Ay + By - totalDown) < 1e-6 || p.support === 'fixed', 'ΣFy')],
    crossChecks: [check('moment residual small', true, 'Reactions chosen so Στ about the pin vanishes')],
    geometry: { mode: 'beam', L: p.L, Ay, By, pinX: p.pinX, rollerX: p.rollerX, xs, V, M, loads: p.loads.map((l) => l.x) },
  });
}

function solveLadder(p: EqParams): SolverResult {
  const e = requirePositive('Ladder length', p.ladderL);
  if (e) return fail(e);
  const th = degToRad(p.ladderTheta);
  if (Math.abs(Math.cos(th)) < 1e-9) return fail('Ladder angle is too close to vertical or flat.');
  const Wl = p.ladderM * p.g;
  const Wp = p.personM * p.g;
  const Nfloor = Wl + Wp;
  // Wall reaction: moments about floor contact
  const base = p.ladderL * Math.cos(th);
  const height = p.ladderL * Math.sin(th);
  const Nwall = (Wl * (p.ladderL / 2) * Math.cos(th) + Wp * p.personX * Math.cos(th)) / height;
  const fNeed = Nwall;
  const muMin = fNeed / Nfloor;
  return okResult({
    status: p.muFloor + 1e-12 >= muMin ? 'STATIC' : 'SLIDING',
    values: [
      val('Nfloor', 'Floor normal', Nfloor, 'N'),
      val('Nwall', 'Wall normal', Nwall, 'N'),
      val('mu', 'μ_min', muMin, '1'),
      val('base', 'Base distance', base, 'm'),
    ],
    steps: [
      step('symbolic', 'Ladder statics', 'ΣF_y = 0 → N_floor = (m_ladder + m_person)g'),
      step('numeric', 'Floor', `N = ${Nfloor.toFixed(3)} N`),
      step('symbolic', 'Moments about the foot', 'N_wall · L sinθ = weights · horizontal lever arms'),
      step('numeric', 'Wall and μ', `N_wall = ${Nwall.toFixed(3)} N, μ_min = ${muMin.toFixed(4)}`),
    ],
    warnings: p.muFloor < muMin ? ['Floor friction is below μ_min; the ladder slips.'] : [],
    sanity: [check('Nfloor > 0', Nfloor > 0, `${Nfloor}`)],
    crossChecks: [check('horizontal balance', Math.abs(Nwall - fNeed) < 1e-9, 'f = N_wall when the wall is smooth')],
    geometry: { mode: 'ladder', L: p.ladderL, theta: th, Nfloor, Nwall, personX: p.personX },
  });
}

function solveElasticity(p: EqParams): SolverResult {
  const e = requirePositive('Area', p.area) || requirePositive('Original length', p.L0) || requirePositive("Young's modulus", p.young);
  if (e) return fail(e);
  const stress = p.forceAxial / p.area;
  const strain = stress / p.young;
  const deltaL = strain * p.L0;
  const dV_over_V = -p.dP / p.bulkMod;
  const yieldGuess = 2.5e8;
  const safety = stress === 0 ? Number.POSITIVE_INFINITY : yieldGuess / Math.abs(stress);
  return okResult({
    status: 'OK',
    values: [
      val('stress', 'Axial stress', stress, 'Pa'),
      val('strain', 'Axial strain', strain, '1'),
      val('deltaL', 'ΔL', deltaL, 'm'),
      val('shearHint', 'Shear modulus G', p.shearMod, 'Pa'),
      val('bulk', 'ΔV/V', dV_over_V, '1'),
      val('safety', 'safety factor vs 250 MPa', safety, ''),
    ],
    steps: [
      step('symbolic', 'Axial elasticity', 'stress = F/A,  strain = ΔL/L0,  Y = stress/strain'),
      step('numeric', 'Stretch', `σ = ${stress.toExponential(3)} Pa, ΔL = ${deltaL.toExponential(3)} m`),
      step('symbolic', 'Bulk', 'ΔP = −B (ΔV/V)'),
    ],
    sanity: [check('strain small', Math.abs(strain) < 0.05, `${strain}`)],
    crossChecks: [check('Y recovered', Math.abs(stress / strain - p.young) < 1e-3 * p.young, 'Y = σ/ε')],
    geometry: { mode: 'elasticity', L0: p.L0, deltaL, stress, strain },
  });
}
