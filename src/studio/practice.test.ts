import { describe, expect, it } from 'vitest';
import { gradePractice } from './practice';

describe('practice engine', () => {
  it('passes a close numeric guess with matching forces', () => {
    const g = gradePractice({
      predicted: 2.02,
      actual: 2.0,
      forceGuesses: [{ id: 'N', present: true, angleDeg: 90 }],
      expectedForces: [{ id: 'N', angleDeg: 90 }],
    });
    expect(g.passed).toBe(true);
  });

  it('fails a far numeric guess', () => {
    const g = gradePractice({
      predicted: 9,
      actual: 2,
      forceGuesses: [],
      expectedForces: [{ id: 'mg', angleDeg: 270 }],
    });
    expect(g.passed).toBe(false);
  });
});
