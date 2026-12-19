import React from 'react';
import { Pressable, StyleSheet, Text } from 'react-native';
import { colors, radius, space } from '../theme';

export type ChipTone = 'lime' | 'orange' | 'blue' | 'purple' | 'red' | 'neutral';

const TONES: Record<ChipTone, string> = {
  lime: colors.lime,
  orange: colors.orange,
  blue: colors.blue,
  purple: colors.purple,
  red: colors.red,
  neutral: colors.text,
};

export function Chip({
  label,
  active,
  onPress,
  tone = 'lime',
}: {
  label: string;
  active?: boolean;
  onPress?: () => void;
  tone?: ChipTone;
}) {
  const toneColor = TONES[tone];
  return (
    <Pressable
      onPress={onPress}
      disabled={!onPress}
      style={[
        styles.chip,
        active
          ? { backgroundColor: toneColor, borderColor: toneColor }
          : { backgroundColor: colors.cardAlt, borderColor: colors.border },
      ]}
    >
      <Text style={[styles.text, active && { color: colors.onAccent }]}>{label}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  chip: {
    borderRadius: radius.pill,
    borderWidth: 1,
    paddingHorizontal: space.md,
    paddingVertical: 6,
  },
  text: { color: colors.muted, fontSize: 12, fontWeight: '600' },
});
