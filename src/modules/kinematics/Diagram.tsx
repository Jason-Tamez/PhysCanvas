import React from 'react';
import { View } from 'react-native';
import Svg, { Circle, Line, Path, Text as SvgText } from 'react-native-svg';
import { Arrow, Grid } from '../../components/diagram/svgKit';
import type { ThemeColors } from '../../theme/colors';
import type { SolverResult } from '../../core/types';

export function KinematicsDiagram({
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
  const h = 280;
  const mode = String(result.geometry.mode ?? 'projectile');
  if (mode === 'projectile') {
    const vx = Number(result.geometry.vx) || 1;
    const vy = Number(result.geometry.vy) || 1;
    const g = Number(result.geometry.g) || 9.8;
    const h0 = Number(result.geometry.h0) || 0;
    const T = Number(result.geometry.tFlight) || 1;
    const pts: string[] = [];
    for (let i = 0; i <= 40; i++) {
      const tt = (T * i) / 40;
      const x = 30 + vx * tt * 8;
      const y = 230 - (h0 + vy * tt - 0.5 * g * tt * tt) * 8;
      pts.push(`${i === 0 ? 'M' : 'L'}${x},${y}`);
    }
    const tt = Math.min(T, t);
    const px = 30 + vx * tt * 8;
    const py = 230 - (h0 + vy * tt - 0.5 * g * tt * tt) * 8;
    return (
      <View accessibilityLabel="Projectile arc diagram">
        <Svg width="100%" height={h} viewBox={`0 0 ${w} ${h}`}>
          {showGrid ? <Grid w={w} h={h} color={theme.grid} /> : null}
          <Line x1={20} y1={230} x2={320} y2={230} stroke={theme.ink} />
          <Path d={pts.join(' ')} stroke={theme.accent} fill="none" strokeWidth={2} />
          <Circle cx={px} cy={py} r={5} fill={theme.force} />
          {!hideSolution ? <Arrow x1={px} y1={py} x2={px + vx * 2} y2={py - (vy - g * tt) * 2} color={theme.vector} label={showLabels ? 'v' : undefined} /> : null}
        </Svg>
      </View>
    );
  }
  if (mode === 'circular') {
    const ang = t * (Number(result.geometry.v) || 1) / Math.max(0.05, Number(result.geometry.r) || 1);
    const cx = 170;
    const cy = 140;
    const R = 70;
    return (
      <View accessibilityLabel="Uniform circular motion diagram">
        <Svg width="100%" height={h} viewBox={`0 0 ${w} ${h}`}>
          {showGrid ? <Grid w={w} h={h} color={theme.grid} /> : null}
          <Circle cx={cx} cy={cy} r={R} stroke={theme.accent} fill="none" />
          <Circle cx={cx + R * Math.cos(ang)} cy={cy + R * Math.sin(ang)} r={6} fill={theme.force} />
        </Svg>
      </View>
    );
  }
  if (mode === 'relative') {
    return (
      <View accessibilityLabel="Relative velocity triangle">
        <Svg width="100%" height={h} viewBox={`0 0 ${w} ${h}`}>
          {showGrid ? <Grid w={w} h={h} color={theme.grid} /> : null}
          <Arrow x1={60} y1={200} x2={60} y2={80} color={theme.accent} label={showLabels ? 'v_boat' : undefined} />
          <Arrow x1={60} y1={200} x2={160} y2={200} color={theme.force} label={showLabels ? 'v_current' : undefined} />
          {!hideSolution ? <Arrow x1={60} y1={200} x2={160} y2={80} color={theme.accent2} label={showLabels ? 'v_AC' : undefined} /> : null}
        </Svg>
      </View>
    );
  }
  const x0 = Number(result.geometry.x0) || 0;
  const v0 = Number(result.geometry.v0) || 0;
  const a = Number(result.geometry.a) || 0;
  const pts: string[] = [];
  for (let i = 0; i <= 40; i++) {
    const tt = (3 * i) / 40;
    const x = 30 + tt * 90;
    const y = 200 - (x0 + v0 * tt + 0.5 * a * tt * tt) * 4;
    pts.push(`${i === 0 ? 'M' : 'L'}${x},${y}`);
  }
  return (
    <View accessibilityLabel="1D kinematics x(t) curve">
      <Svg width="100%" height={h} viewBox={`0 0 ${w} ${h}`}>
        {showGrid ? <Grid w={w} h={h} color={theme.grid} /> : null}
        <Path d={pts.join(' ')} stroke={theme.accent} fill="none" strokeWidth={2} />
        <SvgText x={20} y={24} fill={theme.ink} fontSize={12}>
          x(t)
        </SvgText>
      </Svg>
    </View>
  );
}
