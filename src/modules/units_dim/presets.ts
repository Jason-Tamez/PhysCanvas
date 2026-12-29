import type { UnitsParams } from './schema';
import { UNITS_DEFAULTS } from './schema';

export const UNITS_PRESETS: { id: string; title: string; prompt: string; params: UnitsParams }[] = [
  {
    id: 'sap-density',
    title: 'Maple sap density fence',
    prompt: 'A hydrometer reads 1.04 g/cm³ for chilled sap. Convert that density into kg/m³ with a one-step railroad fence.',
    params: { ...UNITS_DEFAULTS, mode: 'convert', value: 1.04, fromUnit: 'g/cm³', toUnit: 'kg/m³' },
  },
  {
    id: 'bike-speed',
    title: 'Bike path speed fence',
    prompt: 'A cargo bike cruises at 27 km/h on a canal path. Convert the speed to m/s.',
    params: { ...UNITS_DEFAULTS, mode: 'convert', value: 27, fromUnit: 'km/h', toUnit: 'm/s' },
  },
  {
    id: 'force-check',
    title: 'Force dimension check',
    prompt: 'A student writes “net force equals mass.” Check whether those two sides share the same [M][L][T] dimensions.',
    params: { ...UNITS_DEFAULTS, mode: 'dimension', leftQty: 'force', rightQty: 'mass' },
  },
  {
    id: 'piano-tuners',
    title: 'Piano tuner Fermi estimate',
    prompt: 'Estimate a city count as 8 × 10^5 people, 0.002 tuners per person-year, and a 30-year career. Use the Fermi product of 800000, 0.002, and 30.',
    params: { ...UNITS_DEFAULTS, mode: 'fermi', fermiProduct: [800000, 0.002, 30], targetUnknown: 'order' },
  },
];
