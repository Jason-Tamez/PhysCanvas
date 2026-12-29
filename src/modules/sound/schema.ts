export type SoundMode = 'pipe' | 'decibel' | 'doppler' | 'shock';
export type PipeKind = 'open' | 'closed';
export type SoundUnknown = 'f' | 'lambda' | 'beta' | 'intensity' | 'fobs' | 'mach';

export interface SoundParams {
  mode: SoundMode;
  pipe: PipeKind;
  L: number;
  n: number;
  vSound: number;
  I: number;
  beta: number;
  r: number;
  I0: number;
  fSource: number;
  vSource: number;
  vObs: number;
  sourceToward: boolean;
  obsToward: boolean;
  vObject: number;
  targetUnknown: SoundUnknown;
}

export const SOUND_DEFAULTS: SoundParams = {
  mode: 'doppler',
  pipe: 'open',
  L: 0.65,
  n: 1,
  vSound: 343,
  I: 1e-6,
  beta: 60,
  r: 4,
  I0: 1e-12,
  fSource: 640,
  vSource: 28,
  vObs: 0,
  sourceToward: true,
  obsToward: false,
  vObject: 420,
  targetUnknown: 'fobs',
};

export const SOUND_TARGETS: { id: SoundUnknown; label: string }[] = [
  { id: 'f', label: 'pipe frequency' },
  { id: 'lambda', label: 'wavelength' },
  { id: 'beta', label: 'sound level β' },
  { id: 'intensity', label: 'intensity I' },
  { id: 'fobs', label: 'observed Doppler f' },
  { id: 'mach', label: 'Mach number' },
];
