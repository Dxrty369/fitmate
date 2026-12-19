import React from 'react';
import { Text, View } from 'react-native';
import { useI18n } from '../i18n/I18nContext';
import { colors } from '../theme';
import { ProgressBar } from './ProgressBar';

export function MacroRow({
  label,
  value,
  target,
  color,
}: {
  label: string;
  value: number;
  target: number;
  color: string;
}) {
  const { t } = useI18n();
  return (
    <View>
      <View
        style={{
          flexDirection: 'row',
          justifyContent: 'space-between',
          marginBottom: 4,
        }}
      >
        <Text style={{ color: colors.muted, fontSize: 11 }}>{label}</Text>
        <Text style={{ color: colors.text, fontSize: 11, fontWeight: '600' }}>
          {Math.round(value)} / {target} {t('common.grams')}
        </Text>
      </View>
      <ProgressBar value={value} max={target} color={color} height={6} />
    </View>
  );
}
