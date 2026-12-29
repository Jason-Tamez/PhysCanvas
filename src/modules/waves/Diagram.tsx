import React from 'react';
import { View } from 'react-native';
import Svg, { Circle, Path } from 'react-native-svg';
import { Grid } from '../../components/diagram/svgKit';
import type { ThemeColors } from '../../theme/colors';
import type { SolverResult } from '../../core/types';

export function WavesDiagram({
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
  const h = 240;
  const mode = String(result.geometry.mode ?? 'traveling');
  const n = Number(result.geometry.n) || 1;
  const pts: string[] = [];
  for (let i = 0; i <= 80; i++) {
    const x = 20 + (300 * i) / 80;
    let y = 120;
    if (mode === 'standing') y = 120 - 40 * Math.sin((n * Math.PI * i) / 80) * Math.cos(t * 4);
    else if (mode === 'beats') y = 120 - 30 * Math.sin(t * 8) * Math.cos(t * 40);
    else y = 120 - 36 * Math.sin((i / 80) * 4 * Math.PI - t * 5);
    pts.push(`${i === 0 ? 'M' : 'L'}${x},${y}`);
  }
  return (
    <View accessibilityLabel="Wave canvas">
      <Svg width="100%" height={h} viewBox={`0 0 ${w} ${h}`}>
        {showGrid ? <Grid w={w} h={h} color={theme.grid} /> : null}
        {!hideSolution ? <Path d={pts.join(' ')} stroke={theme.accent} fill="none" strokeWidth={2.4} /> : null}
        {mode === 'standing'
          ? Array.from({ length: n + 1 }).map((_, i) => (
              <Circle key={i} cx={20 + (300 * i) / n} cy={120} r={3} fill={theme.force} />
            ))
          : null}
      </Svg>
    </View>
  );
}
