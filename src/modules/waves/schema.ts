export type WaveMode = 'traveling' | 'standing' | 'superposition' | 'beats';
export type WaveUnknown = 'v' | 'lambda' | 'f' | 'n' | 'fbeat' | 'mu';

export interface WaveParams {
  mode: WaveMode;
  T: number;
  mu: number;
  f: number;
  lambda: number;
  L: number;
  n: number;
  A1: number;
  A2: number;
  f1: number;
  f2: number;
  phaseDeg: number;
  t: number;
  targetUnknown: WaveUnknown;
}

export const WAVE_DEFAULTS: WaveParams = {
  mode: 'traveling',
  T: 48,
  mu: 0.012,
  f: 80,
  lambda: 0.8,
  L: 1.2,
  n: 3,
  A1: 0.02,
  A2: 0.015,
  f1: 440,
  f2: 444,
  phaseDeg: 30,
  t: 0,
  targetUnknown: 'v',
};

export const WAVE_TARGETS: { id: WaveUnknown; label: string }[] = [
  { id: 'v', label: 'wave speed v' },
  { id: 'lambda', label: 'wavelength λ' },
  { id: 'f', label: 'frequency f' },
  { id: 'n', label: 'harmonic n' },
  { id: 'fbeat', label: 'beat frequency' },
  { id: 'mu', label: 'linear density μ' },
];
