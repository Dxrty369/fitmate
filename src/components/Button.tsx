import React from 'react';
import { Pressable, StyleProp, StyleSheet, Text, View, ViewStyle } from 'react-native';
import { colors, radius, space } from '../theme';

type Variant = 'primary' | 'secondary' | 'ghost' | 'danger';
type Size = 'md' | 'sm';

interface Props {
  title: string;
  onPress: () => void;
  variant?: Variant;
  size?: Size;
  disabled?: boolean;
  full?: boolean;
  icon?: React.ReactNode;
  style?: StyleProp<ViewStyle>;
}

export function Button({
  title,
  onPress,
  variant = 'primary',
  size = 'md',
  disabled,
  full,
  icon,
  style,
}: Props) {
  const labelColor =
    variant === 'primary'
      ? colors.onAccent
      : variant === 'danger'
        ? colors.red
        : colors.text;

  return (
    <Pressable
      onPress={onPress}
      disabled={disabled}
      style={({ pressed }) => [
        styles.base,
        size === 'sm' ? styles.sm : styles.md,
        variant === 'primary' && { backgroundColor: colors.lime },
        variant === 'secondary' && { backgroundColor: colors.cardAlt },
        variant === 'ghost' && { backgroundColor: 'transparent', borderWidth: 1, borderColor: colors.border },
        variant === 'danger' && { backgroundColor: colors.redSoft },
        full && { alignSelf: 'stretch' },
        pressed && !disabled && { opacity: 0.75 },
        disabled && { opacity: 0.4 },
        style,
      ]}
    >
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
        {icon}
        <Text
          style={[
            styles.label,
            size === 'sm' && { fontSize: 13 },
            { color: labelColor },
          ]}
        >
          {title}
        </Text>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  base: {
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: radius.md,
    alignSelf: 'flex-start',
  },
  md: { paddingVertical: 13, paddingHorizontal: space.xl },
  sm: { paddingVertical: 8, paddingHorizontal: space.md },
  label: { fontSize: 15, fontWeight: '700' },
});
