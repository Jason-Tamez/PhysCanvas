import { describe, expect, it } from 'vitest';
import { convert } from '../../core/units';
import { UNITS_DEFAULTS } from './schema';
import { solveUnits } from './solver';

describe('units_dim solver', () => {
  it('converts g/cm³ to kg/m³ and km/h to m/s', () => {
    const d = solveUnits({ ...UNITS_DEFAULTS, value: 2.5, fromUnit: 'g/cm³', toUnit: 'kg/m³' });
    expect(d.values.find((v) => v.key === 'result')?.value).toBeCloseTo(2500, 8);
    const v = solveUnits({ ...UNITS_DEFAULTS, value: 36, fromUnit: 'km/h', toUnit: 'm/s' });
    expect(v.values.find((v) => v.key === 'result')?.value).toBeCloseTo(10, 8);
  });

  it('flags inconsistent dimensions and counts sig figs', () => {
    const bad = solveUnits({ ...UNITS_DEFAULTS, mode: 'dimension', leftQty: 'force', rightQty: 'mass' });
    expect(bad.status).toBe('INCONSISTENT');
    const sig = solveUnits({ ...UNITS_DEFAULTS, mode: 'sigfig', rawNumber: '12.50', uncertainty: 0.05 });
    expect(sig.values.find((v) => v.key === 'sig')?.value).toBe(4);
  });

  it('computes a Fermi order of magnitude and reverse target', () => {
    const f = solveUnits({ ...UNITS_DEFAULTS, mode: 'fermi', fermiProduct: [4, 0.3, 20], targetUnknown: 'order' });
    expect(f.values.find((v) => v.key === 'result')?.value).toBeCloseTo(24, 8);
    expect(convert(1, 'mi', 'km')).toBeCloseTo(1.609344, 8);
  });

  it('rejects incompatible families', () => {
    expect(solveUnits({ ...UNITS_DEFAULTS, fromUnit: 'kg', toUnit: 'm' }).ok).toBe(false);
  });
});
