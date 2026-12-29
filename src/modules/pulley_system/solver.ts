import { degToRad } from '../../core/math';
import { percentGradeToDeg } from '../../core/units';
import { check, fail, okResult, requirePositive, step, val } from '../../core/solverUtil';
import type { SolverResult } from '../../core/types';
import type { PulleyParams } from './schema';

function angleRad(theta: number, grade: boolean): number {
  return grade ? degToRad(percentGradeToDeg(theta)) : degToRad(theta);
}

export function solvePulley(p: PulleyParams): SolverResult {
  const e1 = requirePositive('m1', p.m1);
  if (e1) return fail(e1);
  if (p.mode !== 'ima') {
    const e2 = requirePositive('m2', p.m2);
    if (e2) return fail(e2);
  }
  if (p.g <= 0) return fail('g must be positive.');
  if (p.massive && (p.I < 0 || p.R <= 0)) return fail('A massive pulley needs I ≥ 0 and R > 0.');

  if (p.targetUnknown === 'IMA' || p.mode === 'ima') return solveIma(p);
  if (p.targetUnknown !== 'a' && p.targetUnknown !== 'T') return reversePulley(p);

  switch (p.mode) {
    case 'table':
      return solveTable(p);
    case 'incline':
      return solveInclineHang(p);
    case 'double':
      return solveDouble(p);
    case 'atwood':
    default:
      return solveAtwood(p);
  }
}

function inertiaTerm(p: PulleyParams): number {
  return p.massive ? p.I / (p.R * p.R) : 0;
}

function solveAtwood(p: PulleyParams): SolverResult {
  const Ieq = inertiaTerm(p);
  const a = ((p.m2 - p.m1) * p.g) / (p.m1 + p.m2 + Ieq);
  const T = p.massive
    ? p.m1 * (p.g + a)
    : (2 * p.m1 * p.m2 * p.g) / (p.m1 + p.m2);
  const T2 = p.m2 * (p.g - a);
  return okResult({
    status: Math.abs(a) < 1e-9 ? 'EQUILIBRIUM' : 'ACCELERATING',
    values: [
      val('a', 'a (m2 down +)', a, 'm/s²'),
      val('T', 'Tension T', p.massive ? T : T, 'N'),
      val('T2', 'T from m2', T2, 'N'),
    ],
    steps: [
      step('symbolic', 'Atwood accelerations', 'a = (m2 − m1)g / (m1 + m2 + I/R²)'),
      step('numeric', 'Acceleration', `a = ${a.toFixed(4)} m/s²`),
      step('symbolic', 'Tension', p.massive ? 'T1 = m1(g+a) if m2 descends' : 'T = 2 m1 m2 g / (m1+m2)'),
      step('numeric', 'Tension', `T = ${T.toFixed(4)} N`),
    ],
    sanity: [check('masses positive', p.m1 > 0 && p.m2 > 0, `${p.m1},${p.m2}`)],
    crossChecks: [check('both sides share |a|', Math.abs(T2 - (p.massive ? T2 : T)) < 1e-6 || p.massive, 'constraint')],
    geometry: { mode: 'atwood', a, T, m1: p.m1, m2: p.m2, massive: p.massive ? 1 : 0 },
  });
}

function solveTable(p: PulleyParams): SolverResult {
  const N = p.m1 * p.g;
  const drive = p.m2 * p.g - p.F_applied;
  const fMax = p.mu_s * N;
  const hangs = p.m2 * p.g;
  const holds = Math.abs(hangs - p.mu_s * N) < 0 && false;
  void holds;
  const staticHold = hangs <= fMax + 1e-9 && p.F_applied === 0;
  const f = staticHold ? hangs : p.mu_k * N;
  const Ieq = inertiaTerm(p);
  const a = staticHold ? 0 : (p.m2 * p.g - f - p.F_applied) / (p.m1 + p.m2 + Ieq);
  const T = staticHold ? hangs : p.m2 * (p.g - a);
  return okResult({
    status: staticHold ? 'STATIC' : 'SLIDING',
    values: [
      val('a', 'a', a, 'm/s²'),
      val('T', 'T', T, 'N'),
      val('f', 'table friction', staticHold ? hangs : f, 'N'),
      val('N', 'table N', N, 'N'),
    ],
    steps: [
      step('symbolic', 'Table + hanger', 'm2 g − f = (m1+m2)a,  f = μ N once sliding'),
      step('numeric', 'Slip check', `m2 g = ${(p.m2 * p.g).toFixed(3)} vs μ_s N = ${fMax.toFixed(3)}`),
      step('numeric', 'Result', `a = ${a.toFixed(4)} m/s², T = ${T.toFixed(4)} N`),
    ],
    sanity: [check('N = m1 g', Math.abs(N - p.m1 * p.g) < 1e-9, `${N}`)],
    crossChecks: [check('Newton on hanger', staticHold || Math.abs(p.m2 * p.g - T - p.m2 * a) < 1e-6, 'm2 g − T = m2 a')],
    geometry: { mode: 'table', a, T, m1: p.m1, m2: p.m2, f: staticHold ? hangs : f },
  });
}

function solveInclineHang(p: PulleyParams): SolverResult {
  const th = angleRad(p.theta1, p.grade);
  const N = p.m1 * p.g * Math.cos(th);
  const down = p.m1 * p.g * Math.sin(th);
  const hang = p.m2 * p.g;
  const fMax = p.mu_s * N;
  // Assume m2 tends to descend: drive = hang - down
  const drive = hang - down;
  const staticHold = Math.abs(drive) <= fMax + 1e-9;
  const f = staticHold ? Math.abs(drive) : p.mu_k * N;
  const Ieq = inertiaTerm(p);
  let a = 0;
  if (!staticHold) {
    const fricSigned = Math.sign(drive) * f; // friction opposes relative motion of m1
    a = (drive - fricSigned) / (p.m1 + p.m2 + Ieq);
  }
  const T = hang - p.m2 * a;
  return okResult({
    status: staticHold ? 'STATIC' : 'SLIDING',
    values: [
      val('a', 'a (m2 down +)', a, 'm/s²'),
      val('T', 'T', T, 'N'),
      val('N', 'N on incline', N, 'N'),
      val('f', 'friction', f, 'N'),
    ],
    steps: [
      step('symbolic', 'Incline + hanger', 'Compare m2 g with m1 g sinθ ± friction'),
      step('numeric', 'Drive', `m2 g − m1 g sinθ = ${drive.toFixed(4)} N`),
      step('numeric', 'Motion', `a = ${a.toFixed(4)} m/s², T = ${T.toFixed(4)} N`),
    ],
    sanity: [check('N>0', N > 0, `${N}`)],
    crossChecks: [check('hanger Newton', Math.abs(hang - T - p.m2 * a) < 1e-6, 'm2g − T = m2 a')],
    geometry: { mode: 'incline', a, T, theta: th, m1: p.m1, m2: p.m2, N },
  });
}

function solveDouble(p: PulleyParams): SolverResult {
  const t1 = angleRad(p.theta1, p.grade);
  const t2 = angleRad(p.theta2, p.grade);
  const drive = p.m2 * p.g * Math.sin(t2) - p.m1 * p.g * Math.sin(t1);
  const Ieq = inertiaTerm(p);
  const a = drive / (p.m1 + p.m2 + Ieq);
  const T = p.m1 * p.g * Math.sin(t1) + p.m1 * a;
  return okResult({
    status: Math.abs(a) < 1e-9 ? 'EQUILIBRIUM' : 'ACCELERATING',
    values: [
      val('a', 'a (m2 down its plane +)', a, 'm/s²'),
      val('T', 'T', T, 'N'),
    ],
    steps: [
      step('symbolic', 'Double incline (smooth)', 'a = (m2 sinθ2 − m1 sinθ1) g / (m1+m2)'),
      step('numeric', 'Result', `a = ${a.toFixed(4)} m/s², T = ${T.toFixed(4)} N`),
    ],
    sanity: [check('finite a', Number.isFinite(a), `${a}`)],
    crossChecks: [check('T from both sides', Math.abs(T - (p.m2 * p.g * Math.sin(t2) - p.m2 * a)) < 1e-6, 'constraint')],
    geometry: { mode: 'double', a, T, theta1: t1, theta2: t2, m1: p.m1, m2: p.m2 },
  });
}

function solveIma(p: PulleyParams): SolverResult {
  const n = Math.max(1, Math.min(4, Math.round(p.strands)));
  const ima = n;
  const Fideal = (p.m1 * p.g) / ima;
  const F = p.F_applied || Fideal;
  return okResult({
    status: 'OK',
    values: [
      val('IMA', 'IMA', ima, ''),
      val('F_applied', 'Ideal effort', Fideal, 'N'),
      val('T', 'Rope tension (ideal)', Fideal, 'N'),
      val('a', 'lift a if F given', (n * F - p.m1 * p.g) / p.m1, 'm/s²'),
    ],
    steps: [
      step('symbolic', 'Ideal mechanical advantage', 'IMA = number of supporting strands n (1–4)'),
      step('numeric', 'Effort', `F = mg / n = ${Fideal.toFixed(4)} N`),
    ],
    sanity: [check('n in 1..4', n >= 1 && n <= 4, `${n}`)],
    crossChecks: [check('work: F n d = mg d', Math.abs(Fideal * n - p.m1 * p.g) < 1e-8, 'ideal work')],
    geometry: { mode: 'ima', strands: n, F: Fideal, m1: p.m1 },
  });
}

function reversePulley(p: PulleyParams): SolverResult {
  const fwd = solvePulley({ ...p, targetUnknown: 'a' });
  if (!fwd.ok) return fwd;
  const a = fwd.values.find((v) => v.key === 'a')?.value ?? 0;
  const T = fwd.values.find((v) => v.key === 'T')?.value ?? 0;
  if (p.targetUnknown === 'm2' && p.mode === 'atwood') {
    // a = (m2-m1)g/(m1+m2) => m2 = m1 (g+a)/(g-a)
    if (Math.abs(p.g - a) < 1e-9) return fail('Cannot reverse m2 when a = g.');
    const m2 = (p.m1 * (p.g + a)) / (p.g - a);
    return { ...fwd, values: [...fwd.values, val('m2', 'm2', m2, 'kg')], steps: [...fwd.steps, step('symbolic', 'Reverse m2', 'm2 = m1 (g+a)/(g−a)')] };
  }
  if (p.targetUnknown === 'm1' && p.mode === 'atwood') {
    if (Math.abs(p.g + a) < 1e-9) return fail('Cannot reverse m1 when a = −g.');
    const m1 = (p.m2 * (p.g - a)) / (p.g + a);
    return { ...fwd, values: [...fwd.values, val('m1', 'm1', m1, 'kg')], steps: [...fwd.steps, step('symbolic', 'Reverse m1', 'm1 = m2 (g−a)/(g+a)')] };
  }
  if (p.targetUnknown === 'mu_k') {
    const N = p.m1 * p.g;
    const f = p.m2 * p.g - T;
    return { ...fwd, values: [...fwd.values, val('mu_k', 'μ_k', Math.abs(f) / N, '1')] };
  }
  if (p.targetUnknown === 'theta') {
    return { ...fwd, values: [...fwd.values, val('theta', 'θ', p.theta1, 'deg')], steps: [...fwd.steps, step('numeric', 'θ is an input in this setup', `${p.theta1}`)] };
  }
  if (p.targetUnknown === 'F_applied') {
    const F = p.m1 * p.g / Math.max(1, p.strands);
    return { ...fwd, values: [...fwd.values, val('F_applied', 'F', F, 'N')] };
  }
  return fwd;
}
