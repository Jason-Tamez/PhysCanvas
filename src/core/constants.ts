/** Global physics constants and classroom defaults. Pure TypeScript. */

export const G_PRESETS = [9.8, 9.81, 10] as const;
export const DEFAULT_G = 9.8;
export const G_NEWTON = 6.6743e-11;
export const M_EARTH = 5.972e24;
export const R_EARTH = 6.371e6;
export const RHO_WATER = 1000;
export const P_ATM = 101325;
export const V_SOUND_AIR = 343;
export const I0_SOUND = 1e-12;

export type SigFigMode = 2 | 3 | 4 | 'auto';
export type TeachingStyle = 'concise' | 'deep';
export type ThemeChoice = 'system' | 'chalkboard' | 'paper';
export type AxisX = 'upRamp' | 'downRamp';
export type AxisY = 'up' | 'down';
export type TorqueSign = 'ccw' | 'cw';

export interface PhysicsSettings {
  g: number;
  sigFigs: SigFigMode;
  axisX: AxisX;
  axisY: AxisY;
  torqueSign: TorqueSign;
  teachingStyle: TeachingStyle;
  theme: ThemeChoice;
}

export const DEFAULT_SETTINGS: PhysicsSettings = {
  g: DEFAULT_G,
  sigFigs: 3,
  axisX: 'downRamp',
  axisY: 'up',
  torqueSign: 'ccw',
  teachingStyle: 'concise',
  theme: 'system',
};

export const MATERIAL_FRICTION: { material: string; mu_s: number; mu_k: number }[] = [
  { material: 'rubber on dry concrete', mu_s: 1.0, mu_k: 0.8 },
  { material: 'steel on steel (dry)', mu_s: 0.74, mu_k: 0.57 },
  { material: 'wood on wood', mu_s: 0.4, mu_k: 0.2 },
  { material: 'ice on ice', mu_s: 0.1, mu_k: 0.03 },
  { material: 'Teflon on steel', mu_s: 0.04, mu_k: 0.04 },
];

export const INERTIA_FORMULAS: { shape: string; formula: string }[] = [
  { shape: 'point mass', formula: 'I = m r^2' },
  { shape: 'rod about center', formula: 'I = (1/12) m L^2' },
  { shape: 'rod about end', formula: 'I = (1/3) m L^2' },
  { shape: 'solid disk / cylinder', formula: 'I = (1/2) m R^2' },
  { shape: 'thin hoop', formula: 'I = m R^2' },
  { shape: 'solid sphere', formula: 'I = (2/5) m R^2' },
  { shape: 'thin spherical shell', formula: 'I = (2/3) m R^2' },
];

export const TRIG_IDENTITIES: { name: string; formula: string }[] = [
  { name: 'Pythagorean', formula: 'sin^2 θ + cos^2 θ = 1' },
  { name: 'tangent', formula: 'tan θ = sin θ / cos θ' },
  { name: 'double angle sine', formula: 'sin 2θ = 2 sin θ cos θ' },
  { name: 'small angle', formula: 'sin θ ≈ θ (θ in radians, |θ| ≪ 1)' },
];

export const REFERENCE_CONSTANTS: { key: string; label: string; value: string; insert?: number }[] = [
  { key: 'g', label: 'standard classroom g', value: '9.80 m/s²', insert: 9.8 },
  { key: 'G', label: 'Newton G', value: '6.6743×10⁻¹¹ N·m²/kg²', insert: G_NEWTON },
  { key: 'ME', label: 'Earth mass', value: '5.972×10²⁴ kg', insert: M_EARTH },
  { key: 'RE', label: 'Earth radius', value: '6.371×10⁶ m', insert: R_EARTH },
  { key: 'rho', label: 'fresh water density', value: '1000 kg/m³', insert: RHO_WATER },
  { key: 'Patm', label: 'standard atmosphere', value: '101325 Pa', insert: P_ATM },
  { key: 'vs', label: 'sound in dry air ~20°C', value: '343 m/s', insert: V_SOUND_AIR },
  { key: 'I0', label: 'hearing threshold I₀', value: '1.0×10⁻¹² W/m²', insert: I0_SOUND },
];

export function resolveSigFigs(mode: SigFigMode, auto = 3): number {
  return mode === 'auto' ? auto : mode;
}
