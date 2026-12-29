import { describe, expect, it } from 'vitest';
import {
  convert,
  conversionFence,
  formatSigFigs,
  parseBearing,
  percentGradeToDeg,
  propagateProduct,
  toSI,
} from './units';

describe('units', () => {
  it('converts railroad-track length and density fences', () => {
    expect(convert(1, 'g/cm³', 'kg/m³')).toBeCloseTo(1000, 9);
    expect(convert(36, 'km/h', 'm/s')).toBeCloseTo(10, 9);
    const fence = conversionFence(2.5, [
      { from: 'g/cm³', to: 'kg/m³' },
    ]);
    expect(fence.result).toBeCloseTo(2500, 9);
  });

  it('converts imperial length and force exactly', () => {
    expect(toSI(1, 'in')).toBeCloseTo(0.0254, 12);
    expect(toSI(1, 'lbf')).toBeCloseTo(4.4482216152605, 12);
    expect(convert(1, 'mi', 'ft')).toBeCloseTo(5280, 8);
  });

  it('parses compass bearings to CCW-from-east degrees', () => {
    expect(parseBearing('30° N of W')).toBeCloseTo(150, 8);
    expect(parseBearing('N 30° W')).toBeCloseTo(120, 8);
    expect(parseBearing('NE')).toBe(45);
    expect(parseBearing('30° S of E')).toBeCloseTo(330, 8);
  });

  it('converts percent grade with atan', () => {
    expect(percentGradeToDeg(100)).toBeCloseTo(45, 8);
    expect(percentGradeToDeg(0)).toBe(0);
  });

  it('formats sig figs and propagates product uncertainty', () => {
    expect(formatSigFigs(12.345, 3)).toBe('12.3');
    const p = propagateProduct({ value: 2, uncertainty: 0.1 }, { value: 4, uncertainty: 0.2 });
    expect(p.value).toBe(8);
    expect(p.uncertainty).toBeCloseTo(8 * Math.hypot(0.05, 0.05), 8);
  });
});
