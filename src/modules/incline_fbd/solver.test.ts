import { describe, expect, it } from 'vitest';
import { convert, percentGradeToDeg } from '../../core/units';
import { INCLINE_DEFAULTS } from './schema';
import { solveIncline, thetaToRad } from './solver';

describe('incline_fbd solver', () => {
  it('holds a crate on a shallow incline when tanθ < μ_s', () => {
    const r = solveIncline({ ...INCLINE_DEFAULTS, mode: 'incline', theta: 10, mu_s: 0.4, mu_k: 0.3, F_applied: 0, m: 5 });
    expect(r.ok).toBe(true);
    expect(r.status).toBe('STATIC');
    expect(r.values.find((v) => v.key === 'a')?.value).toBeCloseTo(0, 8);
  });

  it('slides with kinetic friction and matches a = g(sinθ − μ_k cosθ)', () => {
    const theta = 30;
    const mu_k = 0.1;
    const g = 9.8;
    const r = solveIncline({ ...INCLINE_DEFAULTS, theta, mu_s: 0.12, mu_k, g, F_applied: 0, m: 3 });
    const a = g * (Math.sin((theta * Math.PI) / 180) - mu_k * Math.cos((theta * Math.PI) / 180));
    expect(r.status).toBe('SLIDING');
    expect(r.values.find((v) => v.key === 'a')?.value).toBeCloseTo(a, 6);
  });

  it('detects lift-off and reverse-solves μ_s from impending slip', () => {
    const lift = solveIncline({ ...INCLINE_DEFAULTS, F_applied: 80, forceAngleDeg: 90, m: 2, g: 9.8 });
    expect(lift.status).toBe('LIFTOFF');
    const rev = solveIncline({ ...INCLINE_DEFAULTS, theta: 20, targetUnknown: 'mu_s' });
    expect(rev.values.find((v) => v.key === 'mu_s')?.value).toBeCloseTo(Math.tan((20 * Math.PI) / 180), 6);
  });

  it('converts grade and mph, and computes quadratic terminal speed', () => {
    expect(percentGradeToDeg(10)).toBeCloseTo((Math.atan(0.1) * 180) / Math.PI, 8);
    expect(thetaToRad(10, 'grade')).toBeCloseTo(Math.atan(0.1), 8);
    expect(convert(30, 'mph', 'm/s')).toBeCloseTo(13.4112, 4);
    const drag = solveIncline({
      ...INCLINE_DEFAULTS,
      mode: 'drag',
      m: 2,
      g: 10,
      Cd: 1,
      rho: 1,
      area: 1,
      dragKind: 'quadratic',
    });
    expect(drag.values.find((v) => v.key === 'v_terminal')?.value).toBeCloseTo(Math.sqrt(40), 6);
  });

  it('rejects non-positive mass', () => {
    const r = solveIncline({ ...INCLINE_DEFAULTS, m: 0 });
    expect(r.ok).toBe(false);
  });
});
