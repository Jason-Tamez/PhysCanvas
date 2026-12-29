/**
 * Vision JSON contract and strict validation.
 * Pure TypeScript — no React Native imports, no hardcoded API keys.
 */
export const MODULE_IDS = [
  'units_dim',
  'vectors',
  'kinematics',
  'incline_fbd',
  'pulley_system',
  'work_energy',
  'momentum_collision',
  'torque_rotation',
  'equilibrium_beam',
  'gravitation_orbit',
  'fluids',
  'oscillations',
  'waves',
  'sound',
] as const;

export type VisionModuleId = (typeof MODULE_IDS)[number];

export interface VisionExtraction {
  moduleId: VisionModuleId;
  problemSummary: string;
  extractedParams: Record<string, number | string | boolean>;
  targetUnknown: string;
  confidenceNotes: string;
  missingInfo: string[];
}

export interface VisionConfig {
  baseUrl: string;
  model: string;
  apiKey: string;
}

export const DEFAULT_VISION_BASE = 'https://api.x.ai/v1';
export const DEFAULT_VISION_MODEL = 'grok-2-vision-latest';

export function isModuleId(x: unknown): x is VisionModuleId {
  return typeof x === 'string' && (MODULE_IDS as readonly string[]).includes(x);
}

export function validateVisionJson(raw: unknown): { ok: true; value: VisionExtraction } | { ok: false; error: string } {
  if (!raw || typeof raw !== 'object') return { ok: false, error: 'Vision output must be a JSON object.' };
  const o = raw as Record<string, unknown>;
  if (!isModuleId(o.moduleId)) return { ok: false, error: 'moduleId is missing or not a known module.' };
  if (typeof o.problemSummary !== 'string' || !o.problemSummary.trim()) {
    return { ok: false, error: 'problemSummary must be a non-empty string.' };
  }
  if (!o.extractedParams || typeof o.extractedParams !== 'object' || Array.isArray(o.extractedParams)) {
    return { ok: false, error: 'extractedParams must be an object.' };
  }
  const params: Record<string, number | string | boolean> = {};
  for (const [k, v] of Object.entries(o.extractedParams as Record<string, unknown>)) {
    if (typeof v === 'number') {
      if (!Number.isFinite(v)) return { ok: false, error: `extractedParams.${k} is not a finite number.` };
      params[k] = v;
    } else if (typeof v === 'string' || typeof v === 'boolean') {
      params[k] = v;
    } else {
      return { ok: false, error: `extractedParams.${k} has an unsupported type.` };
    }
  }
  if (typeof o.targetUnknown !== 'string' || !o.targetUnknown.trim()) {
    return { ok: false, error: 'targetUnknown must be a non-empty string.' };
  }
  const missing = Array.isArray(o.missingInfo) ? o.missingInfo.filter((x) => typeof x === 'string') : [];
  return {
    ok: true,
    value: {
      moduleId: o.moduleId,
      problemSummary: o.problemSummary.trim(),
      extractedParams: params,
      targetUnknown: o.targetUnknown.trim(),
      confidenceNotes: typeof o.confidenceNotes === 'string' ? o.confidenceNotes : '',
      missingInfo: missing as string[],
    },
  };
}

export function buildVisionRequestBody(model: string, imageBase64: string, mime = 'image/jpeg') {
  return {
    model,
    temperature: 0,
    response_format: { type: 'json_object' },
    messages: [
      {
        role: 'system',
        content:
          'Extract a physics problem into JSON only. Keys: moduleId, problemSummary, extractedParams, targetUnknown, confidenceNotes, missingInfo. Use SI numbers. Do not invent values that are not in the photo.',
      },
      {
        role: 'user',
        content: [
          { type: 'text', text: 'Read this problem photo and return the JSON schema only.' },
          { type: 'image_url', image_url: { url: `data:${mime};base64,${imageBase64}` } },
        ],
      },
    ],
  };
}

export function parseVisionResponseText(text: string): { ok: true; value: VisionExtraction } | { ok: false; error: string } {
  try {
    const trimmed = text.trim().replace(/^```json\s*/i, '').replace(/```$/, '');
    return validateVisionJson(JSON.parse(trimmed));
  } catch {
    return { ok: false, error: 'Vision response was not valid JSON.' };
  }
}
