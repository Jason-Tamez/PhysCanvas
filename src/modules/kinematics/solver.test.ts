import { describe, expect, it } from 'vitest';
import { convert } from '../../core/units';
import { KIN_DEFAULTS } from './schema';
import { solveKinematics } from './solver';

describe('kinematics solver', () => {
  it('matches constant-a track equations', () => {
    const r = solveKinematics({ ...KIN_DEFAULTS, mode: 'track1d', x0: 2, v0: 3, a: 4, t: 2 });
    expect(r.values.find((v) => v.key === 'x')?.value).toBeCloseTo(2 + 6 + 8, 8);
    expect(r.values.find((v) => v.key === 'v')?.value).toBeCloseTo(11, 8);
  });

  it('computes level-ground projectile range v² sin2θ / g', () => {
    const v0 = 20;
    const ang = 30;
    const g = 10;
    const r = solveKinematics({ ...KIN_DEFAULTS, mode: 'projectile', v0, angleDeg: ang, h0: 0, g });
    const range = (v0 * v0 * Math.sin((2 * ang * Math.PI) / 180)) / g;
    expect(r.values.find((x) => x.key === 'range')?.value).toBeCloseTo(range, 6);
  });

  it('solves river heading and converts mph', () => {
    const r = solveKinematics({ ...KIN_DEFAULTS, mode: 'relative', vBoat: 5, vCurrent: 3 });
    expect(r.values.find((v) => v.key === 'heading')?.value).toBeCloseTo((Math.asin(0.6) * 180) / Math.PI, 6);
    expect(convert(60, 'mph', 'km/h')).toBeCloseTo(96.56064, 4);
  });

  it('rejects impossible river heading and zero radius', () => {
    expect(solveKinematics({ ...KIN_DEFAULTS, mode: 'relative', vBoat: 2, vCurrent: 3 }).ok).toBe(false);
    expect(solveKinematics({ ...KIN_DEFAULTS, mode: 'circular', radius: 0 }).ok).toBe(false);
  });
});
