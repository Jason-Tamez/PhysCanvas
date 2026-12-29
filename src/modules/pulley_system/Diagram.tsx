import React from 'react';
import { View } from 'react-native';
import Svg, { Circle, Line, Rect, Text as SvgText } from 'react-native-svg';
import { Arrow, Grid } from '../../components/diagram/svgKit';
import type { ThemeColors } from '../../theme/colors';
import type { SolverResult } from '../../core/types';

export function PulleyDiagram({
  result,
  theme,
  showGrid,
  showLabels,
  isolate,
  hideSolution,
  t = 0,
}: {
  result: SolverResult;
  theme: ThemeColors;
  showGrid: boolean;
  showLabels: boolean;
  isolate: boolean;
  hideSolution: boolean;
  t?: number;
}) {
  const w = 340;
  const h = 280;
  const mode = String(result.geometry.mode ?? 'atwood');
  const a = Number(result.geometry.a) || 0;
  const dy = Math.max(-50, Math.min(50, 0.5 * a * t * t * 12));
  const m1 = Number(result.geometry.m1) || 1;
  const m2 = Number(result.geometry.m2) || 1;

  if (mode === 'ima') {
    const n = Number(result.geometry.strands) || 2;
    return (
      <View accessibilityLabel="Multi-strand pulley lift">
        <Svg width="100%" height={h} viewBox={`0 0 ${w} ${h}`}>
          {showGrid ? <Grid w={w} h={h} color={theme.grid} /> : null}
          <Circle cx={170} cy={50} r={16} stroke={theme.ink} fill="none" />
          {Array.from({ length: n }).map((_, i) => (
            <Line key={i} x1={150 + i * 10} y1={66} x2={150 + i * 10} y2={170} stroke={theme.force} strokeWidth={2} />
          ))}
          <Rect x={130} y={170} width={80} height={40} fill={theme.accent} />
          <SvgText x={140} y={195} fill={theme.bg} fontSize={12}>
            {`${m1.toFixed(1)} kg`}
          </SvgText>
        </Svg>
      </View>
    );
  }

  return (
    <View accessibilityLabel="Pulley system diagram">
      <Svg width="100%" height={h} viewBox={`0 0 ${w} ${h}`}>
        {showGrid ? <Grid w={w} h={h} color={theme.grid} /> : null}
        <Circle cx={170} cy={48} r={18} stroke={theme.ink} fill={theme.panel} strokeWidth={2} />
        <Line x1={152} y1={48} x2={152} y2={150 - dy} stroke={theme.force} strokeWidth={2} />
        <Line x1={188} y1={48} x2={188} y2={150 + dy} stroke={theme.force} strokeWidth={2} />
        <Rect x={128} y={150 - dy} width={48} height={36} fill={theme.accent} />
        <Rect x={164} y={150 + dy} width={48} height={36} fill={theme.accent2} />
        <SvgText x={132} y={172 - dy} fill={theme.bg} fontSize={11}>
          {`${m1.toFixed(1)}`}
        </SvgText>
        <SvgText x={168} y={172 + dy} fill={theme.bg} fontSize={11}>
          {`${m2.toFixed(1)}`}
        </SvgText>
        {!hideSolution ? (
          <>
            <Arrow x1={152} y1={186 - dy} x2={152} y2={230 - dy} color={theme.vector} label={showLabels ? 'm1g' : undefined} />
            <Arrow x1={188} y1={186 + dy} x2={188} y2={230 + dy} color={theme.vector} label={showLabels ? 'm2g' : undefined} />
          </>
        ) : null}
        {isolate ? (
          <SvgText x={16} y={24} fill={theme.muted} fontSize={12}>
            Isolated FBDs: each mass feels T up and weight down.
          </SvgText>
        ) : null}
      </Svg>
    </View>
  );
}
