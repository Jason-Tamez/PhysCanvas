import React from 'react';
import { View } from 'react-native';
import Svg, { Line, Polygon, Rect, Text as SvgText } from 'react-native-svg';
import { Arrow, Grid } from '../../components/diagram/svgKit';
import type { ThemeColors } from '../../theme/colors';
import type { SolverResult } from '../../core/types';

export function EquilibriumDiagram({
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
  const h = 280;
  const mode = String(result.geometry.mode ?? 'beam');
  if (mode === 'ladder') {
    const th = Number(result.geometry.theta) || 1;
    const x2 = 60 + 200 * Math.cos(th);
    const y2 = 230 - 200 * Math.sin(th);
    return (
      <View accessibilityLabel="Leaning ladder diagram">
        <Svg width="100%" height={h} viewBox={`0 0 ${w} ${h}`}>
          {showGrid ? <Grid w={w} h={h} color={theme.grid} /> : null}
          <Line x1={40} y1={230} x2={300} y2={230} stroke={theme.ink} />
          <Line x1={60} y1={230} x2={60} y2={30} stroke={theme.ink} />
          <Line x1={60} y1={230} x2={x2} y2={y2} stroke={theme.accent} strokeWidth={4} />
          {!hideSolution ? <Arrow x1={60} y1={230} x2={60} y2={180} color={theme.force} label={showLabels ? 'N' : undefined} /> : null}
        </Svg>
      </View>
    );
  }
  if (mode === 'elasticity') {
    const dL = Number(result.geometry.deltaL) || 0;
    return (
      <View accessibilityLabel="Elasticity elongation diagram">
        <Svg width="100%" height={h} viewBox={`0 0 ${w} ${h}`}>
          {showGrid ? <Grid w={w} h={h} color={theme.grid} /> : null}
          <Rect x={40} y={110} width={180} height={24} fill={theme.accent} />
          <Rect x={40} y={160} width={180 + Math.min(80, Math.abs(dL) * 2e5)} height={24} fill={theme.force} />
          <SvgText x={40} y={100} fill={theme.ink} fontSize={12}>
            original
          </SvgText>
          <SvgText x={40} y={155} fill={theme.ink} fontSize={12}>
            stretched
          </SvgText>
        </Svg>
      </View>
    );
  }
  const L = Number(result.geometry.L) || 4;
  const V = (result.geometry.V as number[]) || [];
  const maxV = Math.max(1, ...V.map((v) => Math.abs(v)));
  return (
    <View accessibilityLabel="Beam reactions and shear preview">
      <Svg width="100%" height={h} viewBox={`0 0 ${w} ${h}`}>
        {showGrid ? <Grid w={w} h={h} color={theme.grid} /> : null}
        <Rect x={30} y={70} width={280} height={10} fill={theme.accent} />
        <Polygon points="30,80 22,100 38,100" fill={theme.force} />
        <Polygon points="310,80 302,100 318,100" fill={theme.force} />
        {!hideSolution
          ? V.map((v, i) => {
              const x = 30 + (280 * i) / Math.max(1, V.length - 1);
              const y = 200 - (v / maxV) * 40;
              return <Line key={i} x1={x} y1={200} x2={x} y2={y} stroke={theme.accent2} />;
            })
          : null}
        <SvgText x={30} y={250} fill={theme.muted} fontSize={11}>
          {`L = ${L} m   shear preview`}
        </SvgText>
      </Svg>
    </View>
  );
}
