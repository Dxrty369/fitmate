import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { colors, radius, space } from '../theme';

function clean(n: number): number {
  return Math.round(n * 100) / 100;
}

export function Stepper({
  value,
  onChange,
  step = 1,
  min = 0,
  max = 9999,
  format,
}: {
  value: number;
  onChange: (n: number) => void;
  step?: number;
  min?: number;
  max?: number;
  format?: (n: number) => string;
}) {
  return (
    <View style={styles.row}>
      <Pressable
        onPress={() => onChange(clean(Math.max(min, value - step)))}
        style={({ pressed }) => [styles.btn, pressed && { opacity: 0.6 }]}
      >
        <Text style={styles.btnText}>−</Text>
      </Pressable>
      <Text style={styles.value}>{format ? format(value) : value}</Text>
      <Pressable
        onPress={() => onChange(clean(Math.min(max, value + step)))}
        style={({ pressed }) => [styles.btn, pressed && { opacity: 0.6 }]}
      >
        <Text style={styles.btnText}>+</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', gap: space.sm },
  btn: {
    width: 30,
    height: 30,
    borderRadius: radius.sm,
    backgroundColor: colors.cardAlt,
    borderWidth: 1,
    borderColor: colors.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  btnText: { color: colors.text, fontSize: 17, fontWeight: '700', lineHeight: 19 },
  value: {
    color: colors.text,
    fontSize: 15,
    fontWeight: '700',
    minWidth: 44,
    textAlign: 'center',
  },
});
