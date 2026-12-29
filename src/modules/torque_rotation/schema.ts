import type { CustomForce } from '../../core/types';

export type InertiaShape =
  | 'point'
  | 'rod_center'
  | 'rod_end'
  | 'disk'
  | 'hoop'
  | 'solid_sphere'
  | 'hollow_sphere';

export type TorqueMode = 'lever' | 'inertia' | 'rolling' | 'power' | 'angmom';
export type TorqueUnknown = 'tau' | 'alpha' | 'I' | 'F' | 'r' | 'a_roll' | 'L';

export interface TorqueForce {
  label: string;
  F: number;
  r: number;
  thetaDeg: number;
}

export interface TorqueParams {
  mode: TorqueMode;
  forces: TorqueForce[];
  pivot: number;
  rodLength: number;
  mass: number;
  radius: number;
  shape: InertiaShape;
  parallelD: number;
  thetaIncline: number;
  g: number;
  omega: number;
  omega2: number;
  I2: number;
  dTheta: number;
  customForces: CustomForce[];
  targetUnknown: TorqueUnknown;
}

export const TORQUE_DEFAULTS: TorqueParams = {
  mode: 'lever',
  forces: [
    { label: 'F1', F: 12, r: 0.4, thetaDeg: 90 },
    { label: 'F2', F: 8, r: 0.25, thetaDeg: 70 },
    { label: 'F3', F: 0, r: 0.1, thetaDeg: 90 },
    { label: 'F4', F: 0, r: 0.1, thetaDeg: 90 },
  ],
  pivot: 0,
  rodLength: 1.2,
  mass: 2.5,
  radius: 0.18,
  shape: 'disk',
  parallelD: 0,
  thetaIncline: 20,
  g: 9.8,
  omega: 4,
  omega2: 0,
  I2: 0.08,
  dTheta: 1.2,
  customForces: [],
  targetUnknown: 'tau',
};

export const TORQUE_TARGETS: { id: TorqueUnknown; label: string }[] = [
  { id: 'tau', label: 'net torque τ' },
  { id: 'alpha', label: 'angular acceleration α' },
  { id: 'I', label: 'moment of inertia I' },
  { id: 'F', label: 'force F1' },
  { id: 'r', label: 'lever arm of F1' },
  { id: 'a_roll', label: 'rolling acceleration' },
  { id: 'L', label: 'angular momentum L' },
];

export function inertiaFactor(shape: InertiaShape): number {
  switch (shape) {
    case 'point':
      return 0;
    case 'rod_center':
      return 1 / 12;
    case 'rod_end':
      return 1 / 3;
    case 'disk':
      return 0.5;
    case 'hoop':
      return 1;
    case 'solid_sphere':
      return 0.4;
    case 'hollow_sphere':
      return 2 / 3;
  }
}
