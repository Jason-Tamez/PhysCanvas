import type { EqParams } from './schema';
import { EQ_DEFAULTS } from './schema';

export const EQ_PRESETS: { id: string; title: string; prompt: string; params: EqParams }[] = [
  {
    id: 'shop-beam',
    title: 'Shop mezzanine beam',
    prompt: 'A 4.0 m beam rests on a pin at the left and a roller at the right. Point loads of 200 N and 120 N sit at 1.5 m and 3.0 m, plus 40 N/m self-weight. Find Ay and By.',
    params: { ...EQ_DEFAULTS, mode: 'beam' },
  },
  {
    id: 'cantilever-sign',
    title: 'Cantilever shop sign',
    prompt: 'A 2.4 m fixed-wall arm carries 80 N/m plus a 150 N lantern at the tip. Find the wall shear and fixing moment.',
    params: {
      ...EQ_DEFAULTS,
      mode: 'beam',
      support: 'fixed',
      L: 2.4,
      rollerX: 2.4,
      wUniform: 80,
      loads: [{ x: 2.4, F: 150 }],
      targetUnknown: 'Mwall',
    },
  },
  {
    id: 'orchard-ladder',
    title: 'Orchard ladder lean',
    prompt: 'A 5.0 m, 12 kg ladder leans at 65° on a smooth wall. A 75 kg picker stands 2.2 m up the ladder. Find the minimum floor μ.',
    params: { ...EQ_DEFAULTS, mode: 'ladder', targetUnknown: 'mu' },
  },
  {
    id: 'tie-rod',
    title: 'Steel tie-rod stretch',
    prompt: 'A 1.20 m steel rod of area 4.0 cm² carries 8.00 kN. Y = 200 GPa. Find stress and elongation.',
    params: { ...EQ_DEFAULTS, mode: 'elasticity', targetUnknown: 'deltaL' },
  },
];
