import { storage } from '../storage';
import type { FoodSourceId } from '../types';

/** Джерела, які можна вмикати для пошуку за штрихкодом (національні таблиці - лише ручний пошук). */
export type BarcodeSourceId = Exclude<FoodSourceId, 'taco' | 'ciqual' | 'frida'>;

const SOURCE_LABELS: Record<FoodSourceId, string> = {
  off: 'Open Food Facts',
  usda: 'USDA',
  nutritionix: 'Nutritionix',
  edamam: 'Edamam',
  spoonacular: 'Spoonacular',
  taco: 'TACO',
  ciqual: 'Ciqual',
  frida: 'Frida',
};

export function sourceLabel(source: FoodSourceId): string {
  return SOURCE_LABELS[source];
}

/** Порядок за замовчуванням = пріоритет пошуку. */
export const DEFAULT_SOURCE_ORDER: BarcodeSourceId[] = [
  'off',
  'usda',
  'nutritionix',
  'edamam',
  'spoonacular',
];

const PREFS_KEY = 'fitmate.food-sources.v1';

/** Увімкнені джерела в порядку пріоритету. */
export async function getSourcePrefs(): Promise<BarcodeSourceId[]> {
  const saved = await storage.get<BarcodeSourceId[]>(PREFS_KEY);
  if (!Array.isArray(saved)) return DEFAULT_SOURCE_ORDER;
  const valid = saved.filter((id) => DEFAULT_SOURCE_ORDER.includes(id));
  return valid;
}

export async function setSourcePrefs(ids: BarcodeSourceId[]): Promise<void> {
  await storage.set(PREFS_KEY, ids);
}
