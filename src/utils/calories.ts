import type { Goal, Sex } from '../types';

export interface BodyStats {
  heightCm: number;
  weightKg: number;
  age: number;
  sex: Sex;
  weeklyWorkouts: number;
}

export interface CalorieTargets {
  kcal: number;
  protein: number;
  fat: number;
  carbs: number;
}

/** Коефіцієнт активності за кількістю тренувань на тиждень. */
export function activityFactor(weeklyWorkouts: number): number {
  if (weeklyWorkouts <= 2) return 1.375;
  if (weeklyWorkouts <= 4) return 1.55;
  if (weeklyWorkouts <= 6) return 1.725;
  return 1.9;
}

/** Базова метаболічна ставка за Mifflin-St Jeor, ккал/день. */
export function basalMetabolicRate({ heightCm, weightKg, age, sex }: BodyStats): number {
  return 10 * weightKg + 6.25 * heightCm - 5 * age + (sex === 'male' ? 5 : -161);
}

/** Добова витрата калорій (BMR × активність), ккал/день. */
export function maintenanceKcal(stats: BodyStats): number {
  return basalMetabolicRate(stats) * activityFactor(stats.weeklyWorkouts);
}

/** Поправка калорій під ціль: дефіцит / підтримка / профіцит. */
const GOAL_FACTOR: Record<Goal, number> = { cut: 0.8, recomp: 1, bulk: 1.125 };

/** Білок, г на кг ваги, залежно від цілі. */
const PROTEIN_PER_KG: Record<Goal, number> = { cut: 2, recomp: 1.8, bulk: 1.6 };

const roundTo = (value: number, step: number) => Math.round(value / step) * step;

/** Цільові калорії та макроси під ціль користувача. */
export function targetsForGoal(goal: Goal, stats: BodyStats): CalorieTargets {
  const kcal = Math.max(1200, roundTo(maintenanceKcal(stats) * GOAL_FACTOR[goal], 10));
  const protein = roundTo(stats.weightKg * PROTEIN_PER_KG[goal], 5);
  const fat = roundTo((kcal * 0.25) / 9, 5);
  const carbs = Math.max(0, roundTo((kcal - protein * 4 - fat * 9) / 4, 5));
  return { kcal, protein, fat, carbs };
}
