import { storage } from '../storage';

export interface SavedMeal {
  id: string;
  name: string;
  kcal: number;
  protein: number;
  fat: number;
  carbs: number;
}

const KEY = 'fitmate.saved-meals.v1';

export async function getSavedMeals(): Promise<SavedMeal[]> {
  return (await storage.get<SavedMeal[]>(KEY)) ?? [];
}

export async function saveMeal(meal: Omit<SavedMeal, 'id'>): Promise<SavedMeal[]> {
  const list = await getSavedMeals();
  const id = `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`;
  const next = [{ ...meal, id }, ...list];
  await storage.set(KEY, next);
  return next;
}

export async function removeSavedMeal(id: string): Promise<SavedMeal[]> {
  const next = (await getSavedMeals()).filter((m) => m.id !== id);
  await storage.set(KEY, next);
  return next;
}
