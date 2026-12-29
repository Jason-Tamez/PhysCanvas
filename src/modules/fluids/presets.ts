import type { FluidParams } from './schema';
import { FLUID_DEFAULTS } from './schema';

export const FLUID_PRESETS: { id: string; title: string; prompt: string; params: FluidParams }[] = [
  {
    id: 'cedar-block',
    title: 'Cedar block in a tank',
    prompt: 'A 2.4 kg cedar block of volume 0.0040 m³ floats in fresh water. Find the submerged fraction and buoyant force.',
    params: { ...FLUID_DEFAULTS, mode: 'buoyancy' },
  },
  {
    id: 'cistern-gauge',
    title: 'Cistern wall gauge',
    prompt: 'A closed cistern holds water 3.5 m deep under 101325 Pa of air. Find the absolute pressure on a wall tap at the floor.',
    params: { ...FLUID_DEFAULTS, mode: 'hydrostatic', targetUnknown: 'P' },
  },
  {
    id: 'garden-nozzle',
    title: 'Garden hose nozzle',
    prompt: 'Water enters an 8.0 cm hose at 1.5 m/s and leaves a 4.0 cm nozzle. Find the nozzle speed and the pressure change if both ends share the same height.',
    params: { ...FLUID_DEFAULTS, mode: 'bernoulli', h1: 0, h2: 0, targetUnknown: 'v2' },
  },
  {
    id: 'shop-lift',
    title: 'Shop hydraulic lift',
    prompt: 'A 150 N input on a 0.0020 m² piston lifts against a 0.020 m² output piston. Find the output force and travel for a 12 cm input stroke.',
    params: { ...FLUID_DEFAULTS, mode: 'hydraulic', targetUnknown: 'F2' },
  },
];
