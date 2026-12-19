export type Goal = 'cut' | 'recomp' | 'bulk';

export type Sex = 'male' | 'female';

export type FoodSourceId =
  | 'off'
  | 'usda'
  | 'nutritionix'
  | 'edamam'
  | 'spoonacular'
  | 'taco'
  | 'ciqual'
  | 'frida';

export type MealType = 'breakfast' | 'lunch' | 'dinner' | 'snack';

export type MuscleGroup =
  | 'Груди'
  | 'Спина'
  | 'Ноги'
  | 'Плечі'
  | 'Руки'
  | 'Прес'
  | 'Все тіло'
  | 'Кардіо';

export type TabKey = 'home' | 'workout' | 'nutrition' | 'plans' | 'progress';

export interface Profile {
  name: string;
  goal: Goal;
  heightCm: number;
  weightKg: number;
  age: number;
  sex: Sex;
  targetKcal: number;
  targetProtein: number;
  targetFat: number;
  targetCarbs: number;
  weeklyWorkouts: number;
}

export interface Exercise {
  id: string;
  name: string;
  muscle: MuscleGroup;
  equipment: 'gym' | 'home' | 'bodyweight';
  steps: string[];
  tip: string;
}

export interface SetEntry {
  id: string;
  weight: number;
  reps: number;
  done: boolean;
}

export interface ExerciseEntry {
  id: string;
  exerciseId: string;
  name: string;
  muscle: MuscleGroup;
  sets: SetEntry[];
}

export interface WorkoutSession {
  id: string;
  date: string;
  name: string;
  planId?: string;
  exercises: ExerciseEntry[];
  completed: boolean;
  startedAt: number;
  finishedAt?: number;
}

export interface MealEntry {
  id: string;
  date: string;
  mealType: MealType;
  name: string;
  kcal: number;
  protein: number;
  fat: number;
  carbs: number;
}

export interface WeightEntry {
  id: string;
  date: string;
  kg: number;
}

export interface WorkoutPlan {
  id: string;
  title: string;
  level: string;
  daysPerWeek: number;
  focus: string;
  color: 'lime' | 'blue' | 'orange' | 'purple';
  exercises: { exerciseId: string; sets: number; reps: string }[];
}

export interface FoodItem {
  id: string;
  name: string;
  kcal100: number;
  protein100: number;
  fat100: number;
  carbs100: number;
  defaultGrams: number;
  imageUrl?: string;
  source?: FoodSourceId;
}

export interface MealPlan {
  id: string;
  title: string;
  tag: string;
  kcal: number;
  protein: number;
  fat: number;
  carbs: number;
  meals: {
    mealType: MealType;
    name: string;
    kcal: number;
    protein: number;
    fat: number;
    carbs: number;
  }[];
}

export interface Macros {
  kcal: number;
  protein: number;
  fat: number;
  carbs: number;
}
