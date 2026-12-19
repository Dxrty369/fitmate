import type { FoodItem } from '../types';

/** Округлення до одного знака після коми. */
const round1 = (n: number) => Math.round(n * 10) / 10;

export interface Nutrients {
  kcal: number;
  protein: number;
  fat: number;
  carbs: number;
}

/** Збирає FoodItem з макросів на 100 г; null, якщо немає назви або жодного макросу. */
export function makeFood(
  id: string,
  name: string,
  n: Nutrients,
  defaultGrams = 100,
): FoodItem | null {
  if (!name.trim()) return null;
  if (n.kcal <= 0 && n.protein <= 0 && n.fat <= 0 && n.carbs <= 0) return null;
  return {
    id,
    name: name.trim(),
    kcal100: Math.round(n.kcal),
    protein100: round1(n.protein),
    fat100: round1(n.fat),
    carbs100: round1(n.carbs),
    defaultGrams,
  };
}

// ---------- USDA FoodData Central ----------

export interface UsdaFood {
  fdcId?: number;
  description?: string;
  brandOwner?: string;
  gtinUpc?: string;
  foodNutrients?: { nutrientId?: number; value?: number }[];
}

/** Branded Foods віддають макроси на 100 г. */
export function parseUsdaFood(food: UsdaFood): FoodItem | null {
  const byId = new Map<number, number>();
  for (const n of food.foodNutrients ?? []) {
    if (typeof n.nutrientId === 'number' && typeof n.value === 'number') {
      byId.set(n.nutrientId, n.value);
    }
  }
  const name = [food.brandOwner, food.description].filter(Boolean).join(' · ');
  return makeFood(`usda-${food.fdcId ?? name}`, name, {
    // 1008 = енергія (ккал), 1003 = білок, 1004 = жири, 1005 = вуглеводи
    kcal: byId.get(1008) ?? 0,
    protein: byId.get(1003) ?? 0,
    fat: byId.get(1004) ?? 0,
    carbs: byId.get(1005) ?? 0,
  });
}

// ---------- Nutritionix ----------

export interface NutritionixFood {
  food_name?: string;
  brand_name?: string;
  nf_calories?: number;
  nf_protein?: number;
  nf_total_fat?: number;
  nf_total_carbohydrate?: number;
  serving_weight_grams?: number;
}

/** Значення приходять на порцію; serving_weight_grams задає вагу порції. */
export function parseNutritionixFood(food: NutritionixFood): FoodItem | null {
  const grams = food.serving_weight_grams && food.serving_weight_grams > 0 ? food.serving_weight_grams : 100;
  const factor = 100 / grams;
  const name = [food.brand_name, food.food_name].filter(Boolean).join(' · ');
  return makeFood(`nutritionix-${food.food_name ?? name}`, name, {
    kcal: (food.nf_calories ?? 0) * factor,
    protein: (food.nf_protein ?? 0) * factor,
    fat: (food.nf_total_fat ?? 0) * factor,
    carbs: (food.nf_total_carbohydrate ?? 0) * factor,
  });
}

// ---------- Edamam ----------

export interface EdamamHit {
  food?: {
    label?: string;
    brand?: string;
    nutrients?: { ENERC_KCAL?: number; PROCNT?: number; FAT?: number; CHOCDF?: number };
  };
}

/** Edamam віддає макроси на 100 г. */
export function parseEdamamFood(hit: EdamamHit): FoodItem | null {
  const food = hit.food;
  if (!food) return null;
  const n = food.nutrients ?? {};
  const name = [food.brand, food.label].filter(Boolean).join(' · ');
  return makeFood(`edamam-${food.label ?? name}`, name, {
    kcal: n.ENERC_KCAL ?? 0,
    protein: n.PROCNT ?? 0,
    fat: n.FAT ?? 0,
    carbs: n.CHOCDF ?? 0,
  });
}

// ---------- Spoonacular ----------

export interface SpoonacularProduct {
  id?: number;
  title?: string;
  nutrition?: { nutrients?: { name?: string; amount?: number }[] };
}

/**
 * Продуктовий ендпоінт не завжди віддає вагу порції, тому трактуємо
 * значення як на 100 г (для брендованого продукту це очікуваний масштаб).
 */
export function parseSpoonacularProduct(product: SpoonacularProduct): FoodItem | null {
  const nutrients = product.nutrition?.nutrients ?? [];
  const amount = (name: string) => nutrients.find((n) => n.name === name)?.amount ?? 0;
  return makeFood(`spoonacular-${product.id ?? product.title ?? ''}`, product.title ?? '', {
    kcal: amount('Calories'),
    protein: amount('Protein'),
    fat: amount('Fat'),
    carbs: amount('Carbohydrates'),
  });
}
