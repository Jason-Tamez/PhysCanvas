export type VectorInputMode = 'polar' | 'cartesian' | 'bearing';

export interface VectorSpec {
  label: string;
  mode: VectorInputMode;
  mag: number;
  angleDeg: number;
  bearing: string;
  x: number;
  y: number;
  z: number;
}

export type VectorsUnknown =
  | 'Rx'
  | 'Ry'
  | 'Rz'
  | 'R'
  | 'theta'
  | 'dot'
  | 'crossMag'
  | 'A_mag'
  | 'A_angle';

export interface VectorsParams {
  count: number;
  vectors: VectorSpec[];
  pairA: number;
  pairB: number;
  layout: 'headtail' | 'tailtail';
  operation: 'add' | 'subtract';
  targetUnknown: VectorsUnknown;
  knownR?: number;
}

export const VECTOR_DEFAULTS: VectorsParams = {
  count: 2,
  pairA: 0,
  pairB: 1,
  layout: 'headtail',
  operation: 'add',
  targetUnknown: 'R',
  vectors: [
    { label: 'A', mode: 'polar', mag: 5, angleDeg: 20, bearing: '20° N of E', x: 4.7, y: 1.71, z: 0 },
    { label: 'B', mode: 'polar', mag: 3.5, angleDeg: 110, bearing: '20° W of N', x: -1.2, y: 3.29, z: 0 },
    { label: 'C', mode: 'cartesian', mag: 2, angleDeg: 0, bearing: 'E', x: 1, y: -2, z: 1.5 },
    { label: 'D', mode: 'polar', mag: 2, angleDeg: 200, bearing: 'W', x: -1.8, y: -0.7, z: 0 },
    { label: 'E', mode: 'polar', mag: 1.5, angleDeg: 300, bearing: 'S', x: 0.75, y: -1.3, z: 0 },
    { label: 'F', mode: 'polar', mag: 1, angleDeg: 45, bearing: 'NE', x: 0.7, y: 0.7, z: 0 },
  ],
};

export const VECTOR_TARGETS: { id: VectorsUnknown; label: string }[] = [
  { id: 'R', label: '|R| resultant magnitude' },
  { id: 'Rx', label: 'R_x' },
  { id: 'Ry', label: 'R_y' },
  { id: 'Rz', label: 'R_z' },
  { id: 'theta', label: 'resultant direction' },
  { id: 'dot', label: 'A · B' },
  { id: 'crossMag', label: '|A × B|' },
  { id: 'A_mag', label: '|A| from components' },
  { id: 'A_angle', label: 'direction of A' },
];
