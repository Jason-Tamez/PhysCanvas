import { check, fail, okResult, requirePositive, step, val } from '../../core/solverUtil';
import type { RegimeStatus, SolverResult } from '../../core/types';
import type { FluidParams } from './schema';

export function solveFluids(p: FluidParams): SolverResult {
  if (p.g <= 0) return fail('g must be positive.');
  if (p.mode === 'hydrostatic') return solveHydro(p);
  if (p.mode === 'bernoulli') return solveBern(p);
  if (p.mode === 'hydraulic') return solveHyd(p);
  if (p.mode === 'torricelli') {
    if (p.h < 0) return fail('Depth cannot be negative.');
    const v = Math.sqrt(2 * p.g * p.h);
    return okResult({
      status: 'OK',
      values: [val('v', 'efflux speed', v, 'm/s')],
      steps: [step('symbolic', 'Torricelli', 'v = sqrt(2 g h)')],
      geometry: { mode: 'torricelli', v, h: p.h },
    });
  }
  if (p.mode === 'poiseuille') {
    const R = p.d1 / 2;
    if (R <= 0 || p.pipeL <= 0 || p.viscosity <= 0) return fail('Pipe radius, length, and viscosity must be positive.');
    const Q = (Math.PI * R ** 4 * p.dP) / (8 * p.viscosity * p.pipeL);
    const v = Q / (Math.PI * R * R);
    const Re = (p.rhoFluid * v * p.d1) / p.viscosity;
    return okResult({
      status: 'OK',
      values: [val('Q', 'volume flow', Q, 'm³/s'), val('v', 'mean speed', v, 'm/s'), val('Re', 'Reynolds', Re, '')],
      steps: [step('symbolic', 'Poiseuille', 'Q = π R⁴ ΔP / (8 η L)')],
      geometry: { mode: 'poiseuille', Q, Re },
    });
  }
  return solveBuoy(p);
}

function solveBuoy(p: FluidParams): SolverResult {
  const e = requirePositive('Object volume', p.V) || requirePositive('Fluid density', p.rhoFluid);
  if (e) return fail(e);
  const rhoObj = p.rhoObj || p.m / p.V;
  const W = (p.m || rhoObj * p.V) * p.g;
  let status: RegimeStatus = 'FLOATING';
  let frac = rhoObj / p.rhoFluid;
  if (rhoObj > p.rhoFluid + 1e-9) {
    status = 'SINKING';
    frac = 1;
  } else if (Math.abs(rhoObj - p.rhoFluid) < 1e-6) {
    status = 'NEUTRAL';
    frac = 1;
  }
  const Vsub = frac * p.V;
  const Fb = p.rhoFluid * Vsub * p.g;
  const apparent = Math.max(0, W - Fb);
  return okResult({
    status,
    values: [
      val('Fb', 'Buoyant force', Fb, 'N'),
      val('frac', 'Submerged fraction', frac, ''),
      val('W', 'Weight', W, 'N'),
      val('apparent', 'Apparent weight', status === 'SINKING' ? apparent : 0, 'N'),
    ],
    steps: [
      step('symbolic', 'Buoyancy', 'F_b = ρ_fluid V_sub g'),
      step('numeric', 'Float check', `ρ_obj/ρ_fluid = ${(rhoObj / p.rhoFluid).toFixed(4)} → ${status}`),
      step('numeric', 'Force', `F_b = ${Fb.toFixed(4)} N`),
    ],
    sanity: [check('frac in 0..1', frac >= 0 && frac <= 1 + 1e-9, `${frac}`)],
    crossChecks: [check('floating weight equals Fb', status !== 'FLOATING' || Math.abs(W - Fb) < 1e-6, 'W = Fb')],
    geometry: { mode: 'buoyancy', frac, Fb, status },
  });
}

function solveHydro(p: FluidParams): SolverResult {
  if (p.h < 0) return fail('Depth cannot be negative.');
  const P = p.P0 + p.rhoFluid * p.g * p.h;
  const depths = [0, 0.25, 0.5, 0.75, 1].map((f) => f * p.h);
  const pressures = depths.map((d) => p.P0 + p.rhoFluid * p.g * d);
  return okResult({
    status: 'OK',
    values: [val('P', 'P = P0 + ρgh', P, 'Pa'), val('gauge', 'gauge ρgh', P - p.P0, 'Pa')],
    steps: [
      step('symbolic', 'Hydrostatic / manometer', 'P = P0 + ρ g h'),
      step('numeric', 'Pressure', `P = ${P.toFixed(2)} Pa`),
    ],
    geometry: { mode: 'hydrostatic', P, h: p.h, depths, pressures },
  });
}

function solveBern(p: FluidParams): SolverResult {
  const e = requirePositive('d1', p.d1) || requirePositive('d2', p.d2);
  if (e) return fail(e);
  const A1 = Math.PI * (p.d1 / 2) ** 2;
  const A2 = Math.PI * (p.d2 / 2) ** 2;
  const v2 = (A1 * p.v1) / A2;
  const P2 = p.P1 + 0.5 * p.rhoFluid * (p.v1 * p.v1 - v2 * v2) + p.rhoFluid * p.g * (p.h1 - p.h2);
  if (p.targetUnknown === 'v2') {
    // already
  }
  return okResult({
    status: 'OK',
    values: [
      val('v2', 'v2', v2, 'm/s'),
      val('P2', 'P2', P2, 'Pa'),
      val('A1', 'A1', A1, 'm²'),
      val('A2', 'A2', A2, 'm²'),
    ],
    steps: [
      step('symbolic', 'Continuity', 'A1 v1 = A2 v2'),
      step('numeric', 'Speed', `v2 = ${v2.toFixed(4)} m/s`),
      step('symbolic', 'Bernoulli', 'P + ½ρv² + ρgh constant along a streamline'),
      step('numeric', 'P2', `P2 = ${P2.toFixed(2)} Pa`),
    ],
    sanity: [check('continuity', Math.abs(A1 * p.v1 - A2 * v2) < 1e-9, 'A v')],
    geometry: { mode: 'bernoulli', d1: p.d1, d2: p.d2, v1: p.v1, v2 },
  });
}

function solveHyd(p: FluidParams): SolverResult {
  const e = requirePositive('A1', p.A1) || requirePositive('A2', p.A2);
  if (e) return fail(e);
  const F2 = (p.F1 * p.A2) / p.A1;
  const d2 = (p.A1 * p.stroke1) / p.A2;
  const W = p.F1 * p.stroke1;
  if (p.targetUnknown === 'F2') {
    // already
  }
  return okResult({
    status: 'OK',
    values: [
      val('F2', 'F2', F2, 'N'),
      val('d2', 'd2', d2, 'm'),
      val('W', 'input work', W, 'J'),
      val('IMA', 'A2/A1', p.A2 / p.A1, ''),
    ],
    steps: [
      step('symbolic', 'Pascal', 'F1/A1 = F2/A2'),
      step('numeric', 'Force', `F2 = ${F2.toFixed(4)} N`),
      step('symbolic', 'Volume / work', 'A1 d1 = A2 d2,  F1 d1 = F2 d2'),
    ],
    crossChecks: [check('work conserved', Math.abs(p.F1 * p.stroke1 - F2 * d2) < 1e-6, 'W')],
    geometry: { mode: 'hydraulic', F1: p.F1, F2, A1: p.A1, A2: p.A2, d1: p.stroke1, d2 },
  });
}
