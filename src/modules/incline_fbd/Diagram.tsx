import React from 'react';
import { View } from 'react-native';
import Svg, { Line, Polygon, Rect, Text as SvgText } from 'react-native-svg';
import { Arrow, Grid } from '../../components/diagram/svgKit';
import type { ThemeColors } from '../../theme/colors';
import type { SolverResult } from '../../core/types';

export function InclineDiagram({
  result,
  theme,
  showGrid,
  showLabels,
  isolate,
  rotateAxes,
  hideSolution,
  t = 0,
}: {
  result: SolverResult;
  theme: ThemeColors;
  showGrid: boolean;
  showLabels: boolean;
  isolate: boolean;
  rotateAxes: boolean;
  hideSolution: boolean;
  t?: number;
}) {
  const w = 340;
  const h = 280;
  const mode = String(result.geometry.mode ?? 'incline');
  const theta = Number(result.geometry.theta) || 0;
  const a = Number(result.geometry.a) || 0;
  const travel = Math.min(70, Math.abs(a) * t * t * 8);

  if (mode === 'elevator') {
    return (
      <View accessibilityLabel="Elevator free-body diagram">
        <Svg width="100%" height={h} viewBox={`0 0 ${w} ${h}`}>
          {showGrid ? <Grid w={w} h={h} color={theme.grid} /> : null}
          <Rect x={110} y={40} width={120} height={180} stroke={theme.ink} fill="none" strokeWidth={2} />
          <Rect x={145} y={150} width={50} height={40} fill={theme.accent} />
          {!hideSolution ? <Arrow x1={170} y1={150} x2={170} y2={90} color={theme.force} label={showLabels ? 'N' : undefined} /> : null}
          <Arrow x1={170} y1={190} x2={170} y2={240} color={theme.vector} label={showLabels ? 'mg' : undefined} />
        </Svg>
      </View>
    );
  }

  if (mode === 'drag') {
    const vt = Number(result.geometry.vt) || 1;
    const y = 40 + Math.min(180, 20 * t * t);
    return (
      <View accessibilityLabel="Drag and terminal velocity diagram">
        <Svg width="100%" height={h} viewBox={`0 0 ${w} ${h}`}>
          {showGrid ? <Grid w={w} h={h} color={theme.grid} /> : null}
          <Rect x={155} y={y} width={30} height={30} fill={theme.accent} />
          <Arrow x1={170} y1={y + 30} x2={170} y2={y + 80} color={theme.vector} label={showLabels ? 'mg' : undefined} />
          {!hideSolution ? <Arrow x1={170} y1={y} x2={170} y2={y - 50} color={theme.force} label={showLabels ? 'Fd' : undefined} /> : null}
          <SvgText x={16} y={24} fill={theme.ink} fontSize={12}>
            {`v_t ≈ ${vt.toFixed(2)} m/s`}
          </SvgText>
        </Svg>
      </View>
    );
  }

  const baseY = 230;
  const x0 = 40;
  const x1 = 300;
  const rise = Math.tan(theta) * (x1 - x0);
  const topY = Math.max(40, baseY - rise);
  const blockX = 120 + travel * Math.cos(theta);
  const blockY = baseY - (blockX - x0) * Math.tan(theta) - 28;

  return (
    <View accessibilityLabel="Incline free-body diagram">
      <Svg width="100%" height={h} viewBox={`0 0 ${w} ${h}`}>
        {showGrid ? <Grid w={w} h={h} color={theme.grid} /> : null}
        {!isolate ? <Polygon points={`${x0},${baseY} ${x1},${baseY} ${x1},${topY}`} fill={theme.panel} stroke={theme.ink} /> : null}
        <Rect x={blockX} y={blockY} width={36} height={24} fill={theme.accent} transform={`rotate(${(-theta * 180) / Math.PI} ${blockX + 18} ${blockY + 12})`} />
        <Arrow x1={blockX + 18} y1={blockY + 12} x2={blockX + 18} y2={blockY + 70} color={theme.vector} label={showLabels ? 'mg' : undefined} />
        {!hideSolution ? (
          <>
            <Arrow
              x1={blockX + 18}
              y1={blockY + 12}
              x2={blockX + 18 - 40 * Math.sin(theta)}
              y2={blockY + 12 - 40 * Math.cos(theta)}
              color={theme.force}
              label={showLabels ? 'N' : undefined}
            />
            <Arrow
              x1={blockX + 18}
              y1={blockY + 12}
              x2={blockX + 18 - 36 * Math.cos(theta)}
              y2={blockY + 12 + 36 * Math.sin(theta)}
              color={theme.accent2}
              label={showLabels ? 'f' : undefined}
            />
          </>
        ) : null}
        {rotateAxes ? (
          <>
            <Line x1={blockX + 18} y1={blockY + 12} x2={blockX + 70} y2={blockY + 12 + 50 * Math.tan(theta)} stroke={theme.muted} />
            <SvgText x={blockX + 74} y={blockY + 20} fill={theme.muted} fontSize={11}>
              x′
            </SvgText>
          </>
        ) : null}
      </Svg>
    </View>
  );
}
