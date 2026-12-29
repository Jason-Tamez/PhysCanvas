import { formatSigFigs } from './units';
import type { CheckItem, DerivationStep, SolvedValue, SolverResult, RegimeStatus, ThinkingProcess } from './types';
import { defaultThinking, emptyResult } from './types';

export function val(key: string, label: string, value: number, unit: string, sig = 3): SolvedValue {
  return { key, label, value, unit, formatted: `${formatSigFigs(value, sig)}${unit ? ` ${unit}` : ''}` };
}

export function step(
  kind: DerivationStep['kind'],
  title: string,
  expression: string,
  note?: string,
): DerivationStep {
  return { kind, title, expression, note };
}

export function check(label: string, pass: boolean, detail: string): CheckItem {
  return { label, pass, detail };
}

export function requirePositive(name: string, x: number): string | null {
  if (!Number.isFinite(x)) return `${name} must be a finite number.`;
  if (x <= 0) return `${name} must be greater than zero.`;
  return null;
}

export function requireFinite(name: string, x: number): string | null {
  if (!Number.isFinite(x)) return `${name} must be a finite number.`;
  return null;
}

export function okResult(partial: {
  status: RegimeStatus;
  values: SolvedValue[];
  steps: DerivationStep[];
  warnings?: string[];
  sanity?: CheckItem[];
  crossChecks?: CheckItem[];
  geometry?: SolverResult['geometry'];
  unique?: boolean;
  thinking?: Partial<ThinkingProcess>;
}): SolverResult {
  return {
    ok: true,
    status: partial.status,
    values: partial.values,
    steps: partial.steps,
    warnings: partial.warnings ?? [],
    sanity: partial.sanity ?? [],
    crossChecks: partial.crossChecks ?? [],
    geometry: partial.geometry ?? {},
    unique: partial.unique ?? true,
    thinking: defaultThinking(partial.thinking),
  };
}

export function fail(message: string, status: RegimeStatus = 'NOSOLUTION'): SolverResult {
  return emptyResult(message, status);
}

export function pickValue(result: SolverResult, key: string): number | undefined {
  return result.values.find((v) => v.key === key)?.value;
}
