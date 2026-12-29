import { describe, expect, it } from 'vitest';
import { DEFAULT_SETTINGS, REFERENCE_CONSTANTS, resolveSigFigs } from './constants';

describe('constants', () => {
  it('exposes classroom defaults and reference inserts', () => {
    expect(DEFAULT_SETTINGS.g).toBe(9.8);
    expect(resolveSigFigs('auto', 4)).toBe(4);
    expect(resolveSigFigs(2)).toBe(2);
    expect(REFERENCE_CONSTANTS.some((c) => c.key === 'I0')).toBe(true);
  });
});
