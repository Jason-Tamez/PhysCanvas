export interface PracticeForceGuess {
  id: string;
  present: boolean;
  angleDeg: number;
}

export interface PracticeGrade {
  score: number;
  max: number;
  notes: string[];
  passed: boolean;
}

export function gradePractice(opts: {
  predicted: number;
  actual: number;
  tolerance?: number;
  forceGuesses: PracticeForceGuess[];
  expectedForces: { id: string; angleDeg: number }[];
}): PracticeGrade {
  const notes: string[] = [];
  let score = 0;
  const max = 2 + opts.expectedForces.length;
  const tol = opts.tolerance ?? 0.08;
  const rel = Math.abs(opts.actual) < 1e-9 ? Math.abs(opts.predicted) : Math.abs(opts.predicted - opts.actual) / Math.abs(opts.actual);
  if (rel <= tol) {
    score += 2;
    notes.push('Numerical prediction is within tolerance.');
  } else {
    notes.push(`Predicted ${opts.predicted} vs solved ${opts.actual.toPrecision(4)}. Check signs and units.`);
  }
  for (const exp of opts.expectedForces) {
    const g = opts.forceGuesses.find((f) => f.id === exp.id);
    if (g?.present) {
      score += 0.5;
      const dang = Math.abs((((g.angleDeg - exp.angleDeg) % 360) + 540) % 360 - 180);
      if (dang <= 20) {
        score += 0.5;
        notes.push(`${exp.id}: present and direction looks right.`);
      } else {
        notes.push(`${exp.id}: present, but the direction is off by about ${dang.toFixed(0)}°.`);
      }
    } else {
      notes.push(`${exp.id}: this force belongs on the diagram.`);
    }
  }
  return { score, max, notes, passed: score / max >= 0.7 };
}
