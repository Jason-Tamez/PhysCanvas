export type OscMode = 'spring_h' | 'spring_v' | 'simple' | 'physical' | 'damped';
export type OscUnknown = 'omega' | 'f' | 'T' | 'E' | 'x' | 'k' | 'm';

export interface OscParams {
  mode: OscMode;
  m: number;
  k: number;
  A: number;
  phiDeg: number;
  L: number;
  g: number;
  I: number;
  d: number;
  b: number;
  t: number;
  targetUnknown: OscUnknown;
}

export const OSC_DEFAULTS: OscParams = {
  mode: 'spring_h',
  m: 0.45,
  k: 28,
  A: 0.08,
  phiDeg: 0,
  L: 0.85,
  g: 9.8,
  I: 0.12,
  d: 0.22,
  b: 0.15,
  t: 0.4,
  targetUnknown: 'T',
};

export const OSC_TARGETS: { id: OscUnknown; label: string }[] = [
  { id: 'omega', label: 'ω' },
  { id: 'f', label: 'frequency f' },
  { id: 'T', label: 'period T' },
  { id: 'E', label: 'energy E' },
  { id: 'x', label: 'x(t)' },
  { id: 'k', label: 'spring k' },
  { id: 'm', label: 'mass m' },
];
