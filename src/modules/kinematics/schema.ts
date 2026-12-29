export type KinMode = 'track1d' | 'freefall' | 'catchup' | 'polynomial' | 'projectile' | 'circular' | 'relative';
export type KinUnknown = 'x' | 'v' | 'a' | 't' | 'range' | 'hmax' | 'v_ac' | 'heading';

export interface KinParams {
  mode: KinMode;
  x0: number;
  v0: number;
  a: number;
  t: number;
  h0: number;
  angleDeg: number;
  g: number;
  radius: number;
  speed: number;
  vBoat: number;
  vCurrent: number;
  vPlane: number;
  vWind: number;
  windFromDeg: number;
  v2: number;
  a2: number;
  x2: number;
  poly: [number, number, number, number];
  wallX: number;
  wallH: number;
  at: number;
  targetUnknown: KinUnknown;
}

export const KIN_DEFAULTS: KinParams = {
  mode: 'projectile',
  x0: 0,
  v0: 18,
  a: -9.8,
  t: 1.2,
  h0: 1.6,
  angleDeg: 38,
  g: 9.8,
  radius: 12,
  speed: 8,
  vBoat: 3.2,
  vCurrent: 1.1,
  vPlane: 70,
  vWind: 12,
  windFromDeg: 90,
  v2: 4,
  a2: 0,
  x2: 40,
  poly: [0, 3, 0.5, 0],
  wallX: 20,
  wallH: 2,
  at: 1.2,
  targetUnknown: 'range',
};

export const KIN_TARGETS: { id: KinUnknown; label: string }[] = [
  { id: 'x', label: 'position x' },
  { id: 'v', label: 'velocity v' },
  { id: 'a', label: 'acceleration a' },
  { id: 't', label: 'time t' },
  { id: 'range', label: 'projectile range' },
  { id: 'hmax', label: 'apex height' },
  { id: 'v_ac', label: '|v_AC| relative' },
  { id: 'heading', label: 'heading / drift angle' },
];
