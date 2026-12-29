import React from 'react';
import { View } from 'react-native';
import Svg, { Circle, Line, Path, Rect } from 'react-native-svg';
import { Grid } from '../../components/diagram/svgKit';
import type { ThemeColors } from '../../theme/colors';
import type { SolverResult } from '../../core/types';

export function OscillationDiagram({
  result,
  theme,
  showGrid,
  hideSolution,
  t = 0,
}: {
  result: SolverResult;
  theme: ThemeColors;
  showGrid: boolean;
  hideSolution: boolean;
  t?: number;
}) {
  const w = 340;
  const h = 260;
  const A = Number(result.geometry.A) || 0.08;
  const omega = Number(result.geometry.omegaD) || Number(result.geometry.omega) || 1;
  const x = A * Math.cos(omega * t);
  const px = 170 + x * 800;
  const pts: string[] = [];
  for (let i = 0; i <= 60; i++) {
    const tt = (2 * i) / 60;
    const xx = 20 + tt * 150;
    const yy = 190 - A * Math.cos(omega * tt) * 700;
    pts.push(`${i === 0 ? 'M' : 'L'}${xx},${yy}`);
  }
  return (
    <View accessibilityLabel="Oscillation and phase curve diagram">
      <Svg width="100%" height={h} viewBox={`0 0 ${w} ${h}`}>
        {showGrid ? <Grid w={w} h={h} color={theme.grid} /> : null}
        <Line x1={40} y1={70} x2={px} y2={70} stroke={theme.force} strokeWidth={3} />
        <Rect x={px - 14} y={56} width={28} height={28} fill={theme.accent} />
        <Circle cx={40} cy={70} r={4} fill={theme.ink} />
        {!hideSolution ? <Path d={pts.join(' ')} stroke={theme.accent2} fill="none" strokeWidth={2} /> : null}
      </Svg>
    </View>
  );
}
