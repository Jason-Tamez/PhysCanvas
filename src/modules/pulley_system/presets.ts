import type { PulleyParams } from './schema';
import { PULLEY_DEFAULTS } from './schema';

export interface PulleyPreset {
  id: string;
  title: string;
  prompt: string;
  params: PulleyParams;
}

export const PULLEY_PRESETS: PulleyPreset[] = [
  {
    id: 'shop-atwood',
    title: 'Shop Atwood pair',
    prompt: 'Two calibration masses, 1.80 kg and 2.20 kg, hang from a light shop pulley. Find a and T.',
    params: { ...PULLEY_DEFAULTS, mode: 'atwood', m1: 1.8, m2: 2.2, massive: false },
  },
  {
    id: 'lab-table',
    title: 'Lab table and hanger',
    prompt: 'A 0.60 kg cart on a level track (μ_k = 0.08) is tied to a 0.25 kg hanger. Find the acceleration after release.',
    params: { ...PULLEY_DEFAULTS, mode: 'table', m1: 0.6, m2: 0.25, mu_k: 0.08, mu_s: 0.12 },
  },
  {
    id: 'ramp-bucket',
    title: 'Ramp cart and sand bucket',
    prompt: 'A 3.5 kg cart on a 12% grade ramp is linked to a 2.0 kg sand bucket. μ_k = 0.10. Which way does the system accelerate?',
    params: { ...PULLEY_DEFAULTS, mode: 'incline', m1: 3.5, m2: 2.0, theta1: 12, grade: true, mu_k: 0.1, mu_s: 0.16 },
  },
  {
    id: 'four-strand-hoist',
    title: 'Four-strand piano hoist',
    prompt: 'A 180 kg crate is lifted with an ideal 4-strand pulley. What effort holds it, and what is the IMA?',
    params: { ...PULLEY_DEFAULTS, mode: 'ima', m1: 180, strands: 4, targetUnknown: 'IMA' },
  },
];
