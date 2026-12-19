import { FOOD_APIS } from '../config';
import { storage } from '../storage';
import type { FoodItem, FoodSourceId } from '../types';
import { gtin13, normalizeBarcode } from '../utils/barcode';
import {
  type EdamamHit,
  type NutritionixFood,
  type SpoonacularProduct,
  type UsdaFood,
  parseEdamamFood,
  parseNutritionixFood,
  parseSpoonacularProduct,
  parseUsdaFood,
} from './foodParsers';
import { getSourcePrefs, type BarcodeSourceId } from './foodSourcePrefs';
import { fetchFromOpenFoodFacts, searchOpenFoodFacts } from './openFoodFacts';

type Lookup = (
  barcode: string,
  fallbackName: string,
  signal: AbortSignal,
) => Promise<FoodItem | null>;

type Search = (query: string, signal: AbortSignal) => Promise<FoodItem[]>;

const SOURCE_TIMEOUT_MS = 5000;
/** Невеликий зсув старту, щоб пріоритетне джерело отримало шанс відповісти першим. */
const START_STAGGER_MS = 150;

const withSource = (item: FoodItem | null, source: FoodSourceId): FoodItem | null =>
  item ? { ...item, source: item.source ?? source } : null;

// ---------- кеш знайдених продуктів ----------

const CACHE_KEY = 'fitmate.barcode-cache.v1';
const CACHE_TTL_MS = 30 * 24 * 60 * 60 * 1000;

interface CacheEntry {
  item: FoodItem;
  at: number;
}

type Cache = Record<string, CacheEntry>;

async function readCache(barcode: string): Promise<FoodItem | null> {
  const cache = await storage.get<Cache>(CACHE_KEY);
  const hit = cache?.[barcode];
  if (!hit || Date.now() - hit.at > CACHE_TTL_MS) return null;
  return hit.item;
}

async function writeCache(barcode: string, item: FoodItem): Promise<void> {
  const cache = (await storage.get<Cache>(CACHE_KEY)) ?? {};
  cache[barcode] = { item, at: Date.now() };
  await storage.set(CACHE_KEY, cache);
}

// ---------- USDA FoodData Central ----------

async function lookupUsda(
  barcode: string,
  _fallbackName: string,
  signal: AbortSignal,
): Promise<FoodItem | null> {
  if (!FOOD_APIS.usda) return null;
  const url =
    `https://api.nal.usda.gov/fdc/v1/foods/search?api_key=${encodeURIComponent(FOOD_APIS.usda)}` +
    `&query=${encodeURIComponent(barcode)}&dataType=Branded&pageSize=5`;
  const res = await fetch(url, { signal });
  if (!res.ok) return null;
  const data = (await res.json()) as { foods?: UsdaFood[] };
  const target = gtin13(barcode);
  for (const food of data.foods ?? []) {
    const gtin = food.gtinUpc ? gtin13(String(food.gtinUpc)) : null;
    if (gtin && gtin !== target) continue;
    const item = withSource(parseUsdaFood(food), 'usda');
    if (item) return item;
  }
  return null;
}

// ---------- Nutritionix ----------

async function lookupNutritionix(
  barcode: string,
  _fallbackName: string,
  signal: AbortSignal,
): Promise<FoodItem | null> {
  if (!FOOD_APIS.nutritionixAppId || !FOOD_APIS.nutritionixAppKey) return null;
  const res = await fetch('https://trackapi.nutritionix.com/v2/search/item', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'x-app-id': FOOD_APIS.nutritionixAppId,
      'x-app-key': FOOD_APIS.nutritionixAppKey,
    },
    body: JSON.stringify({ upc: barcode }),
    signal,
  });
  if (!res.ok) return null;
  const data = (await res.json()) as { foods?: NutritionixFood[] };
  const food = (data.foods ?? [])[0];
  return food ? withSource(parseNutritionixFood(food), 'nutritionix') : null;
}

// ---------- Edamam ----------

async function lookupEdamam(
  barcode: string,
  _fallbackName: string,
  signal: AbortSignal,
): Promise<FoodItem | null> {
  if (!FOOD_APIS.edamamAppId || !FOOD_APIS.edamamAppKey) return null;
  const url =
    'https://api.edamam.com/api/food-database/v2/parser' +
    `?app_id=${encodeURIComponent(FOOD_APIS.edamamAppId)}` +
    `&app_key=${encodeURIComponent(FOOD_APIS.edamamAppKey)}` +
    `&upc=${encodeURIComponent(barcode)}`;
  const res = await fetch(url, { signal });
  if (!res.ok) return null;
  const data = (await res.json()) as { parsed?: EdamamHit[]; hints?: EdamamHit[] };
  const hit = (data.parsed ?? [])[0] ?? (data.hints ?? [])[0];
  return hit ? withSource(parseEdamamFood(hit), 'edamam') : null;
}

// ---------- Spoonacular ----------

async function lookupSpoonacular(
  barcode: string,
  _fallbackName: string,
  signal: AbortSignal,
): Promise<FoodItem | null> {
  if (!FOOD_APIS.spoonacularKey) return null;
  const url =
    `https://api.spoonacular.com/food/products/upc/${encodeURIComponent(barcode)}` +
    `?apiKey=${encodeURIComponent(FOOD_APIS.spoonacularKey)}`;
  const res = await fetch(url, { signal });
  if (!res.ok) return null;
  return withSource(
    parseSpoonacularProduct((await res.json()) as SpoonacularProduct),
    'spoonacular',
  );
}

// ---------- пошук за назвою ----------

async function searchUsda(query: string, signal: AbortSignal): Promise<FoodItem[]> {
  if (!FOOD_APIS.usda) return [];
  const url =
    `https://api.nal.usda.gov/fdc/v1/foods/search?api_key=${encodeURIComponent(FOOD_APIS.usda)}` +
    `&query=${encodeURIComponent(query)}&pageSize=10`;
  const res = await fetch(url, { signal });
  if (!res.ok) return [];
  const data = (await res.json()) as { foods?: UsdaFood[] };
  return (data.foods ?? [])
    .map((f) => withSource(parseUsdaFood(f), 'usda'))
    .filter((item): item is FoodItem => item !== null);
}

async function searchEdamam(query: string, signal: AbortSignal): Promise<FoodItem[]> {
  if (!FOOD_APIS.edamamAppId || !FOOD_APIS.edamamAppKey) return [];
  const url =
    'https://api.edamam.com/api/food-database/v2/parser' +
    `?app_id=${encodeURIComponent(FOOD_APIS.edamamAppId)}` +
    `&app_key=${encodeURIComponent(FOOD_APIS.edamamAppKey)}` +
    `&ingr=${encodeURIComponent(query)}`;
  const res = await fetch(url, { signal });
  if (!res.ok) return [];
  const data = (await res.json()) as { hints?: EdamamHit[] };
  return (data.hints ?? [])
    .map((hit) => withSource(parseEdamamFood(hit), 'edamam'))
    .filter((item): item is FoodItem => item !== null)
    .slice(0, 10);
}

const LOOKUPS: Record<BarcodeSourceId, Lookup> = {
  off: fetchFromOpenFoodFacts,
  usda: lookupUsda,
  nutritionix: lookupNutritionix,
  edamam: lookupEdamam,
  spoonacular: lookupSpoonacular,
};

const SEARCHES: Partial<Record<BarcodeSourceId, Search>> = {
  off: searchOpenFoodFacts,
  usda: searchUsda,
  edamam: searchEdamam,
};

/**
 * Запускає джерела паралельно (з невеликим зсувом за пріоритетом) і повертає
 * перший успішний результат; решта запитів скасовуються. Кожне джерело
 * обмежене таймаутом SOURCE_TIMEOUT_MS.
 */
async function raceSources(barcode: string, fallbackName: string): Promise<FoodItem | null> {
  const ids = await getSourcePrefs();
  if (ids.length === 0) return null;

  const controllers = new Set<AbortController>();
  return new Promise<FoodItem | null>((resolve) => {
    let settled = false;
    let pending = ids.length;

    const finish = (item: FoodItem | null) => {
      if (settled) return;
      if (item) {
        settled = true;
        controllers.forEach((c) => c.abort());
        resolve(item);
        return;
      }
      pending -= 1;
      if (pending === 0) {
        settled = true;
        resolve(null);
      }
    };

    ids.forEach((id, index) => {
      setTimeout(() => {
        if (settled) return;
        const controller = new AbortController();
        controllers.add(controller);
        const timer = setTimeout(() => controller.abort(), SOURCE_TIMEOUT_MS);
        LOOKUPS[id](barcode, fallbackName, controller.signal)
          .catch(() => null)
          .then((item) => {
            clearTimeout(timer);
            finish(item);
          });
      }, index * START_STAGGER_MS);
    });
  });
}

/**
 * Шукає продукт за штрихкодом у ввімкнених джерелах (див. налаштування
 * «Джерела штрихкодів»). Результат кешується на 30 днів.
 */
export async function fetchFoodByBarcode(
  rawBarcode: string,
  fallbackName: string,
): Promise<FoodItem | null> {
  const barcode = normalizeBarcode(rawBarcode);
  if (!barcode) return null;

  const cached = await readCache(barcode);
  if (cached) return cached;

  const item = await raceSources(barcode, fallbackName);
  if (item) await writeCache(barcode, item);
  return item;
}

/** Пошук за назвою у ввімкнених джерелах, що підтримують пошук. */
export async function searchFoodsByName(query: string): Promise<FoodItem[]> {
  const q = query.trim();
  if (q.length < 2) return [];
  const ids = await getSourcePrefs();

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), SOURCE_TIMEOUT_MS * 2);
  try {
    const settled = await Promise.allSettled(
      ids
        .filter((id) => SEARCHES[id])
        .map((id) => SEARCHES[id]!(q, controller.signal)),
    );
    const seen = new Set<string>();
    const items: FoodItem[] = [];
    for (const result of settled) {
      if (result.status !== 'fulfilled') continue;
      for (const item of result.value) {
        if (seen.has(item.id)) continue;
        seen.add(item.id);
        items.push(item);
      }
    }
    return items.slice(0, 30);
  } finally {
    clearTimeout(timer);
  }
}
