/**
 * Bidirectional exact SI conversions, bearings, sig-figs, and uncertainty.
 * Pure TypeScript — no React Native imports.
 */
import { degToRad, radToDeg } from './math';

export type UnitFamily =
  | 'length'
  | 'area'
  | 'volume'
  | 'mass'
  | 'time'
  | 'speed'
  | 'acceleration'
  | 'force'
  | 'energy'
  | 'power'
  | 'pressure'
  | 'density'
  | 'frequency'
  | 'decibel'
  | 'angle'
  | 'dimensionless';

export interface UnitDef {
  id: string;
  family: UnitFamily;
  toSI: number;
  label: string;
}

const U = (id: string, family: UnitFamily, toSI: number, label = id): UnitDef => ({
  id,
  family,
  toSI,
  label,
});

/** Exact factors. Length uses the international inch/foot/mile. */
export const UNITS: UnitDef[] = [
  U('m', 'length', 1),
  U('cm', 'length', 0.01),
  U('mm', 'length', 0.001),
  U('km', 'length', 1000),
  U('in', 'length', 0.0254),
  U('ft', 'length', 0.3048),
  U('mi', 'length', 1609.344),

  U('m²', 'area', 1, 'm²'),
  U('cm²', 'area', 1e-4),
  U('mm²', 'area', 1e-6),
  U('km²', 'area', 1e6),
  U('in²', 'area', 0.0254 ** 2),
  U('ft²', 'area', 0.3048 ** 2),
  U('mi²', 'area', 1609.344 ** 2),

  U('m³', 'volume', 1),
  U('cm³', 'volume', 1e-6),
  U('L', 'volume', 0.001),
  U('mL', 'volume', 1e-6),
  U('gal', 'volume', 0.003785411784),
  U('ft³', 'volume', 0.3048 ** 3),

  U('kg', 'mass', 1),
  U('g', 'mass', 0.001),
  U('lb', 'mass', 0.45359237),

  U('s', 'time', 1),
  U('min', 'time', 60),
  U('hr', 'time', 3600),
  U('yr', 'time', 365.25 * 86400),

  U('m/s', 'speed', 1),
  U('km/h', 'speed', 1000 / 3600),
  U('mph', 'speed', 1609.344 / 3600),
  U('ft/s', 'speed', 0.3048),

  U('m/s²', 'acceleration', 1),
  U('ft/s²', 'acceleration', 0.3048),
  U('g', 'acceleration', 9.80665),

  U('N', 'force', 1),
  U('kN', 'force', 1000),
  U('lbf', 'force', 4.4482216152605),

  U('J', 'energy', 1),
  U('kJ', 'energy', 1000),
  U('cal', 'energy', 4.184),
  U('kcal', 'energy', 4184),

  U('W', 'power', 1),
  U('kW', 'power', 1000),
  U('hp', 'power', 745.69987158227022),

  U('Pa', 'pressure', 1),
  U('kPa', 'pressure', 1000),
  U('atm', 'pressure', 101325),
  U('psi', 'pressure', 6894.757293168),

  U('kg/m³', 'density', 1),
  U('g/cm³', 'density', 1000),

  U('Hz', 'frequency', 1),
  U('kHz', 'frequency', 1000),
  U('rpm', 'frequency', 1 / 60),

  U('dB', 'decibel', 1),

  U('deg', 'angle', Math.PI / 180),
  U('rad', 'angle', 1),
  U('% grade', 'angle', Number.NaN),

  U('1', 'dimensionless', 1),
];

const BY_ID = new Map(UNITS.map((u) => [u.id, u]));

export function getUnit(id: string): UnitDef {
  const u = BY_ID.get(id);
  if (!u) throw new Error(`Unknown unit: ${id}`);
  return u;
}

export function unitsFor(family: UnitFamily): UnitDef[] {
  return UNITS.filter((u) => u.family === family);
}

export function percentGradeToDeg(grade: number): number {
  return radToDeg(Math.atan(grade / 100));
}

export function degToPercentGrade(deg: number): number {
  return Math.tan(degToRad(deg)) * 100;
}

export function toSI(value: number, unitId: string): number {
  if (unitId === '% grade') return degToRad(percentGradeToDeg(value));
  const u = getUnit(unitId);
  if (u.family === 'decibel') return value;
  return value * u.toSI;
}

export function fromSI(siValue: number, unitId: string): number {
  if (unitId === '% grade') return degToPercentGrade(radToDeg(siValue));
  const u = getUnit(unitId);
  if (u.family === 'decibel') return siValue;
  return siValue / u.toSI;
}

export function convert(value: number, from: string, to: string): number {
  const a = getUnit(from);
  const b = getUnit(to);
  if (from === '% grade' || to === '% grade') {
    const rad = toSI(value, from);
    return fromSI(rad, to);
  }
  if (a.family !== b.family) {
    throw new Error(`Cannot convert ${from} (${a.family}) to ${to} (${b.family})`);
  }
  return fromSI(toSI(value, from), to);
}

/**
 * Parse compass / surveying bearings into a standard math angle:
 * degrees CCW from +x (east).
 *
 * Examples:
 *   "30° N of W" → 150°
 *   "N 30° W"    → 120°
 *   "NE"         → 45°
 */
export function parseBearing(input: string): number | null {
  const s = input.trim().replace(/degrees?/gi, '°').replace(/\s+/g, ' ');
  if (!s) return null;

  const card: Record<string, number> = {
    E: 0,
    EAST: 0,
    NE: 45,
    NORTHEAST: 45,
    N: 90,
    NORTH: 90,
    NW: 135,
    NORTHWEST: 135,
    W: 180,
    WEST: 180,
    SW: 225,
    SOUTHWEST: 225,
    S: 270,
    SOUTH: 270,
    SE: 315,
    SOUTHEAST: 315,
  };

  const compact = s.toUpperCase().replace(/°/g, '').replace(/\s+/g, '');
  if (card[compact] !== undefined) return card[compact];

  const of = s.match(
    /^([+-]?\d+(?:\.\d+)?)\s*°?\s*([NSEW]|north|south|east|west)\s+of\s+([NSEW]|north|south|east|west)$/i,
  );
  if (of) {
    const ang = Number(of[1]);
    const toward = of[2][0].toUpperCase();
    const from = of[3][0].toUpperCase();
    return bearingFromOf(ang, toward, from);
  }

  const survey = s.match(
    /^([NSEW]|north|south|east|west)\s*([+-]?\d+(?:\.\d+)?)\s*°?\s*([NSEW]|north|south|east|west)$/i,
  );
  if (survey) {
    const start = survey[1][0].toUpperCase();
    const ang = Number(survey[2]);
    const toward = survey[3][0].toUpperCase();
    return bearingFromOf(ang, toward, start);
  }

  const plain = s.match(/^([+-]?\d+(?:\.\d+)?)\s*°?$/);
  if (plain) return Number(plain[1]);
  return null;
}

function bearingFromOf(ang: number, toward: string, from: string): number | null {
  const base: Record<string, number> = { E: 0, N: 90, W: 180, S: 270 };
  if (base[from] === undefined || base[toward] === undefined) return null;
  const a = base[from];
  const b = base[toward];
  let delta = ((b - a + 540) % 360) - 180;
  if (Math.abs(Math.abs(delta) - 90) > 1 && Math.abs(Math.abs(delta) - 180) > 1) {
    // still allow adjacent cardinals only
  }
  const dir = Math.sign(delta) || 1;
  return (a + dir * ang + 360) % 360;
}

export function formatBearing(degCcwFromEast: number): string {
  const d = ((degCcwFromEast % 360) + 360) % 360;
  return `${d.toFixed(1)}° CCW from +x (east)`;
}

export function countSigFigs(raw: string): number {
  const s = raw.trim().replace(/^[+-]/, '');
  if (!s || s === '.' || Number.isNaN(Number(s))) return 0;
  if (/e/i.test(s)) {
    const mant = s.split(/e/i)[0];
    return countSigFigs(mant);
  }
  if (s.includes('.')) {
    const digits = s.replace('.', '').replace(/^0+/, '');
    return digits.length || 1;
  }
  const stripped = s.replace(/^0+/, '');
  return stripped.replace(/0+$/, '').length || 1;
}

export function roundSigFigs(value: number, sig: number): number {
  if (!Number.isFinite(value) || value === 0) return 0;
  const n = Math.max(1, Math.floor(sig));
  const exp = Math.floor(Math.log10(Math.abs(value)));
  const factor = 10 ** (n - 1 - exp);
  return Math.round(value * factor) / factor;
}

export function formatSigFigs(value: number, sig = 3): string {
  if (!Number.isFinite(value)) return 'undefined';
  if (value === 0) return '0';
  const rounded = roundSigFigs(value, sig);
  const abs = Math.abs(rounded);
  if (abs >= 1e5 || abs < 1e-3) {
    return rounded.toExponential(Math.max(0, sig - 1));
  }
  const exp = Math.floor(Math.log10(abs));
  const decimals = Math.max(0, sig - 1 - exp);
  return rounded.toFixed(decimals);
}

export function percentUncertainty(value: number, uncertainty: number): number {
  if (value === 0) return Number.POSITIVE_INFINITY;
  return (Math.abs(uncertainty) / Math.abs(value)) * 100;
}

export interface Uncertain {
  value: number;
  uncertainty: number;
}

export function propagateSum(a: Uncertain, b: Uncertain, subtract = false): Uncertain {
  return {
    value: subtract ? a.value - b.value : a.value + b.value,
    uncertainty: Math.hypot(a.uncertainty, b.uncertainty),
  };
}

export function propagateProduct(a: Uncertain, b: Uncertain, divide = false): Uncertain {
  const value = divide ? a.value / b.value : a.value * b.value;
  const rel = Math.hypot(
    a.value === 0 ? 0 : a.uncertainty / a.value,
    b.value === 0 ? 0 : b.uncertainty / b.value,
  );
  return { value, uncertainty: Math.abs(value) * rel };
}

export function propagatePower(a: Uncertain, p: number): Uncertain {
  const value = a.value ** p;
  const rel = a.value === 0 ? 0 : Math.abs(p) * (a.uncertainty / Math.abs(a.value));
  return { value, uncertainty: Math.abs(value) * rel };
}

/** Railroad-track conversion: multiply by successive unit ratios. */
export interface FenceStep {
  fromValue: number;
  fromUnit: string;
  toUnit: string;
  factor: number;
  result: number;
}

export function conversionFence(
  value: number,
  steps: { from: string; to: string }[],
): { steps: FenceStep[]; result: number; resultUnit: string } {
  let current = value;
  let unit = steps[0]?.from ?? '';
  const out: FenceStep[] = [];
  for (const step of steps) {
    const next = convert(current, step.from, step.to);
    const factor = convert(1, step.from, step.to);
    out.push({
      fromValue: current,
      fromUnit: step.from,
      toUnit: step.to,
      factor,
      result: next,
    });
    current = next;
    unit = step.to;
  }
  return { steps: out, result: current, resultUnit: unit };
}

export const DIMENSION = {
  M: 'M',
  L: 'L',
  T: 'T',
} as const;

export type DimVec = { M: number; L: number; T: number };

export function dimEqual(a: DimVec, b: DimVec): boolean {
  return a.M === b.M && a.L === b.L && a.T === b.T;
}

export function dimMul(a: DimVec, b: DimVec): DimVec {
  return { M: a.M + b.M, L: a.L + b.L, T: a.T + b.T };
}

export function dimDiv(a: DimVec, b: DimVec): DimVec {
  return { M: a.M - b.M, L: a.L - b.L, T: a.T - b.T };
}

export function dimPow(a: DimVec, p: number): DimVec {
  return { M: a.M * p, L: a.L * p, T: a.T * p };
}

export function formatDim(d: DimVec): string {
  const parts: string[] = [];
  (['M', 'L', 'T'] as const).forEach((k) => {
    if (d[k] === 0) return;
    parts.push(d[k] === 1 ? `[${k}]` : `[${k}]^${d[k]}`);
  });
  return parts.length ? parts.join(' ') : '[1]';
}

export const QUANTITY_DIMS: Record<string, DimVec> = {
  mass: { M: 1, L: 0, T: 0 },
  length: { M: 0, L: 1, T: 0 },
  time: { M: 0, L: 0, T: 1 },
  speed: { M: 0, L: 1, T: -1 },
  acceleration: { M: 0, L: 1, T: -2 },
  force: { M: 1, L: 1, T: -2 },
  energy: { M: 1, L: 2, T: -2 },
  power: { M: 1, L: 2, T: -3 },
  pressure: { M: 1, L: -1, T: -2 },
  density: { M: 1, L: -3, T: 0 },
  frequency: { M: 0, L: 0, T: -1 },
  momentum: { M: 1, L: 1, T: -1 },
};
