import { describe, expect, it } from 'vitest';
import { convert, parseBearing } from '../../core/units';
import { VECTOR_DEFAULTS } from './schema';
import { solveVectors, toCartesian } from './solver';
import { VECTORS_PRESETS } from './presets';

describe('vectors solver', () => {
  it('adds two polar vectors and matches a hand resultant', () => {
    const r = solveVectors({
      ...VECTOR_DEFAULTS,
      count: 2,
      vectors: [
        { ...VECTOR_DEFAULTS.vectors[0], mode: 'polar', mag: 3, angleDeg: 0, z: 0 },
        { ...VECTOR_DEFAULTS.vectors[1], mode: 'polar', mag: 4, angleDeg: 90, z: 0 },
      ],
    });
    expect(r.ok).toBe(true);
    expect(r.values.find((v) => v.key === 'R')?.value).toBeCloseTo(5, 8);
    expect(r.values.find((v) => v.key === 'theta')?.value).toBeCloseTo(53.130102, 4);
  });

  it('computes 3D dot and cross products', () => {
    const r = solveVectors(VECTORS_PRESETS[2].params);
    expect(r.values.find((v) => v.key === 'dot')?.value).toBeCloseTo(4 * -1 + -1 * 3 + 2 * 2, 8);
    const cx = -1 * 2 - 2 * 3;
    const cy = 2 * -1 - 4 * 2;
    const cz = 4 * 3 - -1 * -1;
    expect(r.values.find((v) => v.key === 'crossMag')?.value).toBeCloseTo(Math.hypot(cx, cy, cz), 8);
  });

  it('parses bearings used by polar input', () => {
    expect(parseBearing('18° N of E')).toBeCloseTo(18, 6);
    const c = toCartesian({
      label: 'A',
      mode: 'bearing',
      mag: 10,
      angleDeg: 0,
      bearing: '30° N of W',
      x: 0,
      y: 0,
      z: 0,
    });
    expect('error' in c).toBe(false);
    if (!('error' in c)) {
      expect(c.x).toBeCloseTo(10 * Math.cos((150 * Math.PI) / 180), 8);
    }
  });

  it('flags a bad bearing and converts km/h independently', () => {
    const bad = solveVectors({
      ...VECTOR_DEFAULTS,
      count: 1,
      vectors: [{ ...VECTOR_DEFAULTS.vectors[0], mode: 'bearing', bearing: 'sideways' }],
    });
    expect(bad.ok).toBe(false);
    expect(convert(72, 'km/h', 'm/s')).toBeCloseTo(20, 8);
  });
});
