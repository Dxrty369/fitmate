import React, { useState } from 'react';
import { View } from 'react-native';
import Svg, { Circle, Line, Path } from 'react-native-svg';
import { colors } from '../theme';

export function LineChart({
  points,
  color = colors.lime,
  height = 150,
}: {
  points: { label: string; value: number }[];
  color?: string;
  height?: number;
}) {
  const [width, setWidth] = useState(0);
  const pad = 14;

  if (points.length === 0) {
    return <View style={{ height }} onLayout={() => undefined} />;
  }

  const values = points.map((p) => p.value);
  const min = Math.min(...values);
  const max = Math.max(...values);
  const span = max - min || 1;
  const innerW = Math.max(0, width - pad * 2);
  const innerH = height - pad * 2;

  const x = (i: number) =>
    pad + (points.length <= 1 ? innerW / 2 : (i / (points.length - 1)) * innerW);
  const y = (v: number) => pad + innerH - ((v - min) / span) * innerH;

  const line = points.map((p, i) => `${i === 0 ? 'M' : 'L'}${x(i)},${y(p.value)}`).join(' ');
  const area =
    points.length > 1
      ? `${line} L${x(points.length - 1)},${height - pad} L${x(0)},${height - pad} Z`
      : '';

  return (
    <View
      style={{ height }}
      onLayout={(e) => setWidth(e.nativeEvent.layout.width)}
    >
      {width > 0 ? (
        <Svg width={width} height={height}>
          {[0.25, 0.5, 0.75].map((f) => (
            <Line
              key={f}
              x1={pad}
              x2={width - pad}
              y1={pad + innerH * f}
              y2={pad + innerH * f}
              stroke={colors.borderSoft}
              strokeWidth={1}
            />
          ))}
          {area ? <Path d={area} fill={`${color}1A`} /> : null}
          {points.length > 1 ? (
            <Path
              d={line}
              stroke={color}
              strokeWidth={2.5}
              fill="none"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          ) : null}
          {points.map((p, i) => (
            <Circle
              key={i}
              cx={x(i)}
              cy={y(p.value)}
              r={i === points.length - 1 ? 5 : 3}
              fill={i === points.length - 1 ? color : colors.card}
              stroke={color}
              strokeWidth={2}
            />
          ))}
        </Svg>
      ) : null}
    </View>
  );
}
