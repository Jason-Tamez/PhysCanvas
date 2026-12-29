import type { EnergyParams } from './schema';
import { ENERGY_DEFAULTS } from './schema';

export const ENERGY_PRESETS: { id: string; title: string; prompt: string; params: EnergyParams }[] = [
  {
    id: 'coaster-drop',
    title: 'Yard coaster drop',
    prompt: 'A 1.5 kg cart starts from rest at 2.4 m and rolls to 0.40 m. Ignore friction and the spring. Find the speed at the bottom stretch.',
    params: { ...ENERGY_DEFAULTS, mu_k: 0, k: 0, xSpring: 0, Fconst: 0, dRough: 0, v1: 0 },
  },
  {
    id: 'spring-catch',
    title: 'Spring catch at the dock',
    prompt: 'The same cart hits a 180 N/m bumper and compresses it 12 cm after a short drop. Include the spring energy and find leftover speed if the track is level.',
    params: { ...ENERGY_DEFAULTS, h1: 0.5, h2: 0.5, mu_k: 0, dRough: 0, Fconst: 0 },
  },
  {
    id: 'rough-patch',
    title: 'Rough patch audit',
    prompt: 'A 0.80 m rough patch with μ_k = 0.15 sits on an otherwise smooth drop from 2.4 m to 0.40 m. Audit E_i + W_nc = E_f.',
    params: { ...ENERGY_DEFAULTS, k: 0, xSpring: 0, Fconst: 0 },
  },
  {
    id: 'loop-check',
    title: 'Loop-the-loop gate',
    prompt: 'A 0.35 m radius loop needs v ≥ sqrt(gR) at the top. Start from rest at 2.4 m and check whether the cart still has enough speed after the drop to 0.70 m.',
    params: { ...ENERGY_DEFAULTS, h2: 0.7, loopR: 0.35, k: 0, xSpring: 0, mu_k: 0, dRough: 0, Fconst: 0, targetUnknown: 'v' },
  },
];
