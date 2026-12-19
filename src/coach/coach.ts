import type { TranslationKey } from '../i18n/translations';
import type { MealEntry, Profile, WeightEntry, WorkoutSession } from '../types';
import { lastNDays } from '../utils/date';
import { avg, kcalForDate, sumMacros, workoutStreak, workoutsThisWeek } from '../utils/stats';

export interface CoachText {
  key: TranslationKey;
  params?: Record<string, string | number>;
}

export interface CoachAdvice {
  headline: CoachText;
  tips: CoachText[];
  tag: CoachText;
}

interface CoachInput {
  profile: Profile;
  meals: MealEntry[];
  workouts: WorkoutSession[];
  weights: WeightEntry[];
  seed?: number;
}

const GENERAL_TIP_KEYS: TranslationKey[] = [
  'coach.tip.water',
  'coach.tip.sleep',
  'coach.tip.warmup',
  'coach.tip.protein',
  'coach.tip.overload',
  'coach.tip.veggies',
  'coach.tip.rest',
];

export function getCoachAdvice({ profile, meals, workouts, weights, seed = 0 }: CoachInput): CoachAdvice {
  const tips: CoachText[] = [];
  const week = workoutsThisWeek(workouts);
  const streak = workoutStreak(workouts);
  const days = lastNDays(7);
  const kcal7 = days.map((d) => kcalForDate(meals, d));
  const avgKcal = avg(kcal7.filter((k) => k > 0));
  const protein7 = avg(
    days
      .map((d) => sumMacros(meals.filter((m) => m.date === d)).protein)
      .filter((p) => p > 0),
  );

  const sortedWeights = [...weights].sort((a, b) => a.date.localeCompare(b.date));
  const firstW = sortedWeights[0];
  const lastW = sortedWeights[sortedWeights.length - 1];
  const weightDelta = firstW && lastW ? lastW.kg - firstW.kg : 0;

  let headline: CoachText;
  if (week.length === 0) {
    headline = { key: 'coach.headlineStart' };
    tips.push({ key: 'coach.noWorkoutWeek', params: { target: profile.weeklyWorkouts } });
    tips.push({ key: 'coach.shortWorkout' });
  } else if (week.length >= profile.weeklyWorkouts) {
    headline = { key: 'coach.headlineDone' };
    tips.push({ key: 'coach.goalDone', params: { n: week.length } });
  } else {
    headline = {
      key: 'coach.headlineRemaining',
      params: { n: profile.weeklyWorkouts - week.length },
    };
    tips.push({
      key: 'coach.remainingTip',
      params: { done: week.length, target: profile.weeklyWorkouts },
    });
  }

  if (protein7 > 0 && protein7 < profile.targetProtein * 0.7) {
    tips.push({
      key: 'coach.lowProtein',
      params: { avg: Math.round(protein7), target: profile.targetProtein },
    });
  }

  if (avgKcal > 0 && avgKcal > profile.targetKcal + 250) {
    tips.push({ key: 'coach.overKcal', params: { diff: Math.round(avgKcal - profile.targetKcal) } });
  } else if (avgKcal > 0 && avgKcal < profile.targetKcal - 300) {
    tips.push({ key: 'coach.underKcal', params: { diff: Math.round(profile.targetKcal - avgKcal) } });
  }

  if (sortedWeights.length >= 2) {
    if (profile.goal === 'cut' && weightDelta > 1.5) {
      tips.push({ key: 'coach.cutGaining', params: { d: weightDelta.toFixed(1) } });
    } else if (profile.goal === 'bulk' && weightDelta < -0.5) {
      tips.push({ key: 'coach.bulkLosing', params: { d: weightDelta.toFixed(1) } });
    } else if (profile.goal === 'cut' && weightDelta <= -0.2) {
      tips.push({ key: 'coach.cutLosing', params: { d: Math.abs(weightDelta).toFixed(1) } });
    }
  }

  if (streak >= 3) {
    tips.push({ key: 'coach.streak', params: { n: streak } });
  }

  const offset = (seed + new Date().getDate()) % GENERAL_TIP_KEYS.length;
  for (let i = 0; tips.length < 3 && i < GENERAL_TIP_KEYS.length; i += 1) {
    const key = GENERAL_TIP_KEYS[(offset + i) % GENERAL_TIP_KEYS.length];
    if (!tips.some((tip) => tip.key === key)) tips.push({ key });
  }

  const tag: CoachText =
    week.length === 0
      ? { key: 'coach.tagStart' }
      : streak >= 3
        ? { key: 'coach.tagStreak', params: { n: streak } }
        : { key: 'coach.tagWeek' };

  return { headline, tips: tips.slice(0, 3), tag };
}
