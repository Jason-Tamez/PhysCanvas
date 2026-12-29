import { degToRad, mag, radToDeg, wrapAngleDeg } from '../../core/math';
import { parseBearing } from '../../core/units';
import { check, fail, okResult, step, val } from '../../core/solverUtil';
import type { SolverResult } from '../../core/types';
import type { VectorSpec, VectorsParams } from './schema';

export interface CartVec {
  label: string;
  x: number;
  y: number;
  z: number;
  mag: number;
  angleDeg: number;
}

export function toCartesian(v: VectorSpec): CartVec | { error: string } {
  if (v.mode === 'cartesian') {
    const m = mag(v.x, v.y, v.z);
    return { label: v.label, x: v.x, y: v.y, z: v.z, mag: m, angleDeg: wrapAngleDeg(radToDeg(Math.atan2(v.y, v.x))) };
  }
  let angle = v.angleDeg;
  if (v.mode === 'bearing') {
    const parsed = parseBearing(v.bearing);
    if (parsed === null) return { error: `Could not parse bearing "${v.bearing}" for ${v.label}.` };
    angle = parsed;
  }
  if (!(v.mag >= 0) || !Number.isFinite(v.mag)) return { error: `|${v.label}| must be ≥ 0.` };
  const th = degToRad(angle);
  const x = v.mag * Math.cos(th);
  const y = v.mag * Math.sin(th);
  return { label: v.label, x, y, z: v.z || 0, mag: mag(v.mag, v.z || 0), angleDeg: wrapAngleDeg(angle) };
}

export function solveVectors(params: VectorsParams): SolverResult {
  const n = Math.max(1, Math.min(6, Math.round(params.count)));
  const carts: CartVec[] = [];
  for (let i = 0; i < n; i++) {
    const c = toCartesian(params.vectors[i]);
    if ('error' in c) return fail(c.error);
    carts.push(c);
  }

  const sign = params.operation === 'subtract' ? -1 : 1;
  const Rx = carts.reduce((s, v, i) => s + (i === 0 ? 1 : sign) * v.x, 0);
  const Ry = carts.reduce((s, v, i) => s + (i === 0 ? 1 : sign) * v.y, 0);
  const Rz = carts.reduce((s, v, i) => s + (i === 0 ? 1 : sign) * v.z, 0);
  const R = mag(Rx, Ry, Rz);
  const theta = wrapAngleDeg(radToDeg(Math.atan2(Ry, Rx)));

  const ia = Math.max(0, Math.min(n - 1, params.pairA));
  const ib = Math.max(0, Math.min(n - 1, params.pairB));
  const A = carts[ia];
  const B = carts[ib];
  const dot = A.x * B.x + A.y * B.y + A.z * B.z;
  const cx = A.y * B.z - A.z * B.y;
  const cy = A.z * B.x - A.x * B.z;
  const cz = A.x * B.y - A.y * B.x;
  const crossMag = mag(cx, cy, cz);
  const phi = A.mag * B.mag === 0 ? 0 : radToDeg(Math.acos(Math.max(-1, Math.min(1, dot / (A.mag * B.mag)))));

  const warnings: string[] = [];
  if (R < 1e-12) warnings.push('The resultant is the zero vector; direction is undefined.');

  const values = [
    val('Rx', 'R_x', Rx, ''),
    val('Ry', 'R_y', Ry, ''),
    val('Rz', 'R_z', Rz, ''),
    val('R', '|R|', R, ''),
    val('theta', 'θ_R', theta, 'deg'),
    val('dot', `${A.label}·${B.label}`, dot, ''),
    val('crossMag', `|${A.label}×${B.label}|`, crossMag, ''),
    val('phi', 'angle between pair', phi, 'deg'),
    val('A_mag', `|${A.label}|`, A.mag, ''),
    val('A_angle', `θ_${A.label}`, A.angleDeg, 'deg'),
    val('ux', 'unit A x', A.mag ? A.x / A.mag : 0, ''),
    val('uy', 'unit A y', A.mag ? A.y / A.mag : 0, ''),
  ];

  const target = params.targetUnknown;
  const targetVal = values.find((v) => v.key === target);
  if (params.targetUnknown === 'A_mag' && params.vectors[ia].mode === 'cartesian') {
    // already computed
  }

  const steps = [
    step('symbolic', 'Resolve each vector', 'V_x = |V| cos θ,   V_y = |V| sin θ,   V_z as given'),
    ...carts.map((v) =>
      step('numeric', `Components of ${v.label}`, `${v.label} = (${v.x.toFixed(4)}, ${v.y.toFixed(4)}, ${v.z.toFixed(4)})`),
    ),
    step('symbolic', 'Resultant by components', 'R_x = Σ V_x,  R_y = Σ V_y,  R_z = Σ V_z'),
    step('numeric', 'Resultant', `R = (${Rx.toFixed(4)}, ${Ry.toFixed(4)}, ${Rz.toFixed(4)}), |R| = ${R.toFixed(4)}`),
    step('symbolic', 'Dot product', 'A·B = A_x B_x + A_y B_y + A_z B_z = |A||B| cos φ'),
    step('numeric', 'Dot product', `${A.label}·${B.label} = ${dot.toFixed(4)}, φ = ${phi.toFixed(2)}°`),
    step('symbolic', 'Cross product', 'A×B = (A_y B_z − A_z B_y, A_z B_x − A_x B_z, A_x B_y − A_y B_x)'),
    step('numeric', 'Cross product', `${A.label}×${B.label} = (${cx.toFixed(4)}, ${cy.toFixed(4)}, ${cz.toFixed(4)})`),
  ];

  if (targetVal) {
    steps.push(step('check', `Target ${target}`, `${targetVal.label} = ${targetVal.formatted}`));
  }

  return okResult({
    status: R < 1e-12 ? 'EQUILIBRIUM' : 'UNIQUE',
    values,
    steps,
    warnings,
    sanity: [
      check('|R| matches components', Math.abs(R - mag(Rx, Ry, Rz)) < 1e-9, `|R| = ${R}`),
      check('|A×B| = |A||B|sinφ', Math.abs(crossMag - A.mag * B.mag * Math.sin((phi * Math.PI) / 180)) < 1e-6, `φ = ${phi}`),
    ],
    crossChecks: [
      check('Dot via magnitudes', Math.abs(dot - A.mag * B.mag * Math.cos((phi * Math.PI) / 180)) < 1e-6, 'A·B reconstructed'),
    ],
    geometry: {
      Rx, Ry, Rz, R, theta, cx, cy, cz, n,
      xs: carts.map((v) => v.x),
      ys: carts.map((v) => v.y),
      zs: carts.map((v) => v.z),
      layout: params.layout,
    },
  });
}
