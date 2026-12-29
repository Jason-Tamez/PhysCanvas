import { clean, mulberry32 } from '../../core/rng';
import { EQ_DEFAULTS, type EqParams } from './schema';

export function generateEquilibrium(seed: number): EqParams {
  const rng = mulberry32(seed);
  return {
    ...EQ_DEFAULTS,
    mode: 'beam',
    loads: [{ x: 2, F: clean(rng, [80, 100, 120, 160]) }],
    wUniform: 0,
  };
}
