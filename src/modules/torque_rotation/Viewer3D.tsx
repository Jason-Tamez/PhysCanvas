import React from 'react';
import { Viewer3D } from '../../components/Viewer3D';
import type { SolverResult } from '../../core/types';

export function TorqueViewer3D({ result }: { result: SolverResult }) {
  const r = Number(result.geometry.r0) || 0.4;
  const F = Number(result.geometry.F0) || 10;
  return (
    <Viewer3D
      vectors={[
        { x: r, y: 0, z: 0, color: '#7ed6ba' },
        { x: 0, y: F / 10, z: 0, color: '#e8c468' },
      ]}
      parallelogram
      cross={{ x: 0, y: 0, z: (r * F) / 10 }}
    />
  );
}
