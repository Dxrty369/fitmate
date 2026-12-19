import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { colors, radius, space } from '../theme';

export function StatTile({
  label,
  value,
  unit,
  accent = colors.lime,
  hint,
}: {
  label: string;
  value: string;
  unit?: string;
  accent?: string;
  hint?: string;
}) {
  return (
    <View style={styles.tile}>
      <Text style={styles.label}>{label}</Text>
      <View style={styles.valueRow}>
        <Text style={[styles.value, { color: accent }]}>{value}</Text>
        {unit ? <Text style={styles.unit}>{unit}</Text> : null}
      </View>
      {hint ? <Text style={styles.hint}>{hint}</Text> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  tile: {
    flex: 1,
    backgroundColor: colors.card,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.borderSoft,
    padding: space.md,
  },
  label: { color: colors.muted, fontSize: 11, fontWeight: '600', marginBottom: 6 },
  valueRow: { flexDirection: 'row', alignItems: 'baseline', gap: 3 },
  value: { fontSize: 20, fontWeight: '800' },
  unit: { color: colors.muted, fontSize: 11, fontWeight: '600' },
  hint: { color: colors.dim, fontSize: 10, marginTop: 4 },
});
