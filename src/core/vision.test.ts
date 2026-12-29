import { describe, expect, it } from 'vitest';
import { buildVisionRequestBody, parseVisionResponseText, validateVisionJson } from './vision';

describe('vision validation', () => {
  it('accepts a strict valid payload', () => {
    const r = validateVisionJson({
      moduleId: 'incline_fbd',
      problemSummary: 'A crate on a ramp',
      extractedParams: { m: 4, thetaDeg: 18 },
      targetUnknown: 'a',
      confidenceNotes: 'mass and angle visible',
      missingInfo: ['mu_k'],
    });
    expect(r.ok).toBe(true);
  });

  it('rejects unknown modules and non-finite numbers', () => {
    expect(validateVisionJson({ moduleId: 'magic', problemSummary: 'x', extractedParams: {}, targetUnknown: 'a' }).ok).toBe(false);
    expect(
      validateVisionJson({
        moduleId: 'vectors',
        problemSummary: 'x',
        extractedParams: { m: Number.NaN },
        targetUnknown: 'R',
      }).ok,
    ).toBe(false);
  });

  it('parses fenced JSON and builds a request without embedding a key', () => {
    const parsed = parseVisionResponseText('```json\n{"moduleId":"sound","problemSummary":"siren","extractedParams":{"f":640},"targetUnknown":"fobs","confidenceNotes":"","missingInfo":[]}\n```');
    expect(parsed.ok).toBe(true);
    const body = buildVisionRequestBody('grok-2-vision-latest', 'abc123');
    expect(JSON.stringify(body)).not.toMatch(/sk-|api[_-]?key/i);
    expect(body.model).toBe('grok-2-vision-latest');
  });
});
