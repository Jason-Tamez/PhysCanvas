import { describe, expect, it } from 'vitest';
import { buildExplanation, thinkingCard } from './explainer';
import { solveVectors } from '../modules/vectors/solver';
import { VECTOR_DEFAULTS } from '../modules/vectors/schema';

describe('explainer', () => {
  it('builds concise and deep walkthroughs from a real solver result', () => {
    const result = solveVectors(VECTOR_DEFAULTS);
    const concise = buildExplanation('Vectors', 'Add two pulls.', result, 'concise');
    const deep = buildExplanation('Vectors', 'Add two pulls.', result, 'deep');
    expect(concise.beats.length).toBeGreaterThan(3);
    expect(deep.beats.some((b) => b.predictPrompt)).toBe(true);
    expect(concise.boxedAnswer.length).toBeGreaterThan(0);
    const card = thinkingCard(result);
    expect(card.clues.length).toBeGreaterThan(0);
    expect(card.verify.length).toBeGreaterThan(0);
  });
});
