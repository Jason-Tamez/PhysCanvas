import type { MomParams } from './schema';
import { MOM_DEFAULTS } from './schema';

export const MOM_PRESETS: { id: string; title: string; prompt: string; params: MomParams }[] = [
  {
    id: 'air-puck-elastic',
    title: 'Air-puck elastic kiss',
    prompt: 'A 1.20 kg puck at 3.50 m/s meets a 0.80 kg puck sliding the other way at 1.00 m/s. Treat the kiss as elastic and find both outgoing speeds.',
    params: { ...MOM_DEFAULTS, mode: 'elastic' },
  },
  {
    id: 'clay-catch',
    title: 'Clay catch on a rail',
    prompt: 'A 0.40 kg clay wad at 6.0 m/s sticks to a 0.60 kg cart at rest. Find the shared speed and the KE lost.',
    params: { ...MOM_DEFAULTS, mode: 'inelastic', m1: 0.4, m2: 0.6, v1: 6, v2: 0, targetUnknown: 'v1f' },
  },
  {
    id: 'partial-bounce',
    title: 'Partial bounce with e = 0.55',
    prompt: 'Two carts collide with e = 0.55. m1 = 1.5 kg at 2.2 m/s, m2 = 2.0 kg at rest. Find outgoing speeds.',
    params: { ...MOM_DEFAULTS, mode: 'restitution', m1: 1.5, m2: 2, v1: 2.2, v2: 0, e: 0.55 },
  },
  {
    id: 'skate-recoil',
    title: 'Skate recoil toss',
    prompt: 'Two skaters start at rest. One tosses a 4.5 N·s impulse. m1 = 55 kg, m2 = 48 kg. Find the recoil speeds.',
    params: { ...MOM_DEFAULTS, mode: 'explosion', m1: 55, m2: 48, J: 4.5, v1: 0, v2: 0 },
  },
];
