import { check, fail, okResult, requirePositive, step, val } from '../../core/solverUtil';
import type { SolverResult } from '../../core/types';
import type { SoundParams } from './schema';

export function solveSound(p: SoundParams): SolverResult {
  if (p.vSound <= 0) return fail('Sound speed must be positive.');
  if (p.mode === 'pipe') return solvePipe(p);
  if (p.mode === 'decibel') return solveDb(p);
  if (p.mode === 'shock') return solveShock(p);
  return solveDoppler(p);
}

function solvePipe(p: SoundParams): SolverResult {
  const e = requirePositive('Pipe length', p.L);
  if (e) return fail(e);
  const n = Math.max(1, Math.round(p.n));
  const lambda = p.pipe === 'open' ? (2 * p.L) / n : (4 * p.L) / (2 * n - 1);
  const f = p.vSound / lambda;
  return okResult({
    status: 'STANDING',
    values: [
      val('f', 'f', f, 'Hz'),
      val('lambda', 'λ', lambda, 'm'),
      val('n', 'n', n, ''),
    ],
    steps: [
      step('symbolic', p.pipe === 'open' ? 'Open pipe' : 'Closed pipe', p.pipe === 'open' ? 'λ = 2L/n' : 'λ = 4L/(2n−1)'),
      step('numeric', 'Tone', `λ = ${lambda.toFixed(4)} m, f = ${f.toFixed(3)} Hz`),
    ],
    geometry: { mode: 'pipe', pipe: p.pipe, L: p.L, n, lambda, f },
  });
}

function solveDb(p: SoundParams): SolverResult {
  if (p.targetUnknown === 'intensity') {
    const I = p.I0 * 10 ** (p.beta / 10);
    return dbPack(p, I, p.beta);
  }
  if (p.I <= 0) return fail('Intensity must be positive.');
  const beta = 10 * Math.log10(p.I / p.I0);
  const I_at_r = p.I / (4 * Math.PI * Math.max(p.r, 1e-6) ** 2);
  void I_at_r;
  return dbPack(p, p.I, beta);
}

function dbPack(p: SoundParams, I: number, beta: number): SolverResult {
  const falloff = p.I / (Math.max(p.r, 1e-6) ** 2);
  const combined = 10 * Math.log10(2 * (I / p.I0));
  return okResult({
    status: 'OK',
    values: [
      val('beta', 'β', beta, 'dB'),
      val('I', 'I', I, 'W/m²'),
      val('Ifall', 'I / r² scale', falloff, 'W/m²'),
      val('beta2', 'two equal sources', combined, 'dB'),
    ],
    steps: [
      step('symbolic', 'Decibel', 'β = 10 log10(I / I0),  I0 = 10^(−12) W/m²'),
      step('numeric', 'Level', `β = ${beta.toFixed(2)} dB`),
      step('symbolic', 'Distance falloff', 'I ∝ 1/r² for a point source'),
    ],
    sanity: [check('I>0', I > 0, `${I}`)],
    geometry: { mode: 'decibel', I, beta, r: p.r },
  });
}

function solveDoppler(p: SoundParams): SolverResult {
  const vs = p.sourceToward ? p.vSource : -p.vSource;
  const vo = p.obsToward ? p.vObs : -p.vObs;
  const denom = p.vSound - vs;
  if (Math.abs(denom) < 1e-9) return fail('Source speed matches sound speed; Doppler formula diverges.');
  const fobs = p.fSource * ((p.vSound + vo) / denom);
  if (p.targetUnknown === 'fobs') {
    // already
  }
  return okResult({
    status: 'DOPPLER',
    values: [
      val('fobs', 'f observed', fobs, 'Hz'),
      val('fSource', 'f source', p.fSource, 'Hz'),
      val('shift', 'shift', fobs - p.fSource, 'Hz'),
    ],
    steps: [
      step('symbolic', 'Doppler', "f' = f (v ± v_o) / (v ∓ v_s)"),
      step('numeric', 'Observed', `f' = ${fobs.toFixed(3)} Hz`),
    ],
    geometry: { mode: 'doppler', fobs, fSource: p.fSource, vSource: p.vSource, vSound: p.vSound },
  });
}

function solveShock(p: SoundParams): SolverResult {
  const mach = p.vObject / p.vSound;
  if (mach < 1) {
    return okResult({
      status: 'SUBSONIC',
      values: [val('mach', 'Mach', mach, ''), val('cone', 'cone half-angle', 90, 'deg')],
      steps: [step('warning', 'Subsonic', 'Mach < 1: no shock cone.')],
      warnings: ['Object is slower than sound; no Mach cone.'],
      geometry: { mode: 'shock', mach, angle: 90 },
    });
  }
  const angle = (Math.asin(1 / mach) * 180) / Math.PI;
  return okResult({
    status: 'SHOCK',
    values: [val('mach', 'Mach', mach, ''), val('cone', 'cone half-angle', angle, 'deg')],
    steps: [
      step('symbolic', 'Mach cone', 'sin α = v_sound / v_object = 1/M'),
      step('numeric', 'Cone', `M = ${mach.toFixed(3)}, α = ${angle.toFixed(2)}°`),
    ],
    geometry: { mode: 'shock', mach, angle, vObject: p.vObject },
  });
}
