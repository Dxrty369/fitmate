import React from 'react';
import { Text, View } from 'react-native';
import { colors } from '../theme';

export function BarChart({
  data,
  color = colors.blue,
  height = 110,
  target,
  formatValue,
}: {
  data: { label: string; value: number }[];
  color?: string;
  height?: number;
  target?: number;
  formatValue?: (v: number) => string;
}) {
  const max = Math.max(...data.map((d) => d.value), target ?? 0, 1);
  const chartH = height - 18;
  return (
    <View>
      <View style={{ flexDirection: 'row', alignItems: 'flex-end', gap: 6, height }}>
        {data.map((d, i) => {
          const h = d.value > 0 ? Math.max(4, (d.value / max) * chartH) : 3;
          const reached = target !== undefined && d.value >= target;
          return (
            <View
              key={i}
              style={{ flex: 1, alignItems: 'center', justifyContent: 'flex-end' }}
            >
              <Text style={{ color: colors.muted, fontSize: 9, marginBottom: 3 }} numberOfLines={1}>
                {d.value > 0 ? (formatValue ? formatValue(d.value) : Math.round(d.value)) : ''}
              </Text>
              <View
                style={{
                  width: '100%',
                  height: h,
                  borderRadius: 6,
                  backgroundColor:
                    d.value === 0 ? colors.cardAlt : reached ? color : `${color}88`,
                }}
              />
            </View>
          );
        })}
      </View>
      <View style={{ flexDirection: 'row', gap: 6, marginTop: 6 }}>
        {data.map((d, i) => (
          <Text
            key={i}
            style={{ flex: 1, textAlign: 'center', color: colors.dim, fontSize: 10 }}
          >
            {d.label}
          </Text>
        ))}
      </View>
    </View>
  );
}
