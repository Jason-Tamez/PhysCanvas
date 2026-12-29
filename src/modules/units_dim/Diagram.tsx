import React from 'react';
import { View } from 'react-native';
import Svg, { Line, Rect, Text as SvgText } from 'react-native-svg';
import { Grid } from '../../components/diagram/svgKit';
import type { ThemeColors } from '../../theme/colors';
import type { SolverResult } from '../../core/types';

export function UnitsDiagram({
  result,
  theme,
  showGrid,
}: {
  result: SolverResult;
  theme: ThemeColors;
  showGrid: boolean;
}) {
  const w = 340;
  const h = 200;
  const resultVal = Number(result.geometry.result ?? result.geometry.prod ?? 0);
  return (
    <View accessibilityLabel="Unit conversion fence diagram">
      <Svg width="100%" height={h} viewBox={`0 0 ${w} ${h}`}>
        {showGrid ? <Grid w={w} h={h} color={theme.grid} /> : null}
        <Rect x={20} y={70} width={90} height={50} stroke={theme.accent} fill="none" />
        <Rect x={125} y={70} width={90} height={50} stroke={theme.force} fill="none" />
        <Rect x={230} y={70} width={90} height={50} stroke={theme.accent2} fill="none" />
        <Line x1={110} y1={95} x2={125} y2={95} stroke={theme.ink} />
        <Line x1={215} y1={95} x2={230} y2={95} stroke={theme.ink} />
        <SvgText x={30} y={100} fill={theme.ink} fontSize={12}>
          given
        </SvgText>
        <SvgText x={140} y={100} fill={theme.ink} fontSize={12}>
          factor
        </SvgText>
        <SvgText x={240} y={100} fill={theme.ink} fontSize={12}>
          {Number.isFinite(resultVal) ? resultVal.toPrecision(4) : '—'}
        </SvgText>
      </Svg>
    </View>
  );
}
