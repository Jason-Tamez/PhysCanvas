import React from 'react';
import { View } from 'react-native';
import Svg, { Circle, Ellipse } from 'react-native-svg';
import { Arrow, Grid } from '../../components/diagram/svgKit';
import type { ThemeColors } from '../../theme/colors';
import type { SolverResult } from '../../core/types';

export function OrbitDiagram({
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
  const cx = 170;
  const cy = 130;
  const mode = String(result.geometry.mode ?? 'circular');
  const e = Number(result.geometry.e) || 0;
  const ang = t * 0.6;
  const rx = 90;
  const ry = mode === 'elliptical' ? 90 * Math.sqrt(Math.max(0.05, 1 - e * e)) : 90;
  const px = cx + rx * Math.cos(ang);
  const py = cy + ry * Math.sin(ang);
  return (
    <View accessibilityLabel="Orbit simulator diagram">
      <Svg width="100%" height={h} viewBox={`0 0 ${w} ${h}`}>
        {showGrid ? <Grid w={w} h={h} color={theme.grid} /> : null}
        <Circle cx={cx} cy={cy} r={16} fill={theme.force} />
        {mode === 'elliptical' ? (
          <Ellipse cx={cx} cy={cy} rx={rx} ry={ry} stroke={theme.accent} fill="none" />
        ) : (
          <Circle cx={cx} cy={cy} r={rx} stroke={theme.accent} fill="none" />
        )}
        <Circle cx={px} cy={py} r={6} fill={theme.accent2} />
        {!hideSolution ? <Arrow x1={px} y1={py} x2={cx} y2={cy} color={theme.vector} /> : null}
      </Svg>
    </View>
  );
}
