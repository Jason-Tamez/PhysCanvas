/**
 * Offline rule/regex word-problem parser.
 * Extracts SI-ready quantities and ranks candidate modules.
 * Pure TypeScript — no React Native imports.
 */
import { parseBearing, percentGradeToDeg, toSI } from './units';

export type ParsedKind =
  | 'mass'
  | 'angle'
  | 'grade'
  | 'bearing'
  | 'force'
  | 'mu_s'
  | 'mu_k'
  | 'velocity'
  | 'height'
  | 'distance'
  | 'spring'
  | 'density'
  | 'diameter'
  | 'frequency'
  | 'sound'
  | 'time'
  | 'acceleration'
  | 'energy';

export interface ParsedQuantity {
  kind: ParsedKind;
  raw: string;
  valueSI: number;
  unit: string;
  label: string;
}

export interface ParseResult {
  text: string;
  quantities: ParsedQuantity[];
  moduleScores: { id: string; score: number; reason: string }[];
  bestModule: string;
  parsedSummary: string[];
  missingHints: string[];
  prefill: Record<string, number | string>;
}

const MODULE_KEYWORDS: { id: string; words: string[]; reason: string }[] = [
  { id: 'units_dim', words: ['convert', 'dimension', 'sig fig', 'significant', 'fermi', 'order of magnitude', 'uncertainty'], reason: 'unit or dimension language' },
  { id: 'vectors', words: ['vector', 'resultant', 'dot product', 'cross product', 'component', 'bearing', 'magnitude'], reason: 'vector language' },
  { id: 'kinematics', words: ['projectile', 'launch', 'range', 'trajectory', 'acceleration', 'relative velocity', 'river', 'crosswind', 'centripetal'], reason: 'motion language' },
  { id: 'incline_fbd', words: ['incline', 'ramp', 'friction', 'free-body', 'free body', 'banked', 'elevator', 'drag', 'terminal', 'μ', 'mu_s', 'grade'], reason: 'force / incline language' },
  { id: 'pulley_system', words: ['pulley', 'atwood', 'hanging mass', 'ima', 'mechanical advantage'], reason: 'pulley language' },
  { id: 'work_energy', words: ['work', 'energy', 'spring', 'loop-the-loop', 'kinetic', 'potential', 'rough patch'], reason: 'energy language' },
  { id: 'momentum_collision', words: ['collision', 'momentum', 'elastic', 'inelastic', 'restitution', 'impulse', 'recoil', 'explosion'], reason: 'collision language' },
  { id: 'torque_rotation', words: ['torque', 'lever', 'moment of inertia', 'angular', 'rolling', 'pivot', 'right-hand'], reason: 'rotation language' },
  { id: 'equilibrium_beam', words: ['beam', 'ladder', 'equilibrium', 'reaction', 'distributed load', 'young', 'stress', 'strain', 'elastic modulus'], reason: 'statics / elasticity language' },
  { id: 'gravitation_orbit', words: ['orbit', 'gravity', 'satellite', 'escape', 'kepler', 'planet', 'moon'], reason: 'orbit language' },
  { id: 'fluids', words: ['buoyan', 'fluid', 'pressure', 'bernoulli', 'hydraulic', 'manometer', 'density', 'float', 'pascal'], reason: 'fluid language' },
  { id: 'oscillations', words: ['oscillat', 'pendulum', 'shm', 'simple harmonic', 'damped', 'period', 'spring-mass'], reason: 'oscillation language' },
  { id: 'waves', words: ['wave', 'harmonic', 'standing', 'interference', 'beat', 'wavelength', 'string'], reason: 'wave language' },
  { id: 'sound', words: ['sound', 'decibel', 'doppler', 'organ pipe', 'mach', 'loudness', 'frequency of the siren'], reason: 'sound language' },
];

function push(
  out: ParsedQuantity[],
  kind: ParsedKind,
  raw: string,
  valueSI: number,
  unit: string,
  label: string,
) {
  if (!Number.isFinite(valueSI)) return;
  out.push({ kind, raw, valueSI, unit, label });
}

export function parseWordProblem(text: string): ParseResult {
  const quantities: ParsedQuantity[] = [];
  const src = text.replace(/,/g, '');

  const massRe = /([+-]?\d+(?:\.\d+)?(?:e[+-]?\d+)?)\s*(kg|kilograms?|g|grams?|lb|pounds?)\b/gi;
  for (const m of src.matchAll(massRe)) {
    const unit = normalizeMass(m[2]);
    push(quantities, 'mass', m[0], toSI(Number(m[1]), unit), 'kg', `mass ${m[1]} ${unit}`);
  }

  const gradeRe = /([+-]?\d+(?:\.\d+)?)\s*%\s*(?:grade|incline|slope)?/gi;
  for (const m of src.matchAll(gradeRe)) {
    const deg = percentGradeToDeg(Number(m[1]));
    push(quantities, 'grade', m[0], deg, 'deg', `${m[1]}% grade → ${deg.toFixed(2)}°`);
  }

  const angleRe = /([+-]?\d+(?:\.\d+)?)\s*(?:°|deg(?:rees)?|radians?|rad)\b/gi;
  for (const m of src.matchAll(angleRe)) {
    const isRad = /rad/i.test(m[0]) && !/deg/i.test(m[0]);
    const si = isRad ? Number(m[1]) : toSI(Number(m[1]), 'deg');
    push(quantities, 'angle', m[0], si, 'rad', `angle ${m[0]}`);
  }

  const bearingRe =
    /(\d+(?:\.\d+)?\s*°?\s*(?:N|S|E|W|north|south|east|west)\s+of\s+(?:N|S|E|W|north|south|east|west)|(?:N|S|E|W)\s*\d+(?:\.\d+)?\s*°?\s*(?:N|S|E|W)|\b(?:NE|NW|SE|SW|north|south|east|west)\b)/gi;
  for (const m of src.matchAll(bearingRe)) {
    const deg = parseBearing(m[0]);
    if (deg !== null) push(quantities, 'bearing', m[0], deg, 'deg', `bearing ${m[0]} → ${deg}°`);
  }

  const forceRe = /([+-]?\d+(?:\.\d+)?(?:e[+-]?\d+)?)\s*(N|newtons?|kN|lbf)\b/gi;
  for (const m of src.matchAll(forceRe)) {
    const unit = /kn/i.test(m[2]) ? 'kN' : /lbf/i.test(m[2]) ? 'lbf' : 'N';
    push(quantities, 'force', m[0], toSI(Number(m[1]), unit), 'N', `force ${m[1]} ${unit}`);
  }

  const muS = /(?:μ\s*_?s|mu_s|μs|static friction(?: coefficient)?)\s*[=:]?\s*([+-]?\d+(?:\.\d+)?)/gi;
  for (const m of src.matchAll(muS)) {
    push(quantities, 'mu_s', m[0], Number(m[1]), '1', `μ_s = ${m[1]}`);
  }
  const muK = /(?:μ\s*_?k|mu_k|μk|kinetic friction(?: coefficient)?)\s*[=:]?\s*([+-]?\d+(?:\.\d+)?)/gi;
  for (const m of src.matchAll(muK)) {
    push(quantities, 'mu_k', m[0], Number(m[1]), '1', `μ_k = ${m[1]}`);
  }

  const velRe = /([+-]?\d+(?:\.\d+)?(?:e[+-]?\d+)?)\s*(m\/s|km\/h|mph|ft\/s)\b/gi;
  for (const m of src.matchAll(velRe)) {
    push(quantities, 'velocity', m[0], toSI(Number(m[1]), m[2]), 'm/s', `speed ${m[1]} ${m[2]}`);
  }

  const heightRe = /(?:height|high|drop|falls?|raised)\D{0,12}([+-]?\d+(?:\.\d+)?)\s*(m|cm|mm|km|ft|in)\b/gi;
  for (const m of src.matchAll(heightRe)) {
    push(quantities, 'height', m[0], toSI(Number(m[1]), m[2]), 'm', `height ${m[1]} ${m[2]}`);
  }

  const distRe = /([+-]?\d+(?:\.\d+)?)\s*(m|cm|mm|km|ft|mi|in)\b/gi;
  for (const m of src.matchAll(distRe)) {
    const already = quantities.some((q) => q.raw.includes(m[0]) && (q.kind === 'height' || q.kind === 'diameter'));
    if (already) continue;
    push(quantities, 'distance', m[0], toSI(Number(m[1]), m[2]), 'm', `length ${m[1]} ${m[2]}`);
  }

  const springRe = /(?:k|spring constant)\s*[=:]?\s*([+-]?\d+(?:\.\d+)?)\s*(N\/m|N m\^-1)?/gi;
  for (const m of src.matchAll(springRe)) {
    push(quantities, 'spring', m[0], Number(m[1]), 'N/m', `k = ${m[1]} N/m`);
  }

  const densRe = /([+-]?\d+(?:\.\d+)?)\s*(kg\/m(?:\^?3|³)|g\/cm(?:\^?3|³))\b/gi;
  for (const m of src.matchAll(densRe)) {
    const unit = /g\/cm/i.test(m[2]) ? 'g/cm³' : 'kg/m³';
    push(quantities, 'density', m[0], toSI(Number(m[1]), unit), 'kg/m³', `density ${m[1]} ${unit}`);
  }

  const diamRe = /(?:diameter|diam\.?|Ø)\s*[=:]?\s*([+-]?\d+(?:\.\d+)?)\s*(m|cm|mm|in)\b/gi;
  for (const m of src.matchAll(diamRe)) {
    push(quantities, 'diameter', m[0], toSI(Number(m[1]), m[2]), 'm', `diameter ${m[1]} ${m[2]}`);
  }

  const freqRe = /([+-]?\d+(?:\.\d+)?)\s*(Hz|kHz|rpm)\b/gi;
  for (const m of src.matchAll(freqRe)) {
    push(quantities, 'frequency', m[0], toSI(Number(m[1]), m[2]), 'Hz', `frequency ${m[1]} ${m[2]}`);
  }

  const soundRe = /([+-]?\d+(?:\.\d+)?)\s*dB\b/gi;
  for (const m of src.matchAll(soundRe)) {
    push(quantities, 'sound', m[0], Number(m[1]), 'dB', `level ${m[1]} dB`);
  }

  const timeRe = /([+-]?\d+(?:\.\d+)?)\s*(s|sec(?:onds)?|min(?:utes)?|hr|hours?)\b/gi;
  for (const m of src.matchAll(timeRe)) {
    const unit = /^m/i.test(m[2]) ? 'min' : /^h/i.test(m[2]) ? 'hr' : 's';
    push(quantities, 'time', m[0], toSI(Number(m[1]), unit), 's', `time ${m[1]} ${unit}`);
  }

  const accRe = /([+-]?\d+(?:\.\d+)?)\s*(m\/s(?:\^?2|²)|ft\/s(?:\^?2|²))\b/gi;
  for (const m of src.matchAll(accRe)) {
    const unit = /ft/i.test(m[2]) ? 'ft/s²' : 'm/s²';
    push(quantities, 'acceleration', m[0], toSI(Number(m[1]), unit), 'm/s²', `acceleration ${m[1]} ${unit}`);
  }

  const lower = src.toLowerCase();
  const moduleScores = MODULE_KEYWORDS.map((mod) => {
    let score = 0;
    for (const w of mod.words) if (lower.includes(w)) score += 3;
    score += quantityBoost(mod.id, quantities);
    return { id: mod.id, score, reason: mod.reason };
  }).sort((a, b) => b.score - a.score);

  const bestModule = moduleScores[0]?.score ? moduleScores[0].id : 'incline_fbd';
  const prefill = prefillFor(bestModule, quantities);
  const missingHints = missingFor(bestModule, prefill);

  return {
    text,
    quantities,
    moduleScores,
    bestModule,
    parsedSummary: quantities.map((q) => q.label),
    missingHints,
    prefill,
  };
}

function normalizeMass(u: string): string {
  if (/^k/i.test(u)) return 'kg';
  if (/^g/i.test(u)) return 'g';
  return 'lb';
}

function quantityBoost(id: string, qs: ParsedQuantity[]): number {
  const has = (k: ParsedKind) => qs.some((q) => q.kind === k);
  let s = 0;
  if (id === 'incline_fbd' && (has('mu_s') || has('mu_k') || has('grade'))) s += 4;
  if (id === 'pulley_system' && qs.filter((q) => q.kind === 'mass').length >= 2) s += 2;
  if (id === 'waves' && has('frequency')) s += 2;
  if (id === 'sound' && (has('sound') || has('frequency'))) s += 3;
  if (id === 'fluids' && has('density')) s += 3;
  if (id === 'oscillations' && has('spring')) s += 3;
  if (id === 'vectors' && has('bearing')) s += 2;
  if (id === 'kinematics' && has('velocity') && has('angle')) s += 2;
  return s;
}

function first(qs: ParsedQuantity[], kind: ParsedKind, n = 0): number | undefined {
  return qs.filter((q) => q.kind === kind)[n]?.valueSI;
}

function prefillFor(moduleId: string, qs: ParsedQuantity[]): Record<string, number | string> {
  const p: Record<string, number | string> = {};
  const mass = first(qs, 'mass');
  const mass2 = first(qs, 'mass', 1);
  const angleDeg = first(qs, 'angle');
  const grade = qs.find((q) => q.kind === 'grade');
  const force = first(qs, 'force');
  const v = first(qs, 'velocity');
  const h = first(qs, 'height') ?? first(qs, 'distance');
  const d = first(qs, 'distance', 1) ?? first(qs, 'distance');
  if (mass !== undefined) p.m = mass;
  if (mass2 !== undefined) p.m2 = mass2;
  if (grade) p.thetaDeg = Number(grade.valueSI);
  else if (angleDeg !== undefined) p.thetaDeg = (angleDeg * 180) / Math.PI;
  if (force !== undefined) p.F = force;
  if (v !== undefined) p.v0 = v;
  if (h !== undefined) p.h = h;
  if (d !== undefined) p.d = d;
  const mu_s = first(qs, 'mu_s');
  const mu_k = first(qs, 'mu_k');
  if (mu_s !== undefined) p.mu_s = mu_s;
  if (mu_k !== undefined) p.mu_k = mu_k;
  const k = first(qs, 'spring');
  if (k !== undefined) p.k = k;
  const rho = first(qs, 'density');
  if (rho !== undefined) p.rho = rho;
  const f = first(qs, 'frequency');
  if (f !== undefined) p.f = f;
  const beta = first(qs, 'sound');
  if (beta !== undefined) p.beta = beta;
  const bearing = qs.find((q) => q.kind === 'bearing');
  if (bearing) p.bearingDeg = bearing.valueSI;
  p.moduleId = moduleId;
  return p;
}

function missingFor(moduleId: string, prefill: Record<string, number | string>): string[] {
  const need: Record<string, string[]> = {
    incline_fbd: ['m', 'thetaDeg'],
    pulley_system: ['m', 'm2'],
    kinematics: ['v0'],
    vectors: [],
    work_energy: ['m'],
    fluids: ['rho'],
    oscillations: ['m', 'k'],
    sound: [],
    waves: [],
  };
  return (need[moduleId] ?? []).filter((k) => prefill[k] === undefined).map((k) => `Need ${k}`);
}
