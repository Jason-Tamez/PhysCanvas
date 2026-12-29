export type RegimeStatus =
  | 'STATIC'
  | 'SLIDING'
  | 'LIFTOFF'
  | 'FLOATING'
  | 'SINKING'
  | 'NEUTRAL'
  | 'EQUILIBRIUM'
  | 'ACCELERATING'
  | 'ORBITING'
  | 'ESCAPING'
  | 'BOUND'
  | 'OSCILLATING'
  | 'OVERDAMPED'
  | 'CRITICAL'
  | 'UNDERDAMPED'
  | 'TRAVELING'
  | 'STANDING'
  | 'BEATS'
  | 'DOPPLER'
  | 'SHOCK'
  | 'SUBSONIC'
  | 'SUPERSONIC'
  | 'CONSISTENT'
  | 'INCONSISTENT'
  | 'UNIQUE'
  | 'NONUNIQUE'
  | 'NOSOLUTION'
  | 'OK';

export interface DerivationStep {
  kind: 'symbolic' | 'numeric' | 'check' | 'warning' | 'trap';
  title: string;
  expression: string;
  note?: string;
}

export interface SolvedValue {
  key: string;
  label: string;
  value: number;
  unit: string;
  formatted: string;
}

export interface CheckItem {
  label: string;
  pass: boolean;
  detail: string;
}

export interface ThinkingProcess {
  problemClues: string[];
  whyThisLaw: string;
  whyThisAxis: string;
  commonMistakes: string[];
  checkMethod: string;
  thoughtChain: string[];
}

export interface SolverResult {
  ok: boolean;
  status: RegimeStatus;
  values: SolvedValue[];
  steps: DerivationStep[];
  warnings: string[];
  sanity: CheckItem[];
  crossChecks: CheckItem[];
  error?: string;
  geometry: Record<string, number | string | boolean | number[] | number[][]>;
  unique: boolean;
  thinking: ThinkingProcess;
}

export function defaultThinking(partial?: Partial<ThinkingProcess>): ThinkingProcess {
  return {
    problemClues: partial?.problemClues ?? ['Read the known quantities and the requested unknown.'],
    whyThisLaw: partial?.whyThisLaw ?? 'The matching conservation or Newton law for this module.',
    whyThisAxis: partial?.whyThisAxis ?? 'Align axes with the motion or the surface.',
    commonMistakes: partial?.commonMistakes ?? ['Mixing units or dropping a sign.'],
    checkMethod: partial?.checkMethod ?? 'Recompute with a second law or a limiting case.',
    thoughtChain: partial?.thoughtChain ?? ['List knowns', 'Choose the law', 'Solve', 'Check'],
  };
}

export interface CustomForce {
  id: string;
  label: string;
  magnitude: number;
  angleDeg: number;
  relativeTo: 'surface' | 'horizontal';
}

export function emptyResult(error: string, status: RegimeStatus = 'NOSOLUTION'): SolverResult {
  return {
    ok: false,
    status,
    values: [],
    steps: [{ kind: 'warning', title: 'Cannot solve', expression: error }],
    warnings: [error],
    sanity: [],
    crossChecks: [],
    error,
    geometry: {},
    unique: false,
    thinking: defaultThinking({
      problemClues: [error],
      thoughtChain: ['The inputs are not physically valid, so solving stops here.'],
    }),
  };
}
