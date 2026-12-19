import type { Macros, MealEntry, WorkoutSession } from '../types';
import { startOfWeekKey } from './date';

export function sumMacros(meals: MealEntry[]): Macros {
  return meals.reduce<Macros>(
    (acc, m) => ({
      kcal: acc.kcal + m.kcal,
      protein: acc.protein + m.protein,
      fat: acc.fat + m.fat,
      carbs: acc.carbs + m.carbs,
    }),
    { kcal: 0, protein: 0, fat: 0, carbs: 0 },
  );
}

export function workoutVolume(w: WorkoutSession): number {
  return w.exercises.reduce(
    (sum, ex) => sum + ex.sets.reduce((s, set) => (set.done ? s + set.weight * set.reps : s), 0),
    0,
  );
}

export function workoutSets(w: WorkoutSession): number {
  return w.exercises.reduce((sum, ex) => sum + ex.sets.filter((s) => s.done).length, 0);
}

export function workoutsThisWeek(workouts: WorkoutSession[]): WorkoutSession[] {
  const start = startOfWeekKey();
  return workouts.filter((w) => w.date >= start);
}

/** Скільки днів поспіль (до сьогодні або вчора) були тренування. */
export function workoutStreak(workouts: WorkoutSession[]): number {
  const days = new Set(workouts.map((w) => w.date));
  const today = new Date();
  const key = (d: Date) =>
    `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;

  const cursor = new Date(today);
  if (!days.has(key(cursor))) {
    cursor.setDate(cursor.getDate() - 1);
    if (!days.has(key(cursor))) return 0;
  }
  let streak = 0;
  while (days.has(key(cursor))) {
    streak += 1;
    cursor.setDate(cursor.getDate() - 1);
  }
  return streak;
}

export function mealsForDate(meals: MealEntry[], date: string): MealEntry[] {
  return meals.filter((m) => m.date === date);
}

export function kcalForDate(meals: MealEntry[], date: string): number {
  return mealsForDate(meals, date).reduce((sum, m) => sum + m.kcal, 0);
}

export function avg(values: number[]): number {
  if (values.length === 0) return 0;
  return values.reduce((a, b) => a + b, 0) / values.length;
}

export function round(n: number, digits = 0): number {
  const p = 10 ** digits;
  return Math.round(n * p) / p;
}
