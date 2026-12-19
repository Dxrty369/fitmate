import React from 'react';
import { Text, View } from 'react-native';
import { SECONDARY_MUSCLES } from '../data/exercises';
import { localizedExercise } from '../i18n/content';
import { useI18n } from '../i18n/I18nContext';
import { MUSCLE_LABELS } from '../i18n/translations';
import { colors, radius, space } from '../theme';
import type { Exercise } from '../types';
import { Body3D } from './Body3D';
import { Button } from './Button';
import { Chip } from './Chip';
import { Sheet } from './Sheet';

const EQUIPMENT_KEY = {
  gym: 'equipment.gym',
  home: 'equipment.home',
  bodyweight: 'equipment.bodyweight',
} as const;

class View3DBoundary extends React.Component<
  { fallback: React.ReactNode; children: React.ReactNode },
  { failed: boolean }
> {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  render() {
    return this.state.failed ? this.props.fallback : this.props.children;
  }
}

/** Візуальний приклад вправи: 3D-модель м'язів + покрокова техніка. */
export function ExerciseDetails({ exercise }: { exercise: Exercise }) {
  const { language, t } = useI18n();
  const ex = localizedExercise(exercise, language);
  const secondary = SECONDARY_MUSCLES[ex.id] ?? [];
  const unavailable = (
    <Text style={{ color: colors.dim, fontSize: 12, paddingVertical: 60 }}>
      {t('exercise.unavailable')}
    </Text>
  );

  return (
    <View>
      <View
        style={{
          backgroundColor: colors.cardAlt,
          borderRadius: radius.lg,
          paddingVertical: space.md,
          paddingHorizontal: space.sm,
          alignItems: 'center',
        }}
      >
        <View3DBoundary fallback={unavailable}>
          <Body3D
            muscle={ex.muscle}
            secondary={secondary}
            height={260}
            fallback={unavailable}
          />
        </View3DBoundary>
        <Text style={{ color: colors.dim, fontSize: 9, marginTop: 4 }}>
          {t('exercise.attribution')}
        </Text>
        <View style={{ flexDirection: 'row', gap: 6, marginTop: space.sm }}>
          <Chip label={MUSCLE_LABELS[language][ex.muscle]} active tone="lime" />
          <Chip label={t(EQUIPMENT_KEY[ex.equipment])} tone="neutral" />
        </View>
        <View style={{ flexDirection: 'row', gap: 14, marginTop: space.sm }}>
          <LegendDot color={colors.lime} label={t('exercise.targetMuscles')} />
          {secondary.length > 0 ? (
            <LegendDot color="rgba(200,245,66,0.4)" label={t('exercise.secondaryMuscles')} />
          ) : null}
        </View>
        {secondary.length > 0 ? (
          <Text style={{ color: colors.dim, fontSize: 11, marginTop: 4, textAlign: 'center' }}>
            {t('exercise.alsoInvolved', {
              list: secondary.map((m) => MUSCLE_LABELS[language][m]).join(', '),
            })}
          </Text>
        ) : null}
      </View>

      <Text style={styles.title}>{t('exercise.technique')}</Text>
      <View style={{ gap: space.md }}>
        {ex.steps.map((step, i) => (
          <View key={i} style={{ flexDirection: 'row', gap: space.md }}>
            <View style={styles.num}>
              <Text style={styles.numText}>{i + 1}</Text>
            </View>
            <Text style={styles.step}>{step}</Text>
          </View>
        ))}
      </View>

      <View style={styles.tip}>
        <Text style={{ color: colors.lime, fontSize: 10, fontWeight: '800', letterSpacing: 0.8 }}>
          {t('exercise.tip')}
        </Text>
        <Text style={{ color: colors.text, fontSize: 13, lineHeight: 19, marginTop: 4 }}>
          {ex.tip}
        </Text>
      </View>
    </View>
  );
}

export function ExerciseInfoSheet({
  exercise,
  visible,
  onClose,
  actionLabel,
  onAction,
}: {
  exercise: Exercise | null;
  visible: boolean;
  onClose: () => void;
  actionLabel?: string;
  onAction?: () => void;
}) {
  const { language, t } = useI18n();
  const localized = exercise ? localizedExercise(exercise, language) : null;

  return (
    <Sheet visible={visible} onClose={onClose} title={localized?.name ?? t('exercise.title')}>
      {exercise ? (
        <View>
          <ExerciseDetails exercise={exercise} />
          {actionLabel && onAction ? (
            <Button title={actionLabel} onPress={onAction} full style={{ marginTop: space.md }} />
          ) : null}
        </View>
      ) : null}
    </Sheet>
  );
}

function LegendDot({ color, label }: { color: string; label: string }) {
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 5 }}>
      <View style={{ width: 7, height: 7, borderRadius: 3.5, backgroundColor: color }} />
      <Text style={{ color: colors.dim, fontSize: 10 }}>{label}</Text>
    </View>
  );
}

const styles = {
  title: {
    color: colors.text,
    fontSize: 15,
    fontWeight: '700' as const,
    marginTop: space.lg,
    marginBottom: space.md,
  },
  num: {
    width: 22,
    height: 22,
    borderRadius: 11,
    backgroundColor: colors.limeSoft,
    alignItems: 'center' as const,
    justifyContent: 'center' as const,
    marginTop: 1,
  },
  numText: { color: colors.lime, fontSize: 11, fontWeight: '800' as const },
  step: { color: colors.muted, fontSize: 13, lineHeight: 20, flex: 1 },
  tip: {
    backgroundColor: colors.limeSoft,
    borderWidth: 1,
    borderColor: 'rgba(200,245,66,0.3)',
    borderRadius: radius.md,
    padding: space.md,
    marginTop: space.lg,
  },
};
