export type EnergyUnknown = 'v' | 'h2' | 'k' | 'mu_k' | 'Wnc' | 'F';

export interface EnergyParams {
  m: number;
  h1: number;
  h2: number;
  v1: number;
  k: number;
  xSpring: number;
  mu_k: number;
  dRough: number;
  loopR: number;
  g: number;
  Fconst: number;
  dx: number;
  dt: number;
  targetUnknown: EnergyUnknown;
}

export const ENERGY_DEFAULTS: EnergyParams = {
  m: 1.5,
  h1: 2.4,
  h2: 0.4,
  v1: 0,
  k: 180,
  xSpring: 0.12,
  mu_k: 0.15,
  dRough: 0.8,
  loopR: 0.35,
  g: 9.8,
  Fconst: 12,
  dx: 0.5,
  dt: 2,
  targetUnknown: 'v',
};

export const ENERGY_TARGETS: { id: EnergyUnknown; label: string }[] = [
  { id: 'v', label: 'speed at end' },
  { id: 'h2', label: 'final height h2' },
  { id: 'k', label: 'spring k' },
  { id: 'mu_k', label: 'μ_k of rough patch' },
  { id: 'Wnc', label: 'nonconservative work' },
  { id: 'F', label: 'constant force F' },
];
