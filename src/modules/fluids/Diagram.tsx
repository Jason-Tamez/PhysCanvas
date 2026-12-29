import React from 'react';
import { View } from 'react-native';
import Svg, { Line, Path, Rect, Text as SvgText } from 'react-native-svg';
import { Arrow, Grid } from '../../components/diagram/svgKit';
import type { ThemeColors } from '../../theme/colors';
import type { SolverResult } from '../../core/types';

export function FluidsDiagram({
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
  const mode = String(result.geometry.mode ?? 'buoyancy');
  if (mode === 'hydraulic') {
    return (
      <View accessibilityLabel="Hydraulic lift diagram">
        <Svg width="100%" height={h} viewBox={`0 0 ${w} ${h}`}>
          {showGrid ? <Grid w={w} h={h} color={theme.grid} /> : null}
          <Rect x={40} y={140} width={40} height={70} fill={theme.accent} />
          <Rect x={200} y={90} width={90} height={120} fill={theme.force} />
          <Path d="M80 180 H200" stroke={theme.vector} strokeWidth={8} />
          {!hideSolution ? <Arrow x1={60} y1={140} x2={60} y2={90} color={theme.ink} label={showLabels ? 'F1' : undefined} /> : null}
        </Svg>
      </View>
    );
  }
  if (mode === 'bernoulli') {
    const y = 80 + 10 * Math.sin(t * 4);
    return (
      <View accessibilityLabel="Bernoulli pipe diagram">
        <Svg width="100%" height={h} viewBox={`0 0 ${w} ${h}`}>
          {showGrid ? <Grid w={w} h={h} color={theme.grid} /> : null}
          <Path d="M20 100 H160 L220 130 H320 V170 H220 L160 200 H20 Z" fill={theme.panel} stroke={theme.accent} />
          <Line x1={40} y1={150} x2={120 + (t * 40) % 80} y2={150} stroke={theme.force} />
          <SvgText x={24} y={y} fill={theme.muted} fontSize={11}>
            streamlines
          </SvgText>
        </Svg>
      </View>
    );
  }
  if (mode === 'hydrostatic') {
    const P = Number(result.geometry.P) || 0;
    return (
      <View accessibilityLabel="Pressure versus depth diagram">
        <Svg width="100%" height={h} viewBox={`0 0 ${w} ${h}`}>
          {showGrid ? <Grid w={w} h={h} color={theme.grid} /> : null}
          <Rect x={40} y={40} width={80} height={180} fill={theme.accent} opacity={0.35} />
          <Line x1={160} y1={40} x2={160} y2={220} stroke={theme.ink} />
          <Line x1={160} y1={220} x2={300} y2={220} stroke={theme.ink} />
          {!hideSolution ? <Line x1={160} y1={220} x2={280} y2={60} stroke={theme.force} strokeWidth={2} /> : null}
          <SvgText x={170} y={50} fill={theme.ink} fontSize={12}>
            {`P=${P.toFixed(0)} Pa`}
          </SvgText>
        </Svg>
      </View>
    );
  }
  const frac = Number(result.geometry.frac) || 0.5;
  return (
    <View accessibilityLabel="Buoyancy free-body diagram">
      <Svg width="100%" height={h} viewBox={`0 0 ${w} ${h}`}>
        {showGrid ? <Grid w={w} h={h} color={theme.grid} /> : null}
        <Rect x={40} y={80} width={260} height={140} fill={theme.accent} opacity={0.25} />
        <Rect x={140} y={80 + 80 * (1 - frac)} width={60} height={80} fill={theme.force} />
        <Arrow x1={170} y1={160} x2={170} y2={210} color={theme.vector} label={showLabels ? 'mg' : undefined} />
        {!hideSolution ? <Arrow x1={170} y1={120} x2={170} y2={60} color={theme.accent2} label={showLabels ? 'Fb' : undefined} /> : null}
      </Svg>
    </View>
  );
}
