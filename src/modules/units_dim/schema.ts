export type UnitsMode = 'convert' | 'dimension' | 'fermi' | 'sigfig';
export type UnitsUnknown = 'result' | 'sig' | 'percent' | 'order';

export interface UnitsParams {
  mode: UnitsMode;
  value: number;
  fromUnit: string;
  toUnit: string;
  leftQty: string;
  rightQty: string;
  rawNumber: string;
  uncertainty: number;
  fermiProduct: number[];
  targetUnknown: UnitsUnknown;
}

export const UNITS_DEFAULTS: UnitsParams = {
  mode: 'convert',
  value: 2.5,
  fromUnit: 'g/cm³',
  toUnit: 'kg/m³',
  leftQty: 'force',
  rightQty: 'mass',
  rawNumber: '12.50',
  uncertainty: 0.05,
  fermiProduct: [4, 0.3, 20],
  targetUnknown: 'result',
};

export const UNITS_TARGETS: { id: UnitsUnknown; label: string }[] = [
  { id: 'result', label: 'converted / estimated value' },
  { id: 'sig', label: 'significant figures' },
  { id: 'percent', label: 'percent uncertainty' },
  { id: 'order', label: 'order of magnitude' },
];
