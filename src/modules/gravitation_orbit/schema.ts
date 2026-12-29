export type BodyName = 'Earth' | 'Moon' | 'Sun' | 'Mars' | 'Jupiter' | 'custom';
export type OrbitMode = 'twobody' | 'threebody' | 'circular' | 'elliptical' | 'interior';
export type OrbitUnknown = 'F' | 'v' | 'T' | 'g' | 'U' | 'vesc' | 'r';

export interface OrbitParams {
  mode: OrbitMode;
  body: BodyName;
  M: number;
  m: number;
  r: number;
  a: number;
  e: number;
  customM: number;
  G: number;
  m3: number;
  r3: number;
  targetUnknown: OrbitUnknown;
}

export const BODY_MASS: Record<Exclude<BodyName, 'custom'>, number> = {
  Earth: 5.972e24,
  Moon: 7.342e22,
  Sun: 1.98847e30,
  Mars: 6.4171e23,
  Jupiter: 1.8982e27,
};

export const BODY_RADIUS: Record<Exclude<BodyName, 'custom'>, number> = {
  Earth: 6.371e6,
  Moon: 1.737e6,
  Sun: 6.957e8,
  Mars: 3.3895e6,
  Jupiter: 6.9911e7,
};

export const ORBIT_DEFAULTS: OrbitParams = {
  mode: 'circular',
  body: 'Earth',
  M: BODY_MASS.Earth,
  m: 420,
  r: 6.771e6,
  a: 7.0e6,
  e: 0.1,
  customM: 1e24,
  G: 6.6743e-11,
  m3: 7.342e22,
  r3: 3.84e8,
  targetUnknown: 'v',
};

export const ORBIT_TARGETS: { id: OrbitUnknown; label: string }[] = [
  { id: 'F', label: 'gravitational force' },
  { id: 'v', label: 'orbital speed' },
  { id: 'T', label: 'period' },
  { id: 'g', label: 'g(r)' },
  { id: 'U', label: 'potential energy' },
  { id: 'vesc', label: 'escape speed' },
  { id: 'r', label: 'orbital radius' },
];
