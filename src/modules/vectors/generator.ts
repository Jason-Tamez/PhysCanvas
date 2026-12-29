import { clean, mulberry32 } from '../../core/rng';
import { VECTOR_DEFAULTS, type VectorsParams } from './schema';

export function generateVectors(seed: number): VectorsParams {
  const rng = mulberry32(seed);
  const mag = clean(rng, [3, 4, 5, 6, 8]);
  const ang = clean(rng, [0, 30, 45, 90, 120]);
  return {
    ...VECTOR_DEFAULTS,
    count: 2,
    vectors: VECTOR_DEFAULTS.vectors.map((v, i) =>
      i === 0 ? { ...v, mag, angleDeg: ang, mode: 'polar' } : i === 1 ? { ...v, mag: mag + 1, angleDeg: ang + 60, mode: 'polar' } : v,
    ),
  };
}
