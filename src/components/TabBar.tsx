import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useI18n } from '../i18n/I18nContext';
import type { TranslationKey } from '../i18n/translations';
import { colors, space } from '../theme';
import type { TabKey } from '../types';
import { Icon, IconName } from './Icon';

const TABS: { key: TabKey; labelKey: TranslationKey; icon: IconName }[] = [
  { key: 'home', labelKey: 'tab.home', icon: 'home' },
  { key: 'workout', labelKey: 'tab.workout', icon: 'dumbbell' },
  { key: 'nutrition', labelKey: 'tab.nutrition', icon: 'apple' },
  { key: 'plans', labelKey: 'tab.plans', icon: 'clipboard' },
  { key: 'progress', labelKey: 'tab.progress', icon: 'chart' },
];

export function TabBar({
  active,
  onChange,
}: {
  active: TabKey;
  onChange: (k: TabKey) => void;
}) {
  const insets = useSafeAreaInsets();
  const { t } = useI18n();
  return (
    <View style={[styles.bar, { paddingBottom: Math.max(insets.bottom, space.sm) }]}>
      {TABS.map((tab) => {
        const isActive = tab.key === active;
        return (
          <Pressable key={tab.key} style={styles.item} onPress={() => onChange(tab.key)}>
            <Icon name={tab.icon} size={22} color={isActive ? colors.lime : colors.dim} />
            <Text style={[styles.label, isActive && { color: colors.lime }]}>
              {t(tab.labelKey)}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  bar: {
    flexDirection: 'row',
    backgroundColor: colors.surface,
    borderTopWidth: 1,
    borderTopColor: colors.borderSoft,
    paddingTop: 10,
    paddingHorizontal: 6,
  },
  item: { flex: 1, alignItems: 'center', gap: 3 },
  label: { color: colors.dim, fontSize: 10, fontWeight: '600' },
});
