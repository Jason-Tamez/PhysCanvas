import React from 'react';
import { View } from 'react-native';
import Svg, { Circle, Line, Rect, Text as SvgText } from 'react-native-svg';
import { Arrow, Grid } from '../../components/diagram/svgKit';
import type { ThemeColors } from '../../theme/colors';
import type { SolverResult } from '../../core/types';

export function MomentumDiagram({
  result,
  theme,
  showGrid,
  showLabels,
  hideSolution,
  t = 0,
}: {
  result: SolverResult;
  theme: ThemeColors;
  showGrid: boolean;
  showLabels: boolean;
  hideSolution: boolean;
  t?: number;
}) {
  const w = 340;
  const h = 260;
  const v1 = Number(result.geometry.v1) || 0;
  const v2 = Number(result.geometry.v2) || 0;
  const v1f = Number(result.geometry.v1f) || 0;
  const v2f = Number(result.geometry.v2f) || 0;
  const hit = t > 0.6;
  const x1 = 80 + (hit ? v1f : v1) * t * 18;
  const x2 = 200 + (hit ? v2f : v2) * t * 18;
  return (
    <View accessibilityLabel="Collision track diagram">
      <Svg width="100%" height={h} viewBox={`0 0 ${w} ${h}`}>
        {showGrid ? <Grid w={w} h={h} color={theme.grid} /> : null}
        <Line x1={20} y1={150} x2={320} y2={150} stroke={theme.ink} />
        <Circle cx={x1} cy={130} r={16} fill={theme.accent} />
        <Circle cx={x2} cy={130} r={16} fill={theme.force} />
        <Arrow x1={x1} y1={130} x2={x1 + (hit ? v1f : v1) * 12} y2={130} color={theme.vector} label={showLabels ? 'v1' : undefined} />
        <Arrow x1={x2} y1={130} x2={x2 + (hit ? v2f : v2) * 12} y2={130} color={theme.accent2} label={showLabels ? 'v2' : undefined} />
        {!hideSolution ? (
          <Rect x={40} y={190} width={Math.max(4, 80 * Math.abs(Number(result.values.find((v) => v.key === 'Kloss')?.value) || 0) / 10)} height={16} fill={theme.danger} />
        ) : null}
        <SvgText x={40} y={184} fill={theme.muted} fontSize={11}>
          KE loss bar
        </SvgText>
      </Svg>
    </View>
  );
}
