import React from 'react';
import { G, Line, Polygon, Text as SvgText } from 'react-native-svg';

export function Arrow({
  x1,
  y1,
  x2,
  y2,
  color,
  label,
  dashed,
}: {
  x1: number;
  y1: number;
  x2: number;
  y2: number;
  color: string;
  label?: string;
  dashed?: boolean;
}) {
  const ang = Math.atan2(y2 - y1, x2 - x1);
  const hx = 10;
  const p1 = `${x2},${y2}`;
  const p2 = `${x2 - hx * Math.cos(ang - 0.4)},${y2 - hx * Math.sin(ang - 0.4)}`;
  const p3 = `${x2 - hx * Math.cos(ang + 0.4)},${y2 - hx * Math.sin(ang + 0.4)}`;
  const lx = x2 + 8 * Math.cos(ang);
  const ly = y2 + 8 * Math.sin(ang) - 6;
  return (
    <G>
      <Line x1={x1} y1={y1} x2={x2} y2={y2} stroke={color} strokeWidth={2.4} strokeDasharray={dashed ? '6 4' : undefined} />
      <Polygon points={`${p1} ${p2} ${p3}`} fill={color} />
      {label ? (
        <SvgText x={lx} y={ly} fill={color} fontSize={12} fontWeight="700">
          {label}
        </SvgText>
      ) : null}
    </G>
  );
}

export function Grid({ w, h, color }: { w: number; h: number; color: string }) {
  const lines = [];
  for (let x = 0; x <= w; x += 24) lines.push(<Line key={`vx${x}`} x1={x} y1={0} x2={x} y2={h} stroke={color} strokeWidth={1} />);
  for (let y = 0; y <= h; y += 24) lines.push(<Line key={`hy${y}`} x1={0} y1={y} x2={w} y2={y} stroke={color} strokeWidth={1} />);
  return <G>{lines}</G>;
}
