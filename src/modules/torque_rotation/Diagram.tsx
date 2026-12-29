import React from 'react';
import { View } from 'react-native';
import Svg, { Circle, Line, Rect, Text as SvgText } from 'react-native-svg';
import { Arrow, Grid } from '../../components/diagram/svgKit';
import type { ThemeColors } from '../../theme/colors';
import type { SolverResult } from '../../core/types';

export function TorqueDiagram({
  result,
  theme,
  showGrid,
  showLabels,
  hideSolution,
}: {
  result: SolverResult;
  theme: ThemeColors;
  showGrid: boolean;
  showLabels: boolean;
  hideSolution: boolean;
}) {
  const w = 340;
  const h = 260;
  const L = 240;
  const x0 = 40;
  const y = 140;
  const r0 = Number(result.geometry.r0) || 0.4;
  const rod = Number(result.geometry.rodLength) || 1.2;
  const fx = x0 + (r0 / rod) * L;
  const rPerp = Number(result.geometry.rPerp0) || 0;
  return (
    <View accessibilityLabel="Torque and lever arm diagram">
      <Svg width="100%" height={h} viewBox={`0 0 ${w} ${h}`}>
        {showGrid ? <Grid w={w} h={h} color={theme.grid} /> : null}
        <Rect x={x0} y={y - 6} width={L} height={12} fill={theme.accent} />
        <Circle cx={x0} cy={y} r={7} fill={theme.force} />
        <SvgText x={x0 - 8} y={y + 24} fill={theme.muted} fontSize={11}>
          pivot
        </SvgText>
        <Arrow x1={fx} y1={y} x2={fx} y2={y - 70} color={theme.force} label={showLabels ? 'F' : undefined} />
        {!hideSolution ? (
          <>
            <Line x1={x0} y1={y} x2={fx} y2={y} stroke={theme.accent2} strokeDasharray="5 4" />
            <SvgText x={(x0 + fx) / 2} y={y + 18} fill={theme.accent2} fontSize={11}>
              {showLabels ? `r_⊥=${rPerp.toFixed(2)}` : 'r_⊥'}
            </SvgText>
          </>
        ) : null}
      </Svg>
    </View>
  );
}
