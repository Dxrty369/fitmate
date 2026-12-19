import React from 'react';
import { View } from 'react-native';
import { colors } from '../theme';

export function ProgressBar({
  value,
  max,
  color = colors.lime,
  height = 8,
}: {
  value: number;
  max: number;
  color?: string;
  height?: number;
}) {
  const pct = max > 0 ? Math.min(1, Math.max(0, value / max)) : 0;
  return (
    <View
      style={{
        height,
        borderRadius: height / 2,
        backgroundColor: colors.cardAlt,
        overflow: 'hidden',
      }}
    >
      <View
        style={{
          width: `${pct * 100}%`,
          height,
          borderRadius: height / 2,
          backgroundColor: color,
        }}
      />
    </View>
  );
}
