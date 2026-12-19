import { storage } from '../storage';
import type { FoodItem } from '../types';

const RECENT_KEY = 'fitmate.recent-foods.v1';
const FAVORITE_KEY = 'fitmate.favorite-foods.v1';
const MAX_RECENT = 20;

export async function getRecentFoods(): Promise<FoodItem[]> {
  return (await storage.get<FoodItem[]>(RECENT_KEY)) ?? [];
}

/** Додає продукт на початок списку нещодавніх (без дублікатів). */
export async function pushRecentFood(item: FoodItem): Promise<void> {
  const list = await getRecentFoods();
  const next = [item, ...list.filter((x) => x.id !== item.id)].slice(0, MAX_RECENT);
  await storage.set(RECENT_KEY, next);
}

export async function getFavoriteFoods(): Promise<FoodItem[]> {
  return (await storage.get<FoodItem[]>(FAVORITE_KEY)) ?? [];
}

/** Додає/прибирає продукт з обраного; повертає новий стан. */
export async function toggleFavoriteFood(item: FoodItem): Promise<boolean> {
  const list = await getFavoriteFoods();
  const exists = list.some((x) => x.id === item.id);
  const next = exists ? list.filter((x) => x.id !== item.id) : [item, ...list];
  await storage.set(FAVORITE_KEY, next);
  return !exists;
}
