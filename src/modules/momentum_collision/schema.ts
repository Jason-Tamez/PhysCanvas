export type CollisionMode = 'elastic' | 'inelastic' | 'restitution' | 'explosion' | 'glancing' | 'ballistic';
export type MomUnknown = 'v1f' | 'v2f' | 'e' | 'J' | 'vcm' | 'Kloss';

export interface MomParams {
  mode: CollisionMode;
  m1: number;
  m2: number;
  v1: number;
  v2: number;
  e: number;
  theta1Deg: number;
  theta2Deg: number;
  J: number;
  dt: number;
  Fpeak: number;
  targetUnknown: MomUnknown;
}

export const MOM_DEFAULTS: MomParams = {
  mode: 'elastic',
  m1: 1.2,
  m2: 0.8,
  v1: 3.5,
  v2: -1.0,
  e: 0.6,
  theta1Deg: 0,
  theta2Deg: 180,
  J: 4.5,
  dt: 0.02,
  Fpeak: 450,
  targetUnknown: 'v1f',
};

export const MOM_TARGETS: { id: MomUnknown; label: string }[] = [
  { id: 'v1f', label: 'v1 after' },
  { id: 'v2f', label: 'v2 after' },
  { id: 'e', label: 'restitution e' },
  { id: 'J', label: 'impulse J' },
  { id: 'vcm', label: 'center-of-mass speed' },
  { id: 'Kloss', label: 'KE lost' },
];
