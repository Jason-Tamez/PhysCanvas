import { clean, mulberry32, pick } from '../../core/rng';
import { UNITS_DEFAULTS, type UnitsParams } from './schema';

export function generateUnits(seed: number): UnitsParams {
  const rng = mulberry32(seed);
  const pair = pick(rng, [
    { from: 'g/cm³', to: 'kg/m³', value: 1.2 },
    { from: 'km/h', to: 'm/s', value: 36 },
    { from: 'cm²', to: 'm²', value: 250 },
  ]);
  return { ...UNITS_DEFAULTS, mode: 'convert', value: pair.value * clean(rng, [1, 2]), fromUnit: pair.from, toUnit: pair.to };
}
