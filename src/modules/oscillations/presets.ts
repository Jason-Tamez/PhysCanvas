import type { OscParams } from './schema';
import { OSC_DEFAULTS } from './schema';

export const OSC_PRESETS: { id: string; title: string; prompt: string; params: OscParams }[] = [
  {
    id: 'bench-spring',
    title: 'Bench spring cart',
    prompt: 'A 0.45 kg cart on a 28 N/m spring is released from 8.0 cm. Find T, f, and the energy.',
    params: { ...OSC_DEFAULTS, mode: 'spring_h' },
  },
  {
    id: 'hanging-spring',
    title: 'Hanging shop spring',
    prompt: 'The same spring hangs vertically. After the new equilibrium is chosen as x = 0, the period is unchanged. Confirm T.',
    params: { ...OSC_DEFAULTS, mode: 'spring_v', targetUnknown: 'T' },
  },
  {
    id: 'porch-pendulum',
    title: 'Porch simple pendulum',
    prompt: 'A 0.85 m porch pendulum swings with small amplitude. Find the period with g = 9.8.',
    params: { ...OSC_DEFAULTS, mode: 'simple', targetUnknown: 'T' },
  },
  {
    id: 'damped-door',
    title: 'Damped shop door closer',
    prompt: 'A closer has m = 0.45 kg, k = 28 N/m, and b = 0.15 N·s/m. Classify the damping and find ω_d.',
    params: { ...OSC_DEFAULTS, mode: 'damped', b: 0.15, targetUnknown: 'omega' },
  },
];
