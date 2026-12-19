import React, { useEffect, useState } from 'react';
import { Alert, Pressable, StyleSheet, Text, View } from 'react-native';
import { Button } from '../components/Button';
import { Card } from '../components/Card';
import { Chip } from '../components/Chip';
import { EmptyState } from '../components/EmptyState';
import { ExerciseDetails, ExerciseInfoSheet } from '../components/ExerciseInfoSheet';
import { Field, NumInput } from '../components/Field';
import { Icon } from '../components/Icon';
import { Screen } from '../components/Screen';
import { ScreenHeader, SectionHeader } from '../components/SectionHeader';
import { Sheet } from '../components/Sheet';
import { EXERCISES, exerciseById } from '../data/exercises';
import { WORKOUT_PLANS } from '../data/workoutPlans';
import { localizedExercise, localizedPlan } from '../i18n/content';
import { useI18n } from '../i18n/I18nContext';
import { MUSCLE_LABELS } from '../i18n/translations';
import { useApp } from '../state/AppContext';
import { colors, radius, space } from '../theme';
import type { Exercise, WorkoutSession } from '../types';
import { formatDuration, parseDateKey, weekdayShort } from '../utils/date';
import { workoutSets, workoutsThisWeek, workoutVolume } from '../utils/stats';

export function WorkoutScreen() {
  const { activeWorkout } = useApp();
  return activeWorkout ? <ActiveWorkoutView /> : <WorkoutHomeView />;
}

function WorkoutHomeView() {
  const { workouts, profile, startWorkout, removeWorkout } = useApp();
  const { language, t } = useI18n();
  const week = workoutsThisWeek(workouts);

  const confirmDelete = (w: WorkoutSession) => {
    Alert.alert(t('workout.deleteTitle'), w.name, [
      { text: t('common.cancel'), style: 'cancel' },
      {
        text: t('common.delete'),
        style: 'destructive',
        onPress: () => removeWorkout(w.id),
      },
    ]);
  };

  return (
    <Screen>
      <ScreenHeader
        title={t('workout.title')}
        subtitle={t('workout.weekProgress', { done: week.length, target: profile.weeklyWorkouts })}
      />

      <Card>
        <Text style={{ color: colors.text, fontSize: 18, fontWeight: '800' }}>
          {t('workout.readyTitle')}
        </Text>
        <Text style={{ color: colors.muted, fontSize: 13, marginTop: 4, lineHeight: 19 }}>
          {t('workout.readyDesc')}
        </Text>
        <Button
          title={t('workout.startFree')}
          onPress={() => startWorkout()}
          style={{ marginTop: space.md }}
          full
        />
      </Card>

      <SectionHeader title={t('workout.quickStart')} />
      <View style={{ gap: space.md }}>
        {WORKOUT_PLANS.slice(0, 3).map((rawPlan) => {
          const plan = localizedPlan(rawPlan, language);
          const accent =
            plan.color === 'lime'
              ? colors.lime
              : plan.color === 'blue'
                ? colors.blue
                : plan.color === 'orange'
                  ? colors.orange
                  : colors.purple;
          return (
            <Pressable key={plan.id} onPress={() => startWorkout(plan)}>
              <Card style={{ padding: space.md, flexDirection: 'row', alignItems: 'center', gap: space.md }}>
                <View style={[styles.planDot, { backgroundColor: accent }]}>
                  <Icon name="dumbbell" size={16} color={colors.onAccent} />
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={{ color: colors.text, fontWeight: '700', fontSize: 14 }} numberOfLines={1}>
                    {plan.title}
                  </Text>
                  <Text style={{ color: colors.muted, fontSize: 11, marginTop: 2 }}>
                    {t('workout.exercisesMeta', { n: plan.exercises.length, level: plan.level })}
                  </Text>
                </View>
                <Icon name="chevron" size={14} color={colors.dim} />
              </Card>
            </Pressable>
          );
        })}
      </View>

      <SectionHeader title={t('workout.history')} />
      {workouts.length === 0 ? (
        <EmptyState
          icon="dumbbell"
          title={t('workout.noHistory')}
          subtitle={t('workout.noHistoryDesc')}
        />
      ) : (
        workouts.slice(0, 10).map((w) => (
          <HistoryRow key={w.id} workout={w} onDelete={() => confirmDelete(w)} />
        ))
      )}
    </Screen>
  );
}

function HistoryRow({ workout, onDelete }: { workout: WorkoutSession; onDelete: () => void }) {
  const { language, t } = useI18n();
  const durationMin = workout.finishedAt
    ? Math.max(0, Math.round((workout.finishedAt - workout.startedAt) / 60000))
    : 0;
  return (
    <Card style={styles.historyRow}>
      <View style={styles.dateBadge}>
        <Text style={{ color: colors.lime, fontSize: 16, fontWeight: '800' }}>
          {parseDateKey(workout.date).getDate()}
        </Text>
        <Text style={{ color: colors.muted, fontSize: 9 }}>
          {weekdayShort(workout.date, language)}
        </Text>
      </View>
      <View style={{ flex: 1 }}>
        <Text style={{ color: colors.text, fontWeight: '700', fontSize: 14 }} numberOfLines={1}>
          {workout.name}
        </Text>
        <Text style={{ color: colors.muted, fontSize: 11, marginTop: 2 }}>
          {t('workout.setsShort', { n: workoutSets(workout) })} ·{' '}
          {Math.round(workoutVolume(workout))} {t('common.kg')}
          {durationMin > 0 ? ` · ${durationMin} ${t('common.min')}` : ''}
        </Text>
      </View>
      <Pressable onPress={onDelete} hitSlop={10}>
        <Icon name="trash" size={16} color={colors.dim} />
      </Pressable>
    </Card>
  );
}

function ActiveWorkoutView() {
  const {
    activeWorkout,
    addSet,
    updateSet,
    toggleSet,
    removeSet,
    removeExercise,
    addExerciseToWorkout,
    finishWorkout,
    cancelWorkout,
  } = useApp();
  const { language, t } = useI18n();
  const [pickerOpen, setPickerOpen] = useState(false);
  const [infoExercise, setInfoExercise] = useState<Exercise | null>(null);
  const [restLeft, setRestLeft] = useState(0);

  useEffect(() => {
    if (restLeft <= 0) return;
    const timer = setTimeout(() => setRestLeft((s) => s - 1), 1000);
    return () => clearTimeout(timer);
  }, [restLeft]);

  if (!activeWorkout) return null;

  const totalSets = activeWorkout.exercises.reduce(
    (s, ex) => s + ex.sets.filter((x) => x.done).length,
    0,
  );
  const volume = workoutVolume(activeWorkout);

  const confirmFinish = () => {
    Alert.alert(
      t('workout.finishTitle'),
      t('workout.finishDesc', { sets: totalSets, volume: Math.round(volume) }),
      [
        { text: t('workout.notYet'), style: 'cancel' },
        { text: t('workout.finishConfirm'), onPress: finishWorkout },
      ],
    );
  };

  const confirmCancel = () => {
    Alert.alert(t('workout.cancelTitle'), t('workout.cancelDesc'), [
      { text: t('workout.keepGoing'), style: 'cancel' },
      { text: t('workout.cancel'), style: 'destructive', onPress: cancelWorkout },
    ]);
  };

  return (
    <Screen>
      <View style={styles.activeHeader}>
        <View style={{ flex: 1, paddingRight: space.md }}>
          <Text style={{ color: colors.lime, fontSize: 10, fontWeight: '800', letterSpacing: 1.5 }}>
            {t('workout.active')}
          </Text>
          <Text style={{ color: colors.text, fontSize: 21, fontWeight: '800', marginTop: 2 }} numberOfLines={1}>
            {activeWorkout.name}
          </Text>
          <Text style={{ color: colors.muted, fontSize: 11, marginTop: 2 }}>
            {t('workout.setsVolume', { sets: totalSets, volume: Math.round(volume) })}
          </Text>
        </View>
        <View style={{ alignItems: 'flex-end', gap: 6 }}>
          <Text style={styles.timer}>
            <Elapsed since={activeWorkout.startedAt} />
          </Text>
          <Pressable onPress={confirmCancel} hitSlop={8}>
            <Text style={{ color: colors.red, fontSize: 12, fontWeight: '600' }}>
              {t('workout.cancel')}
            </Text>
          </Pressable>
        </View>
      </View>

      {restLeft > 0 ? (
        <View style={styles.restBanner}>
          <Text style={{ color: colors.text, fontSize: 13, fontWeight: '700' }}>
            {t('workout.rest')} {formatDuration(restLeft * 1000)}
          </Text>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: space.lg }}>
            <Pressable onPress={() => setRestLeft((s) => s + 30)} hitSlop={8}>
              <Text style={{ color: colors.lime, fontSize: 12, fontWeight: '600' }}>+30</Text>
            </Pressable>
            <Pressable onPress={() => setRestLeft(0)} hitSlop={8}>
              <Text style={{ color: colors.muted, fontSize: 12, fontWeight: '600' }}>
                {t('workout.restSkip')}
              </Text>
            </Pressable>
          </View>
        </View>
      ) : null}

      {activeWorkout.exercises.length === 0 ? (
        <EmptyState
          icon="dumbbell"
          title={t('workout.emptyTitle')}
          subtitle={t('workout.emptyDesc')}
        />
      ) : (
        activeWorkout.exercises.map((ex) => {
          const meta = exerciseById(ex.exerciseId);
          const displayName = meta ? localizedExercise(meta, language).name : ex.name;
          return (
            <Card key={ex.id} style={{ marginBottom: space.md, padding: space.md }}>
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: space.sm }}>
                <Text style={{ color: colors.text, fontWeight: '700', fontSize: 15, flex: 1 }} numberOfLines={1}>
                  {displayName}
                </Text>
                <Chip label={MUSCLE_LABELS[language][ex.muscle]} tone="neutral" />
                <Pressable onPress={() => setInfoExercise(meta ?? null)} hitSlop={8}>
                  <Icon name="info" size={14} color={colors.dim} />
                </Pressable>
                <Pressable onPress={() => removeExercise(ex.id)} hitSlop={8}>
                  <Icon name="close" size={13} color={colors.dim} />
                </Pressable>
              </View>

              <View style={{ gap: 6 }}>
                {ex.sets.map((set, idx) => (
                  <View key={set.id} style={styles.setRow}>
                    <Text style={{ color: colors.dim, fontSize: 11, width: 32 }}>#{idx + 1}</Text>
                    <NumInput
                      value={set.weight}
                      onCommit={(n) => updateSet(ex.id, set.id, { weight: n })}
                      placeholder={t('common.kg')}
                      width={50}
                      suffix={t('common.kg')}
                    />
                    <Text style={{ color: colors.dim, fontSize: 11 }}>×</Text>
                    <NumInput
                      value={set.reps}
                      onCommit={(n) => updateSet(ex.id, set.id, { reps: Math.round(n) })}
                      placeholder={t('common.reps')}
                      width={44}
                    />
                    <View style={{ flex: 1 }} />
                    <Pressable
                      onPress={() => {
                        toggleSet(ex.id, set.id);
                        if (!set.done) setRestLeft(90);
                      }}
                      style={[
                        styles.checkBtn,
                        set.done && { backgroundColor: colors.lime, borderColor: colors.lime },
                      ]}
                    >
                      <Icon name="check" size={15} color={set.done ? colors.onAccent : colors.dim} />
                    </Pressable>
                    <Pressable onPress={() => removeSet(ex.id, set.id)} hitSlop={8}>
                      <Icon name="close" size={11} color={colors.dim} />
                    </Pressable>
                  </View>
                ))}
              </View>

              <Pressable
                onPress={() => addSet(ex.id)}
                style={{ marginTop: space.sm, flexDirection: 'row', alignItems: 'center', gap: 6 }}
              >
                <Icon name="plus" size={12} color={colors.lime} />
                <Text style={{ color: colors.lime, fontSize: 12, fontWeight: '600' }}>
                  {t('workout.addSet')}
                </Text>
              </Pressable>
            </Card>
          );
        })
      )}

      <Button
        title={t('workout.addExercise')}
        variant="secondary"
        onPress={() => setPickerOpen(true)}
        full
      />
      <Button
        title={
          totalSets > 0 ? t('workout.finishWithSets', { n: totalSets }) : t('workout.finish')
        }
        onPress={confirmFinish}
        disabled={activeWorkout.exercises.length === 0}
        full
        style={{ marginTop: space.md }}
      />

      <ExercisePicker
        visible={pickerOpen}
        onClose={() => setPickerOpen(false)}
        onPick={(id) => addExerciseToWorkout(id)}
      />

      <ExerciseInfoSheet
        exercise={infoExercise}
        visible={infoExercise !== null}
        onClose={() => setInfoExercise(null)}
      />
    </Screen>
  );
}

function ExercisePicker({
  visible,
  onClose,
  onPick,
}: {
  visible: boolean;
  onClose: () => void;
  onPick: (id: string) => void;
}) {
  const { language, t } = useI18n();
  const [query, setQuery] = useState('');
  const [openId, setOpenId] = useState<string | null>(null);
  const list = EXERCISES.filter((e) => {
    const name = localizedExercise(e, language).name.toLowerCase();
    return name.includes(query.trim().toLowerCase());
  });

  return (
    <Sheet visible={visible} onClose={onClose} title={t('workout.addExercise')}>
      <Field placeholder={t('workout.searchExercise')} value={query} onChangeText={setQuery} />
      <Text style={{ color: colors.dim, fontSize: 11, marginBottom: space.sm }}>
        {t('workout.tapExercise')}
      </Text>
      {list.map((ex) => {
        const expanded = openId === ex.id;
        const localized = localizedExercise(ex, language);
        return (
          <View key={ex.id} style={{ borderBottomWidth: 1, borderBottomColor: colors.borderSoft }}>
            <View style={{ flexDirection: 'row', alignItems: 'center' }}>
              <Pressable
                onPress={() => setOpenId(expanded ? null : ex.id)}
                style={{ flex: 1, paddingVertical: 10, flexDirection: 'row', alignItems: 'center', gap: 8 }}
              >
                <Icon name="info" size={14} color={expanded ? colors.lime : colors.dim} />
                <View style={{ flex: 1 }}>
                  <Text style={{ color: colors.text, fontSize: 14, fontWeight: '600' }}>
                    {localized.name}
                  </Text>
                  <Text style={{ color: colors.dim, fontSize: 11 }}>
                    {MUSCLE_LABELS[language][ex.muscle]}
                  </Text>
                </View>
              </Pressable>
              <Pressable onPress={() => onPick(ex.id)} hitSlop={8} style={{ padding: 8 }}>
                <Icon name="plus" size={16} color={colors.lime} />
              </Pressable>
            </View>
            {expanded ? (
              <View style={{ paddingBottom: space.md }}>
                <ExerciseDetails exercise={ex} />
              </View>
            ) : null}
          </View>
        );
      })}
      {list.length === 0 ? (
        <Text style={{ color: colors.dim, textAlign: 'center', padding: 16 }}>
          {t('common.notFound')}
        </Text>
      ) : null}
    </Sheet>
  );
}

function Elapsed({ since }: { since: number }) {
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    const timer = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(timer);
  }, []);
  return <>{formatDuration(now - since)}</>;
}

const styles = StyleSheet.create({
  restBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: colors.limeSoft,
    borderRadius: radius.md,
    paddingHorizontal: space.md,
    paddingVertical: 10,
    marginBottom: space.md,
  },
  planDot: {
    width: 38,
    height: 38,
    borderRadius: radius.md,
    alignItems: 'center',
    justifyContent: 'center',
  },
  historyRow: {
    padding: space.md,
    marginBottom: space.sm,
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.md,
  },
  dateBadge: {
    width: 40,
    height: 44,
    borderRadius: radius.sm,
    backgroundColor: colors.cardAlt,
    alignItems: 'center',
    justifyContent: 'center',
  },
  activeHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: space.lg,
  },
  timer: {
    color: colors.text,
    fontSize: 18,
    fontWeight: '700',
    fontVariant: ['tabular-nums'],
  },
  setRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: colors.cardAlt,
    borderRadius: radius.sm,
    paddingHorizontal: 8,
    paddingVertical: 6,
  },
  checkBtn: {
    width: 28,
    height: 28,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.card,
    borderWidth: 1,
    borderColor: colors.border,
  },
});
