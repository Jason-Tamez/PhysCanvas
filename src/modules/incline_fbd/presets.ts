import type { InclineParams } from './schema';
import { INCLINE_DEFAULTS } from './schema';

export interface InclinePreset {
  id: string;
  title: string;
  prompt: string;
  params: InclineParams;
}

export const INCLINE_PRESETS: InclinePreset[] = [
  {
    id: 'loading-ramp',
    title: 'Warehouse loading ramp',
    prompt:
      'A 12 kg parts bin sits on a 9% grade steel ramp. μ_s = 0.28 and μ_k = 0.18. Does the bin stay put, and if not, what is its acceleration down the ramp?',
    params: { ...INCLINE_DEFAULTS, mode: 'incline', m: 12, theta: 9, angleUnit: 'grade', mu_s: 0.28, mu_k: 0.18, F_applied: 0 },
  },
  {
    id: 'freight-elevator',
    title: 'Freight elevator scale',
    prompt:
      'A 70 kg technician stands on a scale in a freight elevator that speeds up upward at 1.4 m/s². What does the scale read?',
    params: { ...INCLINE_DEFAULTS, mode: 'elevator', m: 70, elevatorA: 1.4, targetUnknown: 'N' },
  },
  {
    id: 'banked-test-track',
    title: 'Banked test-track curve',
    prompt:
      'A proving-ground curve of radius 55 m is banked at 16°. μ_s = 0.40. Find the no-friction design speed and the safe speed window.',
    params: { ...INCLINE_DEFAULTS, mode: 'banked', theta: 16, angleUnit: 'deg', bankRadius: 55, mu_s: 0.4, bankSpeed: 22, m: 1100, targetUnknown: 'v_bank' },
  },
  {
    id: 'seed-drop-drag',
    title: 'Maple seed drop with drag',
    prompt:
      'A 0.012 kg instrumented seed falls from rest. Treat drag as quadratic with C_d = 1.1, ρ = 1.20 kg/m³, and area 0.0035 m². Estimate terminal speed.',
    params: { ...INCLINE_DEFAULTS, mode: 'drag', m: 0.012, dragKind: 'quadratic', Cd: 1.1, rho: 1.2, area: 0.0035, v0: 0, targetUnknown: 'v_terminal' },
  },
];
