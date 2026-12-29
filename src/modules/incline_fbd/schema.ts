import type { CustomForce } from '../../core/types';

export type InclineMode = 'flat' | 'elevator' | 'banked' | 'stacked' | 'incline' | 'drag' | 'conical' | 'loop';
export type AngleUnit = 'deg' | 'rad' | 'grade';
export type DragKind = 'linear' | 'quadratic';

export type InclineUnknown =
  | 'a'
  | 'N'
  | 'f'
  | 'mu_k'
  | 'mu_s'
  | 'theta'
  | 'm'
  | 'F_applied'
  | 'v_terminal'
  | 'v_bank';

export interface InclineParams {
  mode: InclineMode;
  m: number;
  m2: number;
  theta: number;
  angleUnit: AngleUnit;
  mu_s: number;
  mu_k: number;
  F_applied: number;
  forceAngleDeg: number;
  g: number;
  elevatorA: number;
  bankRadius: number;
  bankSpeed: number;
  pullOnTop: boolean;
  dragKind: DragKind;
  bLinear: number;
  Cd: number;
  rho: number;
  area: number;
  v0: number;
  customForces: CustomForce[];
  signX: 'downRamp' | 'upRamp';
  loopRadius: number;
  loopSpeed: number;
  targetUnknown: InclineUnknown;
}

export const INCLINE_DEFAULTS: InclineParams = {
  mode: 'incline',
  m: 4,
  m2: 2.5,
  theta: 18,
  angleUnit: 'deg',
  mu_s: 0.35,
  mu_k: 0.22,
  F_applied: 0,
  forceAngleDeg: 0,
  g: 9.8,
  elevatorA: 1.2,
  bankRadius: 40,
  bankSpeed: 16,
  pullOnTop: true,
  dragKind: 'quadratic',
  bLinear: 0.8,
  Cd: 0.9,
  rho: 1.2,
  area: 0.4,
  v0: 0,
  customForces: [],
  signX: 'downRamp',
  loopRadius: 1.4,
  loopSpeed: 6,
  targetUnknown: 'a',
};

export const INCLINE_TARGETS: { id: InclineUnknown; label: string }[] = [
  { id: 'a', label: 'acceleration a' },
  { id: 'N', label: 'normal force N' },
  { id: 'f', label: 'friction f' },
  { id: 'mu_k', label: 'μ_k' },
  { id: 'mu_s', label: 'μ_s (slip threshold)' },
  { id: 'theta', label: 'incline angle θ' },
  { id: 'm', label: 'mass m' },
  { id: 'F_applied', label: 'applied force F' },
  { id: 'v_terminal', label: 'terminal speed' },
  { id: 'v_bank', label: 'design bank speed' },
];
