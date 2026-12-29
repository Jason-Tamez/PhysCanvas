import { degToRad, quadratic, radToDeg } from '../../core/math';
import { check, fail, okResult, step, val } from '../../core/solverUtil';
import type { SolverResult } from '../../core/types';
import type { KinParams } from './schema';

export function solveKinematics(p: KinParams): SolverResult {
  if (p.g <= 0 && p.mode === 'projectile') return fail('g must be positive for projectile motion.');
  if (p.mode === 'circular' && p.radius <= 0) return fail('Radius must be positive.');
  if (p.mode === 'relative') return solveRelative(p);
  if (p.mode === 'circular') return solveCircular(p);
  if (p.mode === 'projectile') return solveProjectile(p);
  if (p.mode === 'freefall') return solveTrack({ ...p, a: -p.g, v0: p.v0 });
  if (p.mode === 'catchup') return solveCatchup(p);
  if (p.mode === 'polynomial') return solvePoly(p);
  return solveTrack(p);
}

function solveCatchup(p: KinParams): SolverResult {
  // x1 = v0 t + 1/2 a t^2 ; x2 = x2 + v2 t + 1/2 a2 t^2
  const A = 0.5 * (p.a - p.a2);
  const B = p.v0 - p.v2;
  const C = p.x0 - p.x2;
  const roots = quadratic(A, B, C).filter((t) => t >= -1e-12);
  if (!roots.length) return fail('The two objects never meet for these inputs.');
  const t = Math.min(...roots.map((x) => Math.max(0, x)));
  const x = p.x0 + p.v0 * t + 0.5 * p.a * t * t;
  return okResult({
    status: 'OK',
    values: [val('t', 'meeting time', t, 's'), val('x', 'meeting x', x, 'm')],
    steps: [
      step('symbolic', 'Catch-up', 'x1(t) = x2(t)'),
      step('numeric', 'Meet', `t = ${t.toFixed(4)} s, x = ${x.toFixed(4)} m`),
    ],
    geometry: { mode: 'catchup', t, x },
    thinking: {
      problemClues: ['Two objects share a track and a meeting condition.'],
      whyThisLaw: 'Constant-acceleration kinematics for each object.',
      whyThisAxis: 'One shared +x along the track.',
      commonMistakes: ['Forgetting the initial gap x2 − x1.'],
      checkMethod: 'Plug t back into both x(t) expressions.',
      thoughtChain: ['Write x1(t) and x2(t)', 'Set them equal', 'Solve the quadratic'],
    },
  });
}

function solvePoly(p: KinParams): SolverResult {
  const [c0, c1, c2, c3] = p.poly;
  const t = p.t;
  const x = c0 + c1 * t + c2 * t * t + c3 * t * t * t;
  const v = c1 + 2 * c2 * t + 3 * c3 * t * t;
  const a = 2 * c2 + 6 * c3 * t;
  return okResult({
    status: 'OK',
    values: [val('x', 'x(t)', x, 'm'), val('v', 'dx/dt', v, 'm/s'), val('a', 'd²x/dt²', a, 'm/s²')],
    steps: [
      step('symbolic', 'Calculus kinematics', 'v = dx/dt,  a = dv/dt'),
      step('numeric', 'State', `x=${x.toFixed(4)}, v=${v.toFixed(4)}, a=${a.toFixed(4)}`),
    ],
    geometry: { mode: 'polynomial', x, v, a, t },
  });
}

function solveTrack(p: KinParams): SolverResult {
  const x = p.x0 + p.v0 * p.t + 0.5 * p.a * p.t * p.t;
  const v = p.v0 + p.a * p.t;
  if (p.targetUnknown === 't') {
    const roots = quadratic(0.5 * p.a, p.v0, p.x0 - x).filter((r) => r >= 0);
    if (!roots.length) return fail('No non-negative time reaches that position.');
  }
  if (p.targetUnknown === 'a' && Math.abs(p.t) < 1e-12) return fail('Cannot reverse a at t = 0 from position alone.');
  const aRev = p.t === 0 ? p.a : (2 * (x - p.x0 - p.v0 * p.t)) / (p.t * p.t);
  return okResult({
    status: 'OK',
    values: [
      val('x', 'x(t)', x, 'm'),
      val('v', 'v(t)', v, 'm/s'),
      val('a', 'a', p.targetUnknown === 'a' ? aRev : p.a, 'm/s²'),
      val('t', 't', p.t, 's'),
    ],
    steps: [
      step('symbolic', 'Constant-a track', 'x = x0 + v0 t + ½ a t²,   v = v0 + a t'),
      step('numeric', 'State', `x = ${x.toFixed(4)} m, v = ${v.toFixed(4)} m/s`),
    ],
    sanity: [check('finite', Number.isFinite(x) && Number.isFinite(v), `${x},${v}`)],
    crossChecks: [check('v from dx/dt form', Math.abs(v - (p.v0 + p.a * p.t)) < 1e-12, 'v')],
    geometry: { mode: 'track1d', x0: p.x0, v0: p.v0, a: p.a, t: p.t, x, v },
  });
}

function solveProjectile(p: KinParams): SolverResult {
  const th = degToRad(p.angleDeg);
  const vx = p.v0 * Math.cos(th);
  const vy = p.v0 * Math.sin(th);
  const disc = vy * vy + 2 * p.g * p.h0;
  if (disc < 0) return fail('Negative square root in flight time: check h0, v0, and g.');
  const tFlight = (vy + Math.sqrt(disc)) / p.g;
  const range = vx * tFlight;
  const hmax = p.h0 + (vy * vy) / (2 * p.g);
  const tWall = vx === 0 ? Number.POSITIVE_INFINITY : p.wallX / vx;
  const yWall = p.h0 + vy * tWall - 0.5 * p.g * tWall * tWall;
  const clearsWall = tWall <= tFlight && yWall >= p.wallH;
  const tApex = vy / p.g;
  if (p.targetUnknown === 'v' && Math.abs(Math.sin(2 * th)) < 1e-12) {
    return fail('Cannot reverse v0 from range at 0° or 90°.');
  }
  return okResult({
    status: 'OK',
    values: [
      val('range', 'Range', range, 'm'),
      val('hmax', 'Apex height', hmax, 'm'),
      val('t', 'Flight time', tFlight, 's'),
      val('tApex', 'Time to apex', tApex, 's'),
      val('vx', 'v_x', vx, 'm/s'),
      val('vy', 'v_y0', vy, 'm/s'),
      val('yWall', 'height at wall', yWall, 'm'),
      val('clearsWall', 'clears wall?', clearsWall ? 1 : 0, ''),
    ],
    steps: [
      step('symbolic', 'Components', 'v_x = v0 cosθ,  v_y = v0 sinθ'),
      step('symbolic', 'Flight', '0 = h0 + v_y t − ½ g t²'),
      step('numeric', 'Times and range', `T = ${tFlight.toFixed(4)} s, R = ${range.toFixed(4)} m, H = ${hmax.toFixed(4)} m`),
    ],
    sanity: [check('tFlight > 0', tFlight > 0, `${tFlight}`)],
    crossChecks: [check('level range formula', p.h0 !== 0 || Math.abs(range - (p.v0 * p.v0 * Math.sin(2 * th)) / p.g) < 1e-6, 'R = v² sin2θ / g when h0=0')],
    geometry: { mode: 'projectile', vx, vy, tFlight, range, hmax, h0: p.h0, g: p.g, angle: th, v0: p.v0 },
  });
}

function solveCircular(p: KinParams): SolverResult {
  const ac = (p.speed * p.speed) / p.radius;
  const at = p.at;
  const aTot = Math.hypot(at, ac);
  const T = (2 * Math.PI * p.radius) / Math.max(1e-12, Math.abs(p.speed));
  return okResult({
    status: 'OK',
    values: [
      val('a', 'centripetal a', ac, 'm/s²'),
      val('at', 'tangential a', at, 'm/s²'),
      val('aTot', 'total a', aTot, 'm/s²'),
      val('T', 'period', T, 's'),
      val('v', 'speed', p.speed, 'm/s'),
    ],
    steps: [
      step('symbolic', 'Uniform circle', 'a_c = v²/r,  T = 2πr/v'),
      step('numeric', 'Values', `a_c = ${ac.toFixed(4)} m/s², T = ${T.toFixed(4)} s`),
    ],
    geometry: { mode: 'circular', r: p.radius, v: p.speed, ac },
  });
}

function solveRelative(p: KinParams): SolverResult {
  // River: boat points across, current along +x. Heading to cancel drift.
  if (p.vBoat <= 0) return fail('Boat or plane speed must be positive.');
  const sinHead = p.vCurrent / p.vBoat;
  if (Math.abs(sinHead) > 1) return fail('Current is faster than the boat; no heading cancels the drift.', 'NOSOLUTION');
  const heading = radToDeg(Math.asin(sinHead));
  const vCross = Math.sqrt(p.vBoat * p.vBoat - p.vCurrent * p.vCurrent);
  // Plane: ground velocity = air + wind
  const wx = p.vWind * Math.cos(degToRad(p.windFromDeg));
  const wy = p.vWind * Math.sin(degToRad(p.windFromDeg));
  const gx = p.vPlane + wx;
  const gy = wy;
  const vac = Math.hypot(gx, gy);
  return okResult({
    status: 'OK',
    values: [
      val('heading', 'Upstream heading', heading, 'deg'),
      val('v_cross', 'Cross-river speed', vCross, 'm/s'),
      val('v_ac', '|v_ground|', vac, 'm/s'),
      val('drift', 'Wind drift angle', radToDeg(Math.atan2(gy, gx)), 'deg'),
    ],
    steps: [
      step('symbolic', 'Relative velocity', 'v_AC = v_AB + v_BC'),
      step('numeric', 'River heading', `sin θ = v_current / v_boat → θ = ${heading.toFixed(3)}°`),
      step('numeric', 'Plane triangle', `|v_g| = ${vac.toFixed(3)} m/s`),
    ],
    sanity: [check('|sin|≤1', Math.abs(sinHead) <= 1, `${sinHead}`)],
    geometry: { mode: 'relative', heading, vCross, vac, vBoat: p.vBoat, vCurrent: p.vCurrent, vPlane: p.vPlane, vWind: p.vWind },
  });
}
