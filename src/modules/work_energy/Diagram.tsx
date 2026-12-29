import React from 'react';
import { View } from 'react-native';
import Svg, { Rect, Text as SvgText } from 'react-native-svg';
import { Grid } from '../../components/diagram/svgKit';
import type { ThemeColors } from '../../theme/colors';
import type { SolverResult } from '../../core/types';

export function EnergyDiagram({
  result,
  theme,
  showGrid,
  hideSolution,
}: {
  result: SolverResult;
  theme: ThemeColors;
  showGrid: boolean;
  hideSolution: boolean;
}) {
  const w = 340;
  const h = 240;
  const bars = [
    { label: 'K', v: Number(result.geometry.Kf) || 0, c: theme.accent },
    { label: 'Ug', v: Number(result.geometry.Ugf) || 0, c: theme.force },
    { label: 'Us', v: Number(result.geometry.Us) || 0, c: theme.accent2 },
    { label: 'Wnc', v: Math.abs(Number(result.geometry.Wnc) || 0), c: theme.danger },
  ];
  const max = Math.max(1, ...bars.map((b) => Math.abs(b.v)));
  return (
    <View accessibilityLabel="Energy bar chart">
      <Svg width="100%" height={h} viewBox={`0 0 ${w} ${h}`}>
        {showGrid ? <Grid w={w} h={h} color={theme.grid} /> : null}
        {!hideSolution
          ? bars.map((b, i) => {
              const bh = (Math.abs(b.v) / max) * 140;
              return (
                <React.Fragment key={b.label}>
                  <Rect x={40 + i * 70} y={190 - bh} width={40} height={bh} fill={b.c} />
                  <SvgText x={44 + i * 70} y={210} fill={theme.ink} fontSize={12}>
                    {b.label}
                  </SvgText>
                </React.Fragment>
              );
            })
          : null}
      </Svg>
    </View>
  );
}
