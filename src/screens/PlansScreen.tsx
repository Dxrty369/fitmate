import React, { useState } from 'react';
import { Alert, Pressable, Text, View } from 'react-native';
import { Button } from '../components/Button';
import { Card } from '../components/Card';
import { Chip } from '../components/Chip';
import { Icon } from '../components/Icon';
import { Screen } from '../components/Screen';
import { ScreenHeader } from '../components/SectionHeader';
import { exerciseById } from '../data/exercises';
import { MEAL_PLANS } from '../data/mealPlans';
import { WORKOUT_PLANS } from '../data/workoutPlans';
import { localizedExercise, localizedMealPlan, localizedPlan } from '../i18n/content';
import { useI18n } from '../i18n/I18nContext';
import { useApp } from '../state/AppContext';
import { colors, radius, space } from '../theme';
import type { TabKey, WorkoutPlan } from '../types';

function planAccent(color: WorkoutPlan['color']): string {
  switch (color) {
    case 'lime':
      return colors.lime;
    case 'blue':
      return colors.blue;
    case 'orange':
      return colors.orange;
    default:
      return colors.purple;
  }
}

export function PlansScreen({
  onStartPlan,
  goToTab,
}: {
  onStartPlan: (plan: WorkoutPlan) => void;
  goToTab: (t: TabKey) => void;
}) {
  const { addMeals } = useApp();
  const { language, t } = useI18n();
  const [segment, setSegment] = useState<'workout' | 'meals'>('workout');

  const addMealPlan = (planId: string) => {
    const raw = MEAL_PLANS.find((p) => p.id === planId);
    if (!raw) return;
    const plan = localizedMealPlan(raw, language);
    addMeals(
      plan.meals.map((m) => ({
        mealType: m.mealType,
        name: m.name,
        kcal: m.kcal,
        protein: m.protein,
        fat: m.fat,
        carbs: m.carbs,
      })),
    );
    Alert.alert(
      t('plans.addedTitle'),
      t('plans.addedDesc', { n: plan.meals.length, title: plan.title }),
      [{ text: 'OK', onPress: () => goToTab('nutrition') }],
    );
  };

  return (
    <Screen>
      <ScreenHeader title={t('plans.title')} subtitle={t('plans.subtitle')} />

      <View style={{ flexDirection: 'row', gap: 6, marginBottom: space.lg }}>
        <Chip
          label={t('plans.workouts')}
          active={segment === 'workout'}
          onPress={() => setSegment('workout')}
        />
        <Chip
          label={t('plans.nutrition')}
          active={segment === 'meals'}
          onPress={() => setSegment('meals')}
          tone="orange"
        />
      </View>

      {segment === 'workout'
        ? WORKOUT_PLANS.map((rawPlan) => {
            const plan = localizedPlan(rawPlan, language);
            const accent = planAccent(plan.color);
            return (
              <Card key={plan.id} style={{ marginBottom: space.md }}>
                <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
                  <View style={{ width: 10, height: 10, borderRadius: 5, backgroundColor: accent }} />
                  <Text style={{ color: colors.text, fontSize: 16, fontWeight: '800', flex: 1 }}>
                    {plan.title}
                  </Text>
                  <Chip label={t('plans.perWeek', { n: plan.daysPerWeek })} tone="neutral" />
                </View>
                <View style={{ flexDirection: 'row', gap: 6, marginTop: 8 }}>
                  <Chip label={plan.level} tone="neutral" />
                  <Chip label={plan.focus} tone="neutral" />
                </View>
                <View style={{ marginTop: space.md, gap: 6 }}>
                  {plan.exercises.map((pe) => {
                    const ex = exerciseById(pe.exerciseId);
                    const exName = ex ? localizedExercise(ex, language).name : pe.exerciseId;
                    return (
                      <View
                        key={pe.exerciseId}
                        style={{ flexDirection: 'row', justifyContent: 'space-between', gap: 8 }}
                      >
                        <Text style={{ color: colors.muted, fontSize: 12, flex: 1 }} numberOfLines={1}>
                          {exName}
                        </Text>
                        <Text style={{ color: colors.dim, fontSize: 12 }}>
                          {pe.sets} × {pe.reps}
                        </Text>
                      </View>
                    );
                  })}
                </View>
                <Button
                  title={t('plans.startWorkout')}
                  onPress={() => onStartPlan(plan)}
                  size="sm"
                  style={{ marginTop: space.md }}
                />
              </Card>
            );
          })
        : MEAL_PLANS.map((raw) => {
            const mp = localizedMealPlan(raw, language);
            return (
              <Card key={mp.id} style={{ marginBottom: space.md }}>
                <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
                  <Text style={{ color: colors.text, fontSize: 16, fontWeight: '800', flex: 1 }}>
                    {mp.title}
                  </Text>
                  <Chip label={mp.tag} tone="orange" />
                </View>
                <Text style={{ color: colors.muted, fontSize: 12, marginTop: 6 }}>
                  {mp.kcal} {t('common.kcal')} ·{' '}
                  {t('nutrition.macrosShort', { p: mp.protein, f: mp.fat, c: mp.carbs })}
                </Text>
                <View style={{ marginTop: space.md, gap: space.sm }}>
                  {mp.meals.map((m, i) => (
                    <View key={i} style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
                      <View
                        style={{
                          width: 74,
                          borderRadius: radius.pill,
                          borderWidth: 1,
                          borderColor: colors.border,
                          paddingVertical: 2,
                          alignItems: 'center',
                        }}
                      >
                        <Text style={{ color: colors.dim, fontSize: 9, fontWeight: '600' }}>
                          {t(`meal.${m.mealType}`)}
                        </Text>
                      </View>
                      <Text style={{ color: colors.muted, fontSize: 12, flex: 1 }} numberOfLines={1}>
                        {m.name}
                      </Text>
                      <Text style={{ color: colors.dim, fontSize: 11 }}>{m.kcal}</Text>
                    </View>
                  ))}
                </View>
                <Button
                  title={t('plans.addToDiary')}
                  variant="secondary"
                  size="sm"
                  onPress={() => addMealPlan(mp.id)}
                  style={{ marginTop: space.md }}
                />
              </Card>
            );
          })}

      <Pressable
        onPress={() => goToTab('workout')}
        style={{
          flexDirection: 'row',
          alignItems: 'center',
          justifyContent: 'center',
          gap: 6,
          marginTop: space.sm,
        }}
      >
        <Icon name="dumbbell" size={13} color={colors.dim} />
        <Text style={{ color: colors.dim, fontSize: 12 }}>{t('plans.goToWorkouts')}</Text>
      </Pressable>
    </Screen>
  );
}
