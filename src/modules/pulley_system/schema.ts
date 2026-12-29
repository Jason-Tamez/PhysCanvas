import type { CustomForce } from '../../core/types';

export type PulleyMode = 'atwood' | 'table' | 'incline' | 'double' | 'ima';

export type PulleyUnknown = 'a' | 'T' | 'm1' | 'm2' | 'mu_k' | 'theta' | 'F_applied' | 'IMA';

export interface PulleyParams {
  mode: PulleyMode;
  m1: number;
  m2: number;
  theta1: number;
  theta2: number;
  grade: boolean;
  mu_k: number;
  mu_s: number;
  g: number;
  I: number;
  R: number;
  massive: boolean;
  strands: number;
  F_applied: number;
  customForces: CustomForce[];
  targetUnknown: PulleyUnknown;
}

export const PULLEY_DEFAULTS: PulleyParams = {
  mode: 'atwood',
  m1: 2.4,
  m2: 3.1,
  theta1: 25,
  theta2: 40,
  grade: false,
  mu_k: 0.12,
  mu_s: 0.2,
  g: 9.8,
  I: 0.02,
  R: 0.08,
  massive: false,
  strands: 2,
  F_applied: 0,
  customForces: [],
  targetUnknown: 'a',
};

export const PULLEY_TARGETS: { id: PulleyUnknown; label: string }[] = [
  { id: 'a', label: 'acceleration a' },
  { id: 'T', label: 'tension T' },
  { id: 'm1', label: 'mass m1' },
  { id: 'm2', label: 'mass m2' },
  { id: 'mu_k', label: 'μ_k' },
  { id: 'theta', label: 'incline θ' },
  { id: 'F_applied', label: 'applied F' },
  { id: 'IMA', label: 'ideal mechanical advantage' },
];
