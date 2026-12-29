export type FluidMode = 'buoyancy' | 'hydrostatic' | 'bernoulli' | 'hydraulic' | 'torricelli' | 'poiseuille';
export type FluidUnknown = 'Fb' | 'frac' | 'P' | 'v2' | 'F2' | 'd2';

export interface FluidParams {
  mode: FluidMode;
  m: number;
  rhoObj: number;
  rhoFluid: number;
  V: number;
  g: number;
  P0: number;
  h: number;
  d1: number;
  d2: number;
  h1: number;
  h2: number;
  P1: number;
  v1: number;
  A1: number;
  A2: number;
  F1: number;
  stroke1: number;
  viscosity: number;
  pipeL: number;
  dP: number;
  targetUnknown: FluidUnknown;
}

export const FLUID_DEFAULTS: FluidParams = {
  mode: 'buoyancy',
  m: 2.4,
  rhoObj: 600,
  rhoFluid: 1000,
  V: 0.004,
  g: 9.8,
  P0: 101325,
  h: 3.5,
  d1: 0.08,
  d2: 0.04,
  h1: 0,
  h2: 1.2,
  P1: 180000,
  v1: 1.5,
  A1: 0.002,
  A2: 0.02,
  F1: 150,
  stroke1: 0.12,
  viscosity: 1.0e-3,
  pipeL: 2.0,
  dP: 1500,
  targetUnknown: 'frac',
};

export const FLUID_TARGETS: { id: FluidUnknown; label: string }[] = [
  { id: 'Fb', label: 'buoyant force' },
  { id: 'frac', label: 'submerged fraction' },
  { id: 'P', label: 'pressure at depth' },
  { id: 'v2', label: 'Bernoulli speed v2' },
  { id: 'F2', label: 'hydraulic output force' },
  { id: 'd2', label: 'output piston travel' },
];
