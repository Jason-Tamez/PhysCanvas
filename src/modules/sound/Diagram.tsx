import React from 'react';
import { View } from 'react-native';
import Svg, { Circle, Line, Path, Rect } from 'react-native-svg';
import { Grid } from '../../components/diagram/svgKit';
import type { ThemeColors } from '../../theme/colors';
import type { SolverResult } from '../../core/types';

export function SoundDiagram({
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
  const h = 250;
  const mode = String(result.geometry.mode ?? 'doppler');
  if (mode === 'pipe') {
    const n = Number(result.geometry.n) || 1;
    const closed = String(result.geometry.pipe) === 'closed';
    const pts: string[] = [];
    for (let i = 0; i <= 60; i++) {
      const x = 40 + (i / 60) * 240;
      const y = 120 - 30 * Math.sin(((closed ? 2 * n - 1 : n) * Math.PI * i) / 60);
      pts.push(`${i === 0 ? 'M' : 'L'}${x},${y}`);
    }
    return (
      <View accessibilityLabel="Organ pipe standing wave">
        <Svg width="100%" height={h} viewBox={`0 0 ${w} ${h}`}>
          {showGrid ? <Grid w={w} h={h} color={theme.grid} /> : null}
          <Rect x={40} y={70} width={240} height={100} stroke={theme.ink} fill="none" />
          {!hideSolution ? <Path d={pts.join(' ')} stroke={theme.accent} fill="none" strokeWidth={2} /> : null}
        </Svg>
      </View>
    );
  }
  if (mode === 'shock') {
    const ang = ((Number(result.geometry.angle) || 30) * Math.PI) / 180;
    return (
      <View accessibilityLabel="Mach cone diagram">
        <Svg width="100%" height={h} viewBox={`0 0 ${w} ${h}`}>
          {showGrid ? <Grid w={w} h={h} color={theme.grid} /> : null}
          <Circle cx={220} cy={125} r={6} fill={theme.force} />
          <Line x1={220} y1={125} x2={220 - 140} y2={125 - 140 * Math.tan(ang)} stroke={theme.accent} />
          <Line x1={220} y1={125} x2={220 - 140} y2={125 + 140 * Math.tan(ang)} stroke={theme.accent} />
        </Svg>
      </View>
    );
  }
  const rings = [1, 2, 3, 4].map((k) => 18 * k + ((t * 30) % 18));
  return (
    <View accessibilityLabel="Doppler wavefront diagram">
      <Svg width="100%" height={h} viewBox={`0 0 ${w} ${h}`}>
        {showGrid ? <Grid w={w} h={h} color={theme.grid} /> : null}
        {rings.map((r, i) => (
          <Circle key={i} cx={150 + t * 8} cy={125} r={r} stroke={theme.accent} fill="none" />
        ))}
        <Circle cx={150 + t * 8} cy={125} r={6} fill={theme.force} />
        <Circle cx={280} cy={125} r={6} fill={theme.accent2} />
      </Svg>
    </View>
  );
}
