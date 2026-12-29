import type { CustomForce } from '../../core/types';

export type EqMode = 'beam' | 'ladder' | 'elasticity' | 'hinged';
export type SupportKind = 'pin' | 'roller' | 'fixed';
export type EqUnknown = 'Ay' | 'By' | 'Ax' | 'Mwall' | 'Nfloor' | 'mu' | 'stress' | 'deltaL';

export interface PointLoad {
  x: number;
  F: number;
}

export interface EqParams {
  mode: EqMode;
  L: number;
  support: SupportKind;
  pinX: number;
  rollerX: number;
  loads: PointLoad[];
  wUniform: number;
  wTriMax: number;
  cableAngleDeg: number;
  appliedMoment: number;
  pivotX: number;
  ladderL: number;
  ladderTheta: number;
  personX: number;
  personM: number;
  ladderM: number;
  wallFrictionless: boolean;
  muFloor: number;
  g: number;
  area: number;
  forceAxial: number;
  L0: number;
  young: number;
  shearMod: number;
  bulkMod: number;
  dP: number;
  customForces: CustomForce[];
  targetUnknown: EqUnknown;
}

export const EQ_DEFAULTS: EqParams = {
  mode: 'beam',
  L: 4,
  support: 'pin',
  pinX: 0,
  rollerX: 4,
  loads: [
    { x: 1.5, F: 200 },
    { x: 3.0, F: 120 },
  ],
  wUniform: 40,
  wTriMax: 0,
  cableAngleDeg: 90,
  appliedMoment: 0,
  pivotX: 0,
  ladderL: 5,
  ladderTheta: 65,
  personX: 2.2,
  personM: 75,
  ladderM: 12,
  wallFrictionless: true,
  muFloor: 0.4,
  g: 9.8,
  area: 0.0004,
  forceAxial: 8000,
  L0: 1.2,
  young: 2.0e11,
  shearMod: 8.0e10,
  bulkMod: 1.6e11,
  dP: 2.0e6,
  customForces: [],
  targetUnknown: 'Ay',
};

export const EQ_TARGETS: { id: EqUnknown; label: string }[] = [
  { id: 'Ay', label: 'pin reaction Ay' },
  { id: 'By', label: 'roller reaction By' },
  { id: 'Ax', label: 'horizontal Ax' },
  { id: 'Mwall', label: 'fixed-wall moment' },
  { id: 'Nfloor', label: 'ladder floor normal' },
  { id: 'mu', label: 'ladder μ minimum' },
  { id: 'stress', label: 'axial stress' },
  { id: 'deltaL', label: 'elongation ΔL' },
];
