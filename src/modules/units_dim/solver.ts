import {
  QUANTITY_DIMS,
  conversionFence,
  countSigFigs,
  dimEqual,
  formatDim,
  formatSigFigs,
  percentUncertainty,
  convert,
} from '../../core/units';
import { check, fail, okResult, step, val } from '../../core/solverUtil';
import type { SolverResult } from '../../core/types';
import type { UnitsParams } from './schema';

export function solveUnits(p: UnitsParams): SolverResult {
  if (p.mode === 'dimension') {
    const a = QUANTITY_DIMS[p.leftQty];
    const b = QUANTITY_DIMS[p.rightQty];
    if (!a || !b) return fail('Unknown quantity name for the dimensional checker.');
    const ok = dimEqual(a, b);
    return okResult({
      status: ok ? 'CONSISTENT' : 'INCONSISTENT',
      values: [val('result', 'consistent?', ok ? 1 : 0, '')],
      steps: [
        step('symbolic', 'Dimensions', `${p.leftQty} → ${formatDim(a)};  ${p.rightQty} → ${formatDim(b)}`),
        step('check', 'Compare', ok ? 'Same [M][L][T] powers.' : 'Powers differ, so the equation is inconsistent.'),
      ],
      sanity: [check('dims known', true, `${p.leftQty}, ${p.rightQty}`)],
      geometry: { mode: 'dimension', ok: ok ? 1 : 0 },
    });
  }
  if (p.mode === 'fermi') {
    if (p.fermiProduct.some((x) => !Number.isFinite(x))) return fail('Fermi factors must be finite.');
    const prod = p.fermiProduct.reduce((s, x) => s * x, 1);
    const order = prod === 0 ? 0 : Math.round(Math.log10(Math.abs(prod)));
    return okResult({
      status: 'OK',
      values: [val('result', 'Fermi product', prod, ''), val('order', 'order of magnitude', order, '')],
      steps: [
        step('symbolic', 'Fermi estimate', 'N ≈ product of rounded factors'),
        step('numeric', 'Product', `${p.fermiProduct.join(' × ')} = ${prod}`),
      ],
      geometry: { mode: 'fermi', prod, order },
    });
  }
  if (p.mode === 'sigfig') {
    const n = Number(p.rawNumber);
    if (!Number.isFinite(n)) return fail('Enter a numeric measurement.');
    const sig = countSigFigs(p.rawNumber);
    const pct = percentUncertainty(n, p.uncertainty);
    return okResult({
      status: 'OK',
      values: [
        val('sig', 'sig figs', sig, ''),
        val('percent', '% uncertainty', pct, '%'),
        val('result', 'rounded', Number(formatSigFigs(n, sig)), ''),
      ],
      steps: [
        step('symbolic', 'Sig figs', 'Count significant digits in the written measurement.'),
        step('numeric', 'Count', `${p.rawNumber} has ${sig} sig figs`),
        step('symbolic', 'Percent uncertainty', '100 × |δx / x|'),
      ],
      geometry: { mode: 'sigfig', sig, pct },
    });
  }

  try {
    const fence = conversionFence(p.value, [{ from: p.fromUnit, to: p.toUnit }]);
    const squared = p.fromUnit.endsWith('²') || p.toUnit.endsWith('²');
    void squared;
    const kmh = p.fromUnit === 'km/h' && p.toUnit === 'm/s' ? convert(p.value, 'km/h', 'm/s') : fence.result;
    void kmh;
    return okResult({
      status: 'OK',
      values: [val('result', `${p.value} ${p.fromUnit}`, fence.result, p.toUnit)],
      steps: [
        step('symbolic', 'Railroad fence', `${p.fromUnit} → ${p.toUnit}`),
        step('numeric', 'Factor', `× ${fence.steps[0]?.factor ?? 1}`),
        step('numeric', 'Result', `${fence.result} ${p.toUnit}`),
      ],
      sanity: [check('finite', Number.isFinite(fence.result), `${fence.result}`)],
      crossChecks: [check('round trip', Math.abs(convert(fence.result, p.toUnit, p.fromUnit) - p.value) < 1e-8 * Math.max(1, Math.abs(p.value)), 'convert back')],
      geometry: { mode: 'convert', result: fence.result },
    });
  } catch (e) {
    return fail(e instanceof Error ? e.message : 'Conversion failed.');
  }
}
