import type { VectorsParams } from './schema';
import { VECTOR_DEFAULTS } from './schema';

export interface VectorsPreset {
  id: string;
  title: string;
  prompt: string;
  params: VectorsParams;
}

export const VECTORS_PRESETS: VectorsPreset[] = [
  {
    id: 'harbor-tug',
    title: 'Harbor tug pair',
    prompt:
      'Two harbor tugs pull a barge. Tug A hauls 6.0 units at 18° north of east. Tug B hauls 4.5 units at 25° west of north. Find the resultant pull and the angle it makes with east.',
    params: {
      ...VECTOR_DEFAULTS,
      count: 2,
      vectors: [
        { ...VECTOR_DEFAULTS.vectors[0], mag: 6, angleDeg: 18, mode: 'bearing', bearing: '18° N of E' },
        { ...VECTOR_DEFAULTS.vectors[1], mag: 4.5, angleDeg: 115, mode: 'bearing', bearing: '25° W of N' },
        ...VECTOR_DEFAULTS.vectors.slice(2),
      ],
    },
  },
  {
    id: 'survey-legs',
    title: 'Trail survey legs',
    prompt:
      'A surveyor walks three legs: 120 m east, then 80 m at 40° north of west, then 50 m south. What displacement closes the loop back to camp?',
    params: {
      ...VECTOR_DEFAULTS,
      count: 3,
      targetUnknown: 'R',
      vectors: [
        { ...VECTOR_DEFAULTS.vectors[0], mag: 120, angleDeg: 0, mode: 'polar' },
        { ...VECTOR_DEFAULTS.vectors[1], mag: 80, mode: 'bearing', bearing: '40° N of W', angleDeg: 140 },
        { ...VECTOR_DEFAULTS.vectors[2], mag: 50, angleDeg: 270, mode: 'polar', x: 0, y: -50, z: 0 },
        ...VECTOR_DEFAULTS.vectors.slice(3),
      ],
    },
  },
  {
    id: 'drone-3d',
    title: 'Drone hop in 3D',
    prompt:
      'A mapping drone flies displacement A = (4, −1, 2) and then B = (−1, 3, 2) in meters. Compute A·B, |A×B|, and the combined hop.',
    params: {
      ...VECTOR_DEFAULTS,
      count: 2,
      targetUnknown: 'dot',
      vectors: [
        { ...VECTOR_DEFAULTS.vectors[0], mode: 'cartesian', x: 4, y: -1, z: 2, mag: Math.hypot(4, 1, 2) },
        { ...VECTOR_DEFAULTS.vectors[1], mode: 'cartesian', x: -1, y: 3, z: 2, mag: Math.hypot(1, 3, 2) },
        ...VECTOR_DEFAULTS.vectors.slice(2),
      ],
    },
  },
  {
    id: 'kite-balance',
    title: 'Kite line balance',
    prompt:
      'Wind push 9.0 at 10°, lift 7.5 at 95°, and line tension unknown. If the kite is steady, the three vectors sum to zero. Enter the first two and inspect the opposite of their resultant as the implied tension.',
    params: {
      ...VECTOR_DEFAULTS,
      count: 2,
      targetUnknown: 'theta',
      vectors: [
        { ...VECTOR_DEFAULTS.vectors[0], mag: 9, angleDeg: 10, mode: 'polar' },
        { ...VECTOR_DEFAULTS.vectors[1], mag: 7.5, angleDeg: 95, mode: 'polar' },
        ...VECTOR_DEFAULTS.vectors.slice(2),
      ],
    },
  },
];
