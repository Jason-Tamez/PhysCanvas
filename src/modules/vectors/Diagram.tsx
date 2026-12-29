import React from 'react';
import { View } from 'react-native';
import Svg, { Circle, Line, Text as SvgText } from 'react-native-svg';
import { Arrow, Grid } from '../../components/diagram/svgKit';
import type { ThemeColors } from '../../theme/colors';
import type { SolverResult } from '../../core/types';

export function VectorsDiagram({
  result,
  theme,
  showGrid,
  showLabels,
  showComponents,
  hideSolution,
}: {
  result: SolverResult;
  theme: ThemeColors;
  showGrid: boolean;
  showLabels: boolean;
  showComponents: boolean;
  hideSolution: boolean;
}) {
  const w = 340;
  const h = 280;
  const xs = (result.geometry.xs as number[]) || [];
  const ys = (result.geometry.ys as number[]) || [];
  const layout = String(result.geometry.layout ?? 'headtail');
  const max = Math.max(1, ...xs.map((x, i) => Math.hypot(x, ys[i] ?? 0)), Math.hypot(Number(result.geometry.Rx) || 0, Number(result.geometry.Ry) || 0));
  const s = 90 / max;
  const ox = 50;
  const oy = 200;
  const colors = [theme.vector, theme.force, theme.accent2, '#9ecbff', '#f0a0a0', '#d7b4ff'];

  let cx = 0;
  let cy = 0;
  const arrows = xs.map((x, i) => {
    const y = ys[i] ?? 0;
    const x1 = layout === 'headtail' ? ox + cx * s : ox;
    const y1 = layout === 'headtail' ? oy - cy * s : oy;
    const x2 = x1 + x * s;
    const y2 = y1 - y * s;
    if (layout === 'headtail') {
      cx += x;
      cy += y;
    }
    return { x1, y1, x2, y2, x, y, color: colors[i % colors.length], label: String.fromCharCode(65 + i) };
  });

  return (
    <View accessibilityLabel="2D vector diagram">
      <Svg width="100%" height={h} viewBox={`0 0 ${w} ${h}`}>
        {showGrid ? <Grid w={w} h={h} color={theme.grid} /> : null}
        <Line x1={20} y1={oy} x2={w - 16} y2={oy} stroke={theme.axis} strokeWidth={1.4} />
        <Line x1={ox} y1={16} x2={ox} y2={h - 16} stroke={theme.axis} strokeWidth={1.4} />
        <SvgText x={w - 28} y={oy - 6} fill={theme.muted} fontSize={11}>
          x
        </SvgText>
        <SvgText x={ox + 6} y={22} fill={theme.muted} fontSize={11}>
          y
        </SvgText>
        {arrows.map((a) => (
          <React.Fragment key={a.label}>
            <Arrow x1={a.x1} y1={a.y1} x2={a.x2} y2={a.y2} color={a.color} label={showLabels ? a.label : undefined} />
            {showComponents ? (
              <>
                <Line x1={a.x1} y1={a.y1} x2={a.x2} y2={a.y1} stroke={a.color} strokeDasharray="4 3" />
                <Line x1={a.x2} y1={a.y1} x2={a.x2} y2={a.y2} stroke={a.color} strokeDasharray="4 3" />
              </>
            ) : null}
          </React.Fragment>
        ))}
        {!hideSolution ? (
          <Arrow
            x1={ox}
            y1={oy}
            x2={ox + Number(result.geometry.Rx) * s}
            y2={oy - Number(result.geometry.Ry) * s}
            color={theme.accent2}
            label={showLabels ? 'R' : undefined}
          />
        ) : null}
        <Circle cx={ox} cy={oy} r={3} fill={theme.ink} />
      </Svg>
    </View>
  );
}
